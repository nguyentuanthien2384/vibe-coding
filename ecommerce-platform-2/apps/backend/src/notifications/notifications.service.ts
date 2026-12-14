import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NotificationType, NotificationStatus, Prisma, UserRole } from '@prisma/client';
import { PERMISSIONS } from '../constants/permissions.constant';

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
    metadata?: Prisma.InputJsonValue;
  }) {
    const notification = await this.prisma.notification.create({
      data: {
        ...data,
        status: NotificationStatus.PENDING,
      },
    });

    try {
      await this.mailQueue.add(
        'send-mail',
        { notificationId: notification.id },
        {
          attempts: 3,
          backoff: { type: 'exponential', delay: 5000 },
          removeOnComplete: 500,
          removeOnFail: 500,
        },
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to enqueue notification ${notification.id}: ${msg}`);
      await this.prisma.notification.update({
        where: { id: notification.id },
        data: {
          status: NotificationStatus.FAILED,
          error: `Queue unavailable: ${msg}`,
        },
      });
    }

    return notification;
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
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to create app notification: ${msg}`);
      throw error;
    }
  }

  async notifyAdmins(data: {
    title: string;
    content: string;
    type?: string;
    link?: string;
    requiredPermission?: string;
  }) {
    try {
      const adminsAndStaff = await this.prisma.user.findMany({
        where: {
          role: {
            in: [UserRole.ADMIN, UserRole.STAFF],
          },
          isActive: true,
          deletedAt: null,
        },
        select: {
          id: true,
          role: true,
          extraPermissions: true,
          roleGroup: {
            select: { permissions: true },
          },
        },
      });

      const eligibleRecipients = adminsAndStaff.filter((user) => {
        if (user.role === UserRole.ADMIN) return true;
        if (!data.requiredPermission) return true;
        const groupPerms = (user.roleGroup?.permissions as string[]) || [];
        const extraPerms = (user.extraPermissions as string[]) || [];
        const allPerms = new Set([...groupPerms, ...extraPerms]);
        return (
          allPerms.has(PERMISSIONS.ALL) ||
          allPerms.has(data.requiredPermission)
        );
      });

      if (eligibleRecipients.length === 0) return;

      await this.prisma.appNotification.createMany({
        data: eligibleRecipients.map((recipient) => ({
          userId: recipient.id,
          title: data.title,
          content: data.content,
          type: data.type || 'INFO',
          link: data.link,
        })),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to notify admins: ${msg}`);
    }
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    status?: NotificationStatus;
    userId?: number | null;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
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

  async findAppNotifications(
    userId: number,
    query: { page?: number; limit?: number },
  ) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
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
    const updated = await this.prisma.appNotification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
    if (updated.count === 0) {
      throw new NotFoundException('Không tìm thấy thông báo');
    }
    return { success: true };
  }

  async markAllAsRead(userId: number) {
    return this.prisma.appNotification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}
