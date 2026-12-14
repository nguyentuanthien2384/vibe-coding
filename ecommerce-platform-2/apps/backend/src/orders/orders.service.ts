import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CouponsService } from '../coupons/coupons.service';
import { ShippingMethodsService } from '../shipping-methods/shipping-methods.service';
import { CartService } from '../cart/cart.service';
import { PointsService } from '../points/points.service';

import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@prisma/client';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private couponsService: CouponsService,
    private shippingMethodsService: ShippingMethodsService,
    private cartService: CartService,
    private notifications: NotificationsService,
    private pointsService: PointsService,
    private settingsService: SettingsService,
  ) {}

  async createOrder(userId: number | null, data: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Validate Shipping Method
      const shippingMethod = await tx.shippingMethod.findUnique({
        where: { id: data.shippingMethodId, isActive: true },
      });
      if (!shippingMethod) {
        throw new NotFoundException('Phương thức vận chuyển không hợp lệ');
      }

      // 2. Fetch and Validate Products
      let subtotal = 0;
      const orderItemsData: {
        productId: number;
        productName: string;
        productImage: string;
        unitPrice: number;
        quantity: number;
        totalPrice: number;
      }[] = [];

      for (const item of data.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId, isActive: true },
        });

        if (!product) {
          throw new NotFoundException(
            `Sản phẩm ID ${item.productId} không tồn tại`,
          );
        }

        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Sản phẩm ${product.name} không đủ tồn kho (Hiện có: ${product.stock})`,
          );
        }

        // Snapshot price
        const price = Number(product.salePrice || product.price);
        subtotal += price * item.quantity;

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productImage: product.imageUrl,
          unitPrice: price,
          quantity: item.quantity,
          totalPrice: price * item.quantity,
        });

        // 3. Update Stock
        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: { decrement: item.quantity },
            salesCount: { increment: item.quantity },
          },
        });
      }

      // 4. Validate Coupon
      let discountAmount = 0;
      let couponId: number | null = null;
      if (data.couponCode) {
        const couponResult = await this.couponsService.validate(
          data.couponCode,
          subtotal,
        );
        discountAmount = couponResult.discountAmount;

        const coupon = await tx.coupon.findUnique({
          where: { code: data.couponCode },
        });
        if (coupon) {
          couponId = coupon.id;

          // Update coupon usage
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const totalAmount =
        subtotal + Number(shippingMethod.price) - discountAmount;

      const config = await this.pointsService.getConfig();
      let pointsSpent = 0;
      let pointsDiscount = 0;

      if (data.usePoints && userId && data.pointsToUse && data.pointsToUse > 0) {
        const user = await tx.user.findUnique({
          where: { id: userId },
        });

        if (!user) {
          throw new NotFoundException('Không tìm thấy người dùng');
        }

        if (user.points < data.pointsToUse) {
          throw new BadRequestException('Số điểm sử dụng vượt quá số điểm hiện có');
        }

        pointsDiscount = data.pointsToUse * config.exchangeRate;
        const maxAllowedDiscount = totalAmount * (config.maxUsagePercentage / 100);
        if (pointsDiscount > maxAllowedDiscount) {
          throw new BadRequestException(`Số điểm sử dụng vượt quá giới hạn cho phép (${config.maxUsagePercentage}%)`);
        }

        pointsSpent = data.pointsToUse;

        await tx.user.update({
          where: { id: userId },
          data: {
            points: { decrement: pointsSpent },
          },
        });
      }

      const finalTotalAmount = Math.max(0, totalAmount - pointsDiscount);
      const pointsEarned = userId ? Math.floor((finalTotalAmount * (config.earnRate / 100)) / config.exchangeRate) : 0;

      // 5. Create Order
      const orderCode = `TB-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const order = await tx.order.create({
        data: {
          orderCode,
          userId,
          fullName: data.customerInfo.fullName,
          email: data.customerInfo.email,
          phone: data.customerInfo.phone,
          address: data.customerInfo.address,
          shippingMethodId: shippingMethod.id,
          shippingFee: shippingMethod.price,
          couponId,
          discountAmount,
          subtotal,
          totalAmount: finalTotalAmount,
          paymentMethod: data.paymentMethod,
          notes: data.notes,
          pointsSpent,
          pointsDiscount,
          pointsEarned,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      if (pointsSpent > 0 && userId) {
        const updatedUser = await tx.user.findUnique({ where: { id: userId } });
        await tx.pointTransaction.create({
          data: {
            userId,
            orderId: order.id,
            type: 'SPEND',
            points: pointsSpent,
            balance: updatedUser?.points || 0,
            description: `Sử dụng điểm cho đơn hàng #${order.orderCode}`,
          },
        });
      }

      // 6. Generate VietQR payment URL for QR_CODE payments
      // Format: https://img.vietqr.io/image/{BANK_ID}-{ACCOUNT_NO}-{TEMPLATE}.png?amount={amount}&addInfo={info}&accountName={name}
      const paymentSettings = await this.settingsService.findByGroup('payment');
      const BANK_ID = paymentSettings?.bank_id || 'MB';
      const ACCOUNT_NO = paymentSettings?.bank_account_no || '0987654321';
      const ACCOUNT_NAME = paymentSettings?.bank_account_name || 'TECHBITE SHOP';
      const TEMPLATE = paymentSettings?.bank_template || 'compact2';

      const vietQRUrl =
        data.paymentMethod === 'QR_CODE'
          ? `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.png?amount=${Math.round(finalTotalAmount)}&addInfo=${encodeURIComponent(order.orderCode)}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`
          : null;

      // 7. Clear Cart if logged in
      if (userId) {
        await this.cartService.clearCart(userId);
      }

      // 8. Gửi email xác nhận đơn hàng (Async)
      this.notifications
        .createNotification({
          userId,
          recipient: order.email,
          type: NotificationType.ORDER_CONFIRM,
          subject: `Xác nhận đơn hàng #${order.orderCode} thành công`,
          template: 'order-confirm',
          metadata: {
            orderCode: order.orderCode,
            customerName: order.fullName,
            totalAmount: order.totalAmount,
          },
        })
        .catch((err) =>
          console.error('Error sending order confirm email:', err),
        );

      // 9. Gửi thông báo cho admin
      this.notifications.notifyAdmins({
        title: 'Đơn hàng mới',
        content: `Đơn hàng #${order.orderCode} vừa được tạo bởi ${order.fullName}. Tổng tiền: ${Number(order.totalAmount).toLocaleString('vi-VN')}₫`,
        type: 'SUCCESS',
        link: `/orders/${order.id}`,
      });

      return {
        id: order.id,
        orderCode: order.orderCode,
        totalAmount: order.totalAmount,
        paymentUrl: vietQRUrl,
      };
    });
  }

  async findOne(id: number, userId?: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        shippingMethod: true,
        coupon: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    if (userId && order.userId !== userId) {
      throw new BadRequestException('Bạn không có quyền xem đơn hàng này');
    }

    return order;
  }

  async findByUser(userId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          items: true,
        },
      }),
      this.prisma.order.count({
        where: { userId },
      }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, search, status, paymentStatus } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.orderStatus = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (search) {
      where.OR = [
        { orderCode: { contains: search } },
        { fullName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          items: true,
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOneDetail(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        shippingMethod: true,
        coupon: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    return order;
  }

  async updateStatus(id: number, status: any, note?: string, trackingNumber?: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    // Nếu trạng thái không thay đổi, chỉ cập nhật thông tin khác (nếu có) và không gửi thông báo
    if (order.orderStatus === status) {
      return this.prisma.order.update({
        where: { id },
        data: {
          trackingNumber: trackingNumber || order.trackingNumber,
        },
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          orderStatus: status,
          trackingNumber: trackingNumber || order.trackingNumber,
        },
      });

      if (status === 'DELIVERED' && order.orderStatus !== 'DELIVERED' && order.userId && order.pointsEarned > 0) {
        await tx.user.update({
          where: { id: order.userId },
          data: {
            points: { increment: order.pointsEarned },
          },
        });

        const updatedUser = await tx.user.findUnique({ where: { id: order.userId } });

        await tx.pointTransaction.create({
          data: {
            userId: order.userId!,
            orderId: order.id,
            type: 'EARN',
            points: order.pointsEarned,
            balance: updatedUser?.points || 0,
            description: `Tích điểm từ đơn hàng #${order.orderCode}`,
          },
        });
      }

      if (status === 'CANCELLED' && order.orderStatus !== 'CANCELLED' && order.userId && order.pointsSpent > 0) {
        await tx.user.update({
          where: { id: order.userId },
          data: {
            points: { increment: order.pointsSpent },
          },
        });

        const updatedUser = await tx.user.findUnique({ where: { id: order.userId } });

        await tx.pointTransaction.create({
          data: {
            userId: order.userId!,
            orderId: order.id,
            type: 'REFUND',
            points: order.pointsSpent,
            balance: updatedUser?.points || 0,
            description: `Hoàn điểm từ đơn hàng hủy #${order.orderCode}`,
          },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          description: note || `Trạng thái đơn hàng được cập nhật thành ${status}`,
        },
      });

      // 8. Gửi thông báo (Async)
      if (order.userId) {
        this.notifications
          .createNotification({
            userId: order.userId,
            recipient: order.email,
            type: NotificationType.ORDER_STATUS_UPDATE,
            subject: `Cập nhật trạng thái đơn hàng #${order.orderCode}`,
            template: 'order-status-update',
            metadata: {
              orderCode: order.orderCode,
              status,
              note,
            },
          })
          .catch((err) =>
            console.error('Error sending order status update email:', err),
          );

        this.notifications
          .createAppNotification({
            userId: order.userId,
            title: 'Cập nhật trạng thái đơn hàng',
            content: `Đơn hàng #${order.orderCode} của bạn đã được cập nhật thành: ${status}`,
            type: 'SUCCESS',
            link: `/profile/orders/${order.id}`,
          })
          .catch((err) =>
            console.error('Error creating app notification:', err),
          );
      }
      
      // Gửi thông báo cho admin khi có thay đổi trạng thái đơn hàng
      this.notifications.notifyAdmins({
        title: 'Cập nhật trạng thái đơn',
        content: `Đơn hàng #${order.orderCode} đã được cập nhật trạng thái thành: ${status}`,
        type: status === 'CANCELLED' ? 'ERROR' : status === 'DELIVERED' ? 'SUCCESS' : 'INFO',
        link: `/orders/${order.id}`,
      });

      return updatedOrder;
    });
  }

  async updatePaymentStatus(id: number, status: any) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    // Nếu trạng thái thanh toán không đổi, trả về luôn
    if (order.paymentStatus === status) {
      return order;
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { paymentStatus: status },
    });

    if (order.userId) {
      // Gửi thông báo cập nhật thanh toán (Tất cả trạng thái)
      this.notifications
        .createNotification({
          userId: order.userId,
          recipient: order.email,
          type: NotificationType.PAYMENT_CONFIRM,
          subject: `Cập nhật trạng thái thanh toán đơn hàng #${order.orderCode}`,
          template: 'payment-confirm',
          metadata: {
            orderCode: order.orderCode,
            totalAmount: order.totalAmount,
            paymentStatus: status, // Truyền trạng thái mới vào template
          },
        })
        .catch((err) =>
          console.error('Error sending payment update email:', err),
        );

      this.notifications
        .createAppNotification({
          userId: order.userId,
          title: 'Cập nhật thanh toán',
          content: `Trạng thái thanh toán cho đơn hàng #${order.orderCode} đã được cập nhật thành: ${status}`,
          type: status === 'PAID' ? 'SUCCESS' : 'INFO',
          link: `/profile/orders/${order.id}`,
        })
        .catch((err) => console.error('Error creating app notification:', err));
    }

    // Gửi thông báo cho admin khi có thay đổi trạng thái thanh toán
    this.notifications.notifyAdmins({
      title: 'Cập nhật thanh toán',
      content: `Đơn hàng #${order.orderCode} đã được cập nhật thanh toán thành: ${status}`,
      type: status === 'PAID' ? 'SUCCESS' : 'INFO',
      link: `/orders/${order.id}`,
    });

    return updatedOrder;
  }

  async getStats() {
    const [totalOrders, totalRevenue, pendingOrders] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: 'PAID' },
      }),
      this.prisma.order.count({
        where: { orderStatus: 'PENDING' },
      }),
    ]);

    return {
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      pendingOrders,
    };
  }

  async exportOrders(query: any, response: any) {
    const { search, status, paymentStatus } = query;

    const where: any = {};
    if (status) where.orderStatus = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (search) {
      where.OR = [
        { orderCode: { contains: search } },
        { fullName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const orders = await this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
      },
    });

    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Danh sách đơn hàng');

    // Define columns
    worksheet.columns = [
      { header: 'Mã đơn hàng', key: 'orderCode', width: 25 },
      { header: 'Khách hàng', key: 'fullName', width: 25 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Số điện thoại', key: 'phone', width: 15 },
      { header: 'Địa chỉ', key: 'address', width: 40 },
      { header: 'Tổng tiền (VNĐ)', key: 'totalAmount', width: 20 },
      { header: 'Giảm giá', key: 'discountAmount', width: 15 },
      { header: 'Phí ship', key: 'shippingFee', width: 15 },
      { header: 'Trạng thái đơn', key: 'orderStatus', width: 20 },
      { header: 'Trạng thái thanh toán', key: 'paymentStatus', width: 20 },
      { header: 'Ngày đặt', key: 'createdAt', width: 25 },
    ];

    // Styling Header
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4880FF' }, // TechBite Blue
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Add rows
    orders.forEach((order) => {
      const row = worksheet.addRow({
        orderCode: order.orderCode,
        fullName: order.fullName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        totalAmount: Number(order.totalAmount),
        discountAmount: Number(order.discountAmount),
        shippingFee: Number(order.shippingFee),
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt.toLocaleString('vi-VN'),
      });

      // Format currency
      row.getCell('totalAmount').numFmt = '#,##0"₫"';
      row.getCell('discountAmount').numFmt = '#,##0"₫"';
      row.getCell('shippingFee').numFmt = '#,##0"₫"';
    });

    // Auto-filter
    worksheet.autoFilter = 'A1:K1';

    // Set response headers
    response.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    response.setHeader(
      'Content-Disposition',
      `attachment; filename=bao-cao-don-hang-${Date.now()}.xlsx`,
    );

    await workbook.xlsx.write(response);
    response.end();
  }
}
