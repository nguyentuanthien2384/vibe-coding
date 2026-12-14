import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { PrismaService } from '../prisma.service';
import { NotificationStatus } from '@prisma/client';

@Processor('mail-queue')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    if (job.name === 'send-mail') {
      const { notificationId } = job.data;
      const notification = await this.prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        this.logger.error(`Notification ${notificationId} not found`);
        return;
      }

      try {
        await this.mailerService.sendMail({
          to: notification.recipient,
          subject: notification.subject,
          template: `./${notification.template}`,
          context: {
            ...(notification.metadata as any),
            frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
          },
        });

        await this.prisma.notification.update({
          where: { id: notificationId },
          data: { status: NotificationStatus.SENT },
        });

        this.logger.log(`Email sent successfully to ${notification.recipient}`);
      } catch (error) {
        this.logger.error(
          `Failed to send email to ${notification.recipient}: ${error.message}`,
        );

        await this.prisma.notification.update({
          where: { id: notificationId },
          data: {
            status: NotificationStatus.FAILED,
            error: error.message,
          },
        });

        throw error;
      }
    }
  }
}
