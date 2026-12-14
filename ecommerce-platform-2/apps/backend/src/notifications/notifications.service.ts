import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NotificationType, NotificationStatus } from '@prisma/client';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('mail-queue') private mailQueue: Queue,
  ) {}

  async createNotification(data: {
    userId?: number | null;
    type: NotificationType;
    recipient: string;
    subject: string;
    template: string;
    metadata?: any;
  }) {
    try {
      const notification = await this.prisma.notification.create({
        data: {
          ...data,
          status: NotificationStatus.PENDING,
        },
      });

      await this.mailQueue.add('send-mail', {
        notificationId: notification.id,
      });

      return notification;
    } catch (error) {
      this.logger.error(`Failed to create notification: ${error.message}`);
      throw error;
    }
  }

  async createAppNotification(data: {
    userId: number;
    title: string;
    content: string;
    type?: string;
    link?: string;
  }) {
    try {
      return await this.prisma.appNotification.create({
        data: {
          userId: data.userId,
          title: data.title,
          content: data.content,
          type: data.type || 'INFO',
          link: data.link,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create app notification: ${error.message}`);
      throw error;
    }
  }

  async notifyAdmins(data: {
    title: string;
    content: string;
    type?: string;
    link?: string;
  }) {
    try {
      // Find all users with role ADMIN or STAFF
      const admins = await this.prisma.user.findMany({
        where: {
          role: {
            in: ['ADMIN', 'STAFF'],
          },
          isActive: true,
        },
        select: { id: true },
      });

      if (admins.length === 0) return;

      // Create app notifications for each admin
      const appNotificationsData = admins.map(admin => ({
        userId: admin.id,
        title: data.title,
        content: data.content,
        type: data.type || 'INFO',
        link: data.link,
      }));

      await this.prisma.appNotification.createMany({
        data: appNotificationsData,
      });
    } catch (error) {
      this.logger.error(`Failed to notify admins: ${error.message}`);
    }
  }

  async findAll(query: {
    page?: any;
    limit?: any;
    status?: NotificationStatus;
    userId?: number | null;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const { status, userId } = query;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(userId !== undefined && userId !== null && { userId }),
    };

    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async findAppNotifications(userId: number, query: { page?: any; limit?: any }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const [items, total, unreadCount] = await Promise.all([
      this.prisma.appNotification.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.appNotification.count({ where: { userId } }),
      this.prisma.appNotification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        unreadCount,
      },
    };
  }

  async markAsRead(id: number, userId: number) {
    return this.prisma.appNotification.update({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: number) {
    return this.prisma.appNotification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}
