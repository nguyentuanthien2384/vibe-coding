import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderQueryDto } from './dto/order-query.dto';
import { PointsService } from '../points/points.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  CouponType,
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PointTransactionType,
  Prisma,
} from '@prisma/client';
import { SettingsService } from '../settings/settings.service';
import { CACHE_KEYS } from '../constants/cache.constant';
import { PERMISSIONS } from '../constants/permissions.constant';
import { Response } from 'express';
import * as ExcelJS from 'exceljs';

const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [
    OrderStatus.PROCESSING,
    OrderStatus.SHIPPING,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.PROCESSING]: [OrderStatus.SHIPPING, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPING]: [OrderStatus.DELIVERED, OrderStatus.RETURNED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURNED],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.RETURNED]: [],
};

@Injectable()
export class OrdersService {
  private readonly STATS_CACHE_KEY = 'orders:stats';

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private notifications: NotificationsService,
    private pointsService: PointsService,
    private settingsService: SettingsService,
  ) {}

  private async invalidateOrderRelatedCaches(
    productInfos: Array<{ id: number; slug?: string }>,
    userId?: number | null,
  ) {
    const ops: Promise<unknown>[] = [
      this.redis.del(
        CACHE_KEYS.PRODUCTS.actions.getDefaultList.key(),
        this.STATS_CACHE_KEY,
        'dashboard:overview',
      ),
      this.redis.deleteByPattern('products:v1:home:featured:*'),
    ];

    if (userId) {
      ops.push(this.redis.del(`cart:${userId}`));
    }

    for (const p of productInfos) {
      ops.push(this.redis.del(CACHE_KEYS.PRODUCTS.actions.getDetail.key(String(p.id))));
      if (p.slug) {
        ops.push(
          this.redis.del(CACHE_KEYS.PRODUCTS.actions.getDetail.key(p.slug)),
        );
      }
    }

    await Promise.allSettled(ops);
  }

  async createOrder(userId: number | null, data: CreateOrderDto) {
    if (!data.items || data.items.length === 0) {
      throw new BadRequestException('Giỏ hàng không được trống');
    }

    if (data.usePoints && data.pointsToUse && data.pointsToUse > 0 && !userId) {
      throw new UnauthorizedException(
        'Vui lòng đăng nhập để sử dụng điểm thưởng',
      );
    }

    // Merge duplicate productIds and sort deterministically to prevent deadlocks
    const mergedMap = new Map<number, number>();
    for (const item of data.items) {
      mergedMap.set(
        item.productId,
        (mergedMap.get(item.productId) || 0) + item.quantity,
      );
    }
    const normalizedItems = Array.from(mergedMap.entries())
      .map(([productId, quantity]) => ({ productId, quantity }))
      .sort((a, b) => a.productId - b.productId);

    const config = await this.pointsService.getConfig();

    const txResult = await this.prisma.$transaction(async (tx) => {
      // 1. Validate Shipping Method
      const shippingMethod = await tx.shippingMethod.findFirst({
        where: { id: data.shippingMethodId, isActive: true },
      });
      if (!shippingMethod) {
        throw new NotFoundException('Phương thức vận chuyển không hợp lệ');
      }

      // 2. Fetch and atomically decrement Product stock
      let subtotal = 0;
      const affectedProducts: Array<{ id: number; slug: string }> = [];
      const orderItemsData: {
        productId: number;
        productName: string;
        productImage: string;
        unitPrice: number;
        quantity: number;
        totalPrice: number;
      }[] = [];

      for (const item of normalizedItems) {
        const product = await tx.product.findFirst({
          where: {
            id: item.productId,
            isActive: true,
            deletedAt: null,
            category: { isActive: true, deletedAt: null },
          },
        });

        if (!product) {
          throw new NotFoundException(
            `Sản phẩm ID ${item.productId} không tồn tại hoặc đã ngừng kinh doanh`,
          );
        }

        const updatedStock = await tx.product.updateMany({
          where: {
            id: product.id,
            isActive: true,
            deletedAt: null,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
            salesCount: { increment: item.quantity },
          },
        });

        if (updatedStock.count === 0) {
          throw new BadRequestException(
            `Sản phẩm ${product.name} không đủ tồn kho (Hiện có: ${product.stock})`,
          );
        }

        affectedProducts.push({ id: product.id, slug: product.slug });

        const effectivePrice =
          product.salePrice != null &&
          Number(product.salePrice) > 0 &&
          Number(product.salePrice) < Number(product.price)
            ? Number(product.salePrice)
            : Number(product.price);
        subtotal += effectivePrice * item.quantity;

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productImage: product.imageUrl,
          unitPrice: effectivePrice,
          quantity: item.quantity,
          totalPrice: effectivePrice * item.quantity,
        });
      }

      // 3. Validate & atomically consume Coupon inside transaction
      let discountAmount = 0;
      let couponId: number | null = null;
      if (data.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: data.couponCode },
        });
        if (!coupon || !coupon.isActive) {
          throw new BadRequestException('Mã giảm giá không hợp lệ');
        }
        const now = new Date();
        if (now < coupon.startDate || now > coupon.endDate) {
          throw new BadRequestException('Mã giảm giá đã hết hạn');
        }
        if (
          coupon.minOrderAmount &&
          subtotal < Number(coupon.minOrderAmount)
        ) {
          throw new BadRequestException(
            `Đơn hàng tối thiểu ${coupon.minOrderAmount} để dùng mã này`,
          );
        }

        const affectedRows = await tx.$executeRaw`
          UPDATE coupons
          SET usedCount = usedCount + 1
          WHERE id = ${coupon.id}
            AND isActive = 1
            AND usedCount < usageLimit
        `;
        if (affectedRows === 0) {
          throw new BadRequestException('Mã giảm giá đã hết lượt sử dụng');
        }

        if (coupon.type === CouponType.FIXED) {
          discountAmount = Number(coupon.value);
        } else {
          discountAmount = (subtotal * Number(coupon.value)) / 100;
          if (
            coupon.maxDiscount &&
            discountAmount > Number(coupon.maxDiscount)
          ) {
            discountAmount = Number(coupon.maxDiscount);
          }
        }
        discountAmount = Math.min(discountAmount, Math.max(0, subtotal));
        couponId = coupon.id;
      }

      const totalAmount = Math.max(
        0,
        subtotal + Number(shippingMethod.price) - discountAmount,
      );

      // 4. Validate & atomically deduct Points
      let pointsSpent = 0;
      let pointsDiscount = 0;

      if (data.usePoints && userId && data.pointsToUse && data.pointsToUse > 0) {
        pointsDiscount = data.pointsToUse * config.exchangeRate;
        const maxAllowedDiscount =
          totalAmount * (config.maxUsagePercentage / 100);
        if (pointsDiscount > maxAllowedDiscount + 1e-6) {
          throw new BadRequestException(
            `Số điểm sử dụng vượt quá giới hạn cho phép (${config.maxUsagePercentage}%)`,
          );
        }

        pointsSpent = data.pointsToUse;

        const deducted = await tx.user.updateMany({
          where: { id: userId, points: { gte: pointsSpent }, deletedAt: null },
          data: { points: { decrement: pointsSpent } },
        });
        if (deducted.count === 0) {
          throw new BadRequestException(
            'Số điểm sử dụng vượt quá số điểm hiện có',
          );
        }
      }

      const finalTotalAmount = Math.max(0, totalAmount - pointsDiscount);
      const pointsEarned = userId
        ? Math.floor(
            (finalTotalAmount * (config.earnRate / 100)) / config.exchangeRate,
          )
        : 0;

      // 5. Create Order + Initial Status History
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
          statusHistory: {
            create: {
              status: OrderStatus.PENDING,
              description: 'Đơn hàng mới được tạo',
            },
          },
        },
        include: {
          items: true,
        },
      });

      if (pointsSpent > 0 && userId) {
        const updatedUser = await tx.user.findUnique({
          where: { id: userId },
          select: { points: true },
        });
        await tx.pointTransaction.create({
          data: {
            userId,
            orderId: order.id,
            type: PointTransactionType.SPEND,
            points: pointsSpent,
            balance: updatedUser?.points || 0,
            description: `Sử dụng điểm cho đơn hàng #${order.orderCode}`,
          },
        });
      }

      // 6. Clear DB Cart inside transaction
      if (userId) {
        const cart = await tx.cart.findUnique({
          where: { userId },
          select: { id: true },
        });
        if (cart) {
          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        }
      }

      return { order, affectedProducts, finalTotalAmount };
    });

    const { order, affectedProducts, finalTotalAmount } = txResult;

    // Post-commit cache invalidation, VietQR & notifications
    await this.invalidateOrderRelatedCaches(affectedProducts, userId);

    const paymentSettings = await this.settingsService.findByGroup('payment');
    const BANK_ID = String(paymentSettings?.bank_id || 'MB');
    const ACCOUNT_NO = String(paymentSettings?.bank_account_no || '0987654321');
    const ACCOUNT_NAME = String(
      paymentSettings?.bank_account_name || 'TECHBITE SHOP',
    );
    const TEMPLATE = String(paymentSettings?.bank_template || 'compact2');

    const vietQRUrl =
      data.paymentMethod === PaymentMethod.QR_CODE && finalTotalAmount > 0
        ? `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.png?amount=${Math.round(finalTotalAmount)}&addInfo=${encodeURIComponent(order.orderCode)}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`
        : null;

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
          totalAmount: Number(order.totalAmount),
        },
      })
      .catch((err) => console.error('Error sending order confirm email:', err));

    this.notifications.notifyAdmins({
      title: 'Đơn hàng mới',
      content: `Đơn hàng #${order.orderCode} vừa được tạo bởi ${order.fullName}. Tổng tiền: ${Number(order.totalAmount).toLocaleString('vi-VN')}₫`,
      type: 'SUCCESS',
      link: `/orders/${order.id}`,
      requiredPermission: PERMISSIONS.VIEW_ORDERS,
    });

    return {
      id: order.id,
      orderCode: order.orderCode,
      totalAmount: order.totalAmount,
      paymentUrl: vietQRUrl,
    };
  }

  async findOne(id: number, userId?: number) {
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

    if (userId && order.userId !== userId) {
      throw new BadRequestException('Bạn không có quyền xem đơn hàng này');
    }

    return order;
  }

  async findByUser(userId: number, page: number = 1, limit: number = 10) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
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
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  private buildOrderWhere(query: OrderQueryDto): Prisma.OrderWhereInput {
    const { search, status, paymentStatus, startDate, endDate } = query;
    const where: Prisma.OrderWhereInput = {};
    if (status) where.orderStatus = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (search) {
      where.OR = [
        { orderCode: { contains: search } },
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!Number.isNaN(start.getTime())) {
          where.createdAt.gte = start;
        }
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!Number.isNaN(end.getTime())) {
          end.setHours(23, 59, 59, 999);
          where.createdAt.lte = end;
        }
      }
    }
    return where;
  }

  async findAll(query: OrderQueryDto) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 10));
    const skip = (page - 1) * limit;
    const where = this.buildOrderWhere(query);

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

  async cancelByCustomer(id: number, userId: number) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }
    if (order.userId !== userId) {
      throw new BadRequestException('Bạn không có quyền hủy đơn hàng này');
    }
    if (order.orderStatus !== OrderStatus.PENDING) {
      throw new BadRequestException(
        'Chỉ có thể hủy đơn hàng khi đang ở trạng thái chờ xác nhận',
      );
    }

    return this.updateStatus(
      id,
      OrderStatus.CANCELLED,
      'Khách hàng tự hủy đơn hàng',
    );
  }

  private async awardOrderEarnedPoints(
    tx: Prisma.TransactionClient,
    order: {
      id: number;
      userId: number | null;
      orderCode: string;
      pointsEarned: number;
    },
  ) {
    if (!order.userId || order.pointsEarned <= 0) return;

    const existingEarn = await tx.pointTransaction.findFirst({
      where: { orderId: order.id, type: PointTransactionType.EARN },
    });
    if (existingEarn) return;

    await tx.user.update({
      where: { id: order.userId },
      data: { points: { increment: order.pointsEarned } },
    });

    const updatedUser = await tx.user.findUnique({
      where: { id: order.userId },
      select: { points: true },
    });

    await tx.pointTransaction.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        type: PointTransactionType.EARN,
        points: order.pointsEarned,
        balance: updatedUser?.points || 0,
        description: `Tích điểm từ đơn hàng #${order.orderCode}`,
      },
    });
  }

  async updateStatus(
    id: number,
    status: OrderStatus,
    note?: string,
    trackingNumber?: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { id: true, slug: true, salesCount: true } },
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    if (order.orderStatus === status) {
      return this.prisma.order.update({
        where: { id },
        data: {
          trackingNumber: trackingNumber || order.trackingNumber,
        },
      });
    }

    const allowedNext = ORDER_TRANSITIONS[order.orderStatus] || [];
    if (!allowedNext.includes(status)) {
      throw new BadRequestException(
        `Không thể chuyển trạng thái từ ${order.orderStatus} sang ${status}`,
      );
    }

    const affectedProducts: Array<{ id: number; slug?: string }> = [];

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const nextPaymentStatus =
        status === OrderStatus.DELIVERED &&
        order.paymentMethod === PaymentMethod.COD &&
        order.paymentStatus !== PaymentStatus.PAID
          ? PaymentStatus.PAID
          : order.paymentStatus;

      const updated = await tx.order.update({
        where: { id },
        data: {
          orderStatus: status,
          paymentStatus: nextPaymentStatus,
          trackingNumber: trackingNumber || order.trackingNumber,
        },
      });

      // Restore stock & coupon on CANCELLED / RETURNED
      if (
        status === OrderStatus.CANCELLED ||
        status === OrderStatus.RETURNED
      ) {
        for (const item of order.items) {
          if (item.productId) {
            const currentSales = item.product?.salesCount ?? 0;
            const nextSales = Math.max(0, currentSales - item.quantity);
            await tx.product.update({
              where: { id: item.productId },
              data: {
                stock: { increment: item.quantity },
                salesCount: nextSales,
              },
            });
            affectedProducts.push({
              id: item.productId,
              slug: item.product?.slug,
            });
          }
        }

        if (status === OrderStatus.CANCELLED && order.couponId) {
          await tx.$executeRaw`
            UPDATE coupons
            SET usedCount = GREATEST(0, usedCount - 1)
            WHERE id = ${order.couponId}
          `;
        }
      }

      // Earn points idempotently when DELIVERED & PAID
      if (
        status === OrderStatus.DELIVERED &&
        nextPaymentStatus === PaymentStatus.PAID
      ) {
        await this.awardOrderEarnedPoints(tx, order);
      }

      // Refund spent points idempotently on CANCELLED / RETURNED
      if (
        (status === OrderStatus.CANCELLED ||
          status === OrderStatus.RETURNED) &&
        order.userId &&
        order.pointsSpent > 0
      ) {
        const existingRefund = await tx.pointTransaction.findFirst({
          where: { orderId: order.id, type: PointTransactionType.REFUND },
        });
        if (!existingRefund) {
          await tx.user.update({
            where: { id: order.userId },
            data: { points: { increment: order.pointsSpent } },
          });
          const updatedUser = await tx.user.findUnique({
            where: { id: order.userId },
            select: { points: true },
          });
          await tx.pointTransaction.create({
            data: {
              userId: order.userId,
              orderId: order.id,
              type: PointTransactionType.REFUND,
              points: order.pointsSpent,
              balance: updatedUser?.points || 0,
              description: `Hoàn điểm từ đơn hàng #${order.orderCode}`,
            },
          });
        }
      }

      // Clawback previously earned points on RETURNED
      if (status === OrderStatus.RETURNED && order.userId && order.pointsEarned > 0) {
        const existingEarn = await tx.pointTransaction.findFirst({
          where: { orderId: order.id, type: PointTransactionType.EARN },
        });
        const existingClawback = await tx.pointTransaction.findFirst({
          where: {
            orderId: order.id,
            type: PointTransactionType.ADMIN_ADJ,
          },
        });
        if (existingEarn && !existingClawback) {
          const user = await tx.user.findUnique({
            where: { id: order.userId },
            select: { points: true },
          });
          const deduct = Math.min(user?.points ?? 0, order.pointsEarned);
          if (deduct > 0) {
            await tx.user.update({
              where: { id: order.userId },
              data: { points: { decrement: deduct } },
            });
            const after = await tx.user.findUnique({
              where: { id: order.userId },
              select: { points: true },
            });
            await tx.pointTransaction.create({
              data: {
                userId: order.userId,
                orderId: order.id,
                type: PointTransactionType.ADMIN_ADJ,
                points: -deduct,
                balance: after?.points ?? 0,
                description: `Thu hồi điểm tích lũy do hoàn trả đơn #${order.orderCode}`,
              },
            });
          }
        }
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          description:
            note || `Trạng thái đơn hàng được cập nhật thành ${status}`,
        },
      });

      return updated;
    });

    await this.invalidateOrderRelatedCaches(affectedProducts);

    // Send email to customer (both registered and guest!)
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

    if (order.userId) {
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

    this.notifications.notifyAdmins({
      title: 'Cập nhật trạng thái đơn',
      content: `Đơn hàng #${order.orderCode} đã được cập nhật trạng thái thành: ${status}`,
      type:
        status === OrderStatus.CANCELLED
          ? 'ERROR'
          : status === OrderStatus.DELIVERED
            ? 'SUCCESS'
            : 'INFO',
      link: `/orders/${order.id}`,
      requiredPermission: PERMISSIONS.VIEW_ORDERS,
    });

    return updatedOrder;
  }

  async updatePaymentStatus(id: number, status: PaymentStatus) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    if (order.paymentStatus === status) {
      return order;
    }

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: { paymentStatus: status },
      });

      if (
        status === PaymentStatus.PAID &&
        order.orderStatus === OrderStatus.DELIVERED
      ) {
        await this.awardOrderEarnedPoints(tx, order);
      }

      return updated;
    });

    await Promise.allSettled([
      this.redis.del(this.STATS_CACHE_KEY, 'dashboard:overview'),
    ]);

    // Send email unconditionally (guests also get payment confirmation)
    this.notifications
      .createNotification({
        userId: order.userId,
        recipient: order.email,
        type: NotificationType.PAYMENT_CONFIRM,
        subject: `Cập nhật trạng thái thanh toán đơn hàng #${order.orderCode}`,
        template: 'payment-confirm',
        metadata: {
          orderCode: order.orderCode,
          totalAmount: Number(order.totalAmount),
          paymentStatus: status,
        },
      })
      .catch((err) =>
        console.error('Error sending payment update email:', err),
      );

    if (order.userId) {
      this.notifications
        .createAppNotification({
          userId: order.userId,
          title: 'Cập nhật thanh toán',
          content: `Trạng thái thanh toán cho đơn hàng #${order.orderCode} đã được cập nhật thành: ${status}`,
          type: status === PaymentStatus.PAID ? 'SUCCESS' : 'INFO',
          link: `/profile/orders/${order.id}`,
        })
        .catch((err) => console.error('Error creating app notification:', err));
    }

    this.notifications.notifyAdmins({
      title: 'Cập nhật thanh toán',
      content: `Đơn hàng #${order.orderCode} đã được cập nhật thanh toán thành: ${status}`,
      type: status === PaymentStatus.PAID ? 'SUCCESS' : 'INFO',
      link: `/orders/${order.id}`,
      requiredPermission: PERMISSIONS.VIEW_ORDERS,
    });

    return updatedOrder;
  }

  async notifyPayment(orderCode: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderCode },
    });

    if (
      !order ||
      order.paymentMethod !== PaymentMethod.QR_CODE ||
      order.paymentStatus === PaymentStatus.PAID
    ) {
      return { success: false };
    }

    const dedupeKey = `payment-notify:${orderCode}`;
    const alreadyNotified = await this.redis.get(dedupeKey);
    if (alreadyNotified) {
      return { success: true, deduplicated: true };
    }

    await this.redis.set(dedupeKey, '1', 300);

    await this.notifications.notifyAdmins({
      title: 'Khách hàng báo đã thanh toán',
      content: `Khách hàng ${order.fullName} vừa nhấn "Đã thanh toán" cho đơn hàng #${order.orderCode}. Vui lòng kiểm tra đối soát.`,
      type: 'INFO',
      link: `/orders/${order.id}`,
      requiredPermission: PERMISSIONS.VIEW_ORDERS,
    });

    return { success: true };
  }

  async getStats() {
    const cached = await this.redis.get(this.STATS_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }

    const [totalOrders, totalRevenue, pendingOrders] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          paymentStatus: PaymentStatus.PAID,
          orderStatus: {
            notIn: [OrderStatus.CANCELLED, OrderStatus.RETURNED],
          },
        },
      }),
      this.prisma.order.count({
        where: { orderStatus: OrderStatus.PENDING },
      }),
    ]);

    const result = {
      totalOrders,
      totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
      pendingOrders,
    };

    await this.redis.set(this.STATS_CACHE_KEY, JSON.stringify(result), 60);
    return result;
  }

  async exportOrders(query: OrderQueryDto, response: Response) {
    const where = this.buildOrderWhere(query);

    const orders = await this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Danh sách đơn hàng');

    worksheet.columns = [
      { header: 'Mã đơn hàng', key: 'orderCode', width: 25 },
      { header: 'Khách hàng', key: 'fullName', width: 25 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Số điện thoại', key: 'phone', width: 15 },
      { header: 'Địa chỉ', key: 'address', width: 40 },
      { header: 'Phương thức TT', key: 'paymentMethod', width: 16 },
      { header: 'Tổng tiền (VNĐ)', key: 'totalAmount', width: 20 },
      { header: 'Giảm giá', key: 'discountAmount', width: 15 },
      { header: 'Điểm đã dùng', key: 'pointsSpent', width: 15 },
      { header: 'Giảm từ điểm', key: 'pointsDiscount', width: 16 },
      { header: 'Phí ship', key: 'shippingFee', width: 15 },
      { header: 'Trạng thái đơn', key: 'orderStatus', width: 20 },
      { header: 'Trạng thái thanh toán', key: 'paymentStatus', width: 20 },
      { header: 'Ngày đặt', key: 'createdAt', width: 25 },
    ];

    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4880FF' },
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    orders.forEach((order) => {
      const row = worksheet.addRow({
        orderCode: order.orderCode,
        fullName: order.fullName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        paymentMethod: order.paymentMethod,
        totalAmount: Number(order.totalAmount),
        discountAmount: Number(order.discountAmount),
        pointsSpent: order.pointsSpent,
        pointsDiscount: Number(order.pointsDiscount),
        shippingFee: Number(order.shippingFee),
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt.toLocaleString('vi-VN'),
      });

      row.getCell('totalAmount').numFmt = '#,##0"₫"';
      row.getCell('discountAmount').numFmt = '#,##0"₫"';
      row.getCell('pointsDiscount').numFmt = '#,##0"₫"';
      row.getCell('shippingFee').numFmt = '#,##0"₫"';
    });

    worksheet.autoFilter = 'A1:N1';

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
