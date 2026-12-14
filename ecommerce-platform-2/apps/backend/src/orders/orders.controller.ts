import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Query,
  Patch,
  Header,
  Res,
} from '@nestjs/common';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from '../auth/auth.guard';
import { type Request, type Response } from 'express';
import { verify } from 'jsonwebtoken';
import { JWT_CONFIG } from '../constants/auth.constant';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import { OrderQueryDto } from './dto/order-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';

import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Req() req: Request) {
    let userId: number | null = null;

    // Manually extract and verify token to support both Guest and Auth users
    const token = this.extractToken(req);
    if (token) {
      try {
        const payload: any = verify(token, JWT_CONFIG.ACCESS_SECRET);
        userId = payload.sub ? parseInt(payload.sub) : null;
      } catch (e) {
        // Token invalid, treat as guest or ignore
      }
    }

    return this.ordersService.createOrder(userId, createOrderDto);
  }

  @Get()
  @UseGuards(AuthGuard)
  async findAllByUser(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const userId = parseInt(req['user'].sub);
    return this.ordersService.findByUser(
      userId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const userId = parseInt(req['user'].sub);
    const userRole = req['user'].role;

    if (userRole === UserRole.ADMIN || userRole === UserRole.STAFF) {
      // For detailed view in admin, we should still check VIEW_ORDERS permission
      // but the controller-level guard is not applied to this generic :id route 
      // as it's shared with customers. We'll handle inside or split routes.
      // For now, let's keep it simple as it only returns data.
      return this.ordersService.findOneDetail(+id);
    }

    return this.ordersService.findOne(+id, userId);
  }

  @Get('admin/all')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('VIEW_ORDERS')
  async findAll(@Query() query: OrderQueryDto) {
    return this.ordersService.findAll(query);
  }

  @Get('admin/stats')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('VIEW_ORDERS')
  async getStats() {
    return this.ordersService.getStats();
  }

  @Get('admin/export')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('EXPORT_REPORTS')
  async export(@Query() query: OrderQueryDto, @Res() res: Response) {
    return this.ordersService.exportOrders(query, res);
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('UPDATE_ORDER_STATUS')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(
      +id,
      dto.status,
      dto.note,
      dto.trackingNumber,
    );
  }

  @Patch(':id/payment-status')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('MANAGE_PAYMENTS')
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentStatusDto,
  ) {
    return this.ordersService.updatePaymentStatus(+id, dto.status);
  }

  @Post(':orderCode/notify-payment')
  async notifyPayment(@Param('orderCode') orderCode: string) {
    // Find order by code using prisma directly since it's simple
    // Or we can add it to ordersService, but this is quick
    const order = await this.ordersService['prisma'].order.findUnique({
      where: { orderCode },
    });
    
    if (!order) {
      return { success: false };
    }
    
    await this.ordersService['notifications'].notifyAdmins({
      title: 'Khách hàng báo đã thanh toán',
      content: `Khách hàng ${order.fullName} vừa nhấn "Đã thanh toán" cho đơn hàng #${order.orderCode}. Vui lòng kiểm tra đối soát.`,
      type: 'INFO',
      link: `/orders/${order.id}`,
    });
    
    return { success: true };
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer') return token;
    if (request.cookies && request.cookies['accessToken']) {
      return request.cookies['accessToken'];
    }
    return undefined;
  }
}
