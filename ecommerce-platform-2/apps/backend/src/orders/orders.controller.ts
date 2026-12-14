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
  Res,
  ParseIntPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from '../auth/auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { RateLimit, RateLimitGuard } from '../auth/guards/rate-limit.guard';
import { type Response } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import { OrderQueryDto } from './dto/order-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../constants/permissions.constant';
import type {
  AuthenticatedRequest,
  OptionalAuthenticatedRequest,
} from '../auth/interfaces/authenticated-request.interface';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(OptionalAuthGuard, RateLimitGuard)
  @RateLimit(5, 60)
  async create(
    @Body() createOrderDto: CreateOrderDto,
    @Req() req: OptionalAuthenticatedRequest,
  ) {
    const userId = req.user?.sub ?? null;
    return this.ordersService.createOrder(userId, createOrderDto);
  }

  @Get()
  @UseGuards(AuthGuard)
  async findAllByUser(
    @Req() req: AuthenticatedRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const userId = req.user.sub;
    const safePage = Math.max(1, parseInt(page || '1', 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit || '10', 10) || 10));
    return this.ordersService.findByUser(userId, safePage, safeLimit);
  }

  @Get('admin/all')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions(PERMISSIONS.VIEW_ORDERS)
  async findAll(@Query() query: OrderQueryDto) {
    return this.ordersService.findAll(query);
  }

  @Get('admin/stats')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions(PERMISSIONS.VIEW_ORDERS)
  async getStats() {
    return this.ordersService.getStats();
  }

  @Get('admin/export')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions(PERMISSIONS.EXPORT_REPORTS)
  async export(@Query() query: OrderQueryDto, @Res() res: Response) {
    return this.ordersService.exportOrders(query, res);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const perms = req.user.permissions || [];
    const canViewAllOrders =
      userRole === UserRole.ADMIN ||
      (userRole === UserRole.STAFF &&
        (perms.includes(PERMISSIONS.ALL) ||
          perms.includes(PERMISSIONS.VIEW_ORDERS)));

    if (canViewAllOrders) {
      return this.ordersService.findOneDetail(id);
    }

    return this.ordersService.findOne(id, userId);
  }

  @Patch(':id/cancel')
  @UseGuards(AuthGuard)
  async cancelByCustomer(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.ordersService.cancelByCustomer(id, req.user.sub);
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions(PERMISSIONS.UPDATE_ORDER_STATUS)
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(
      id,
      dto.status,
      dto.note,
      dto.trackingNumber,
    );
  }

  @Patch(':id/payment-status')
  @UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions(PERMISSIONS.MANAGE_PAYMENTS)
  async updatePaymentStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePaymentStatusDto,
  ) {
    return this.ordersService.updatePaymentStatus(id, dto.status);
  }

  @Post(':orderCode/notify-payment')
  @UseGuards(RateLimitGuard)
  @RateLimit(5, 60)
  async notifyPayment(@Param('orderCode') orderCode: string) {
    return this.ordersService.notifyPayment(orderCode);
  }
}
