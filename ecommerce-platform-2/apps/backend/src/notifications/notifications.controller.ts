import { Controller, Post, Get, Body, Query, UseGuards, Patch, Param, ParseIntPipe } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { TestEmailDto } from './dto/test-email.dto';
import { GetNotificationsQueryDto } from './dto/get-notifications-query.dto';
import { NotificationType } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Req } from '@nestjs/common';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('test-email')
  async testEmail(@Body() dto: TestEmailDto) {
    const subjectMap: Record<NotificationType, string> = {
      [NotificationType.ORDER_CONFIRM]: 'Xác nhận đơn hàng #TEST',
      [NotificationType.ORDER_STATUS_UPDATE]: 'Cập nhật trạng thái đơn hàng #TEST',
      [NotificationType.PAYMENT_CONFIRM]: 'Xác nhận thanh toán đơn hàng #TEST',
      [NotificationType.REGISTER_SUCCESS]: 'Chào mừng bạn đến với TechBite',
      [NotificationType.PASSWORD_CHANGED]:
        'Cảnh báo: Mật khẩu đã được thay đổi',
      [NotificationType.SECURITY_ALERT]:
        'Cảnh báo bảo mật: Phát hiện truy cập bất thường',
    };

    const templateMap: Record<NotificationType, string> = {
      [NotificationType.ORDER_CONFIRM]: 'order-confirm',
      [NotificationType.ORDER_STATUS_UPDATE]: 'order-status-update',
      [NotificationType.PAYMENT_CONFIRM]: 'payment-confirm',
      [NotificationType.REGISTER_SUCCESS]: 'welcome',
      [NotificationType.PASSWORD_CHANGED]: 'password-changed',
      [NotificationType.SECURITY_ALERT]: 'security-alert',
    };

    return this.notificationsService.createNotification({
      recipient: dto.email,
      type: dto.type,
      subject: subjectMap[dto.type],
      template: templateMap[dto.type],
      metadata: {
        name: 'Test User',
        orderCode: 'ORD-TEST-12345',
      },
    });
  }

  @Get()
  @UseGuards(AuthGuard)
  async getNotifications(
    @Query() query: GetNotificationsQueryDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.notificationsService.findAll({
      ...query,
      userId: Number(userId),
    });
  }

  @Get('app')
  @UseGuards(AuthGuard)
  async getAppNotifications(@Query() query: any, @Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.findAppNotifications(Number(userId), query);
  }

  @Patch('app/:id/read')
  @UseGuards(AuthGuard)
  async markAsRead(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.markAsRead(id, Number(userId));
  }

  @Patch('app/read-all')
  @UseGuards(AuthGuard)
  async markAllAsRead(@Req() req: any) {
    const userId = req.user.sub;
    return this.notificationsService.markAllAsRead(Number(userId));
  }
}
