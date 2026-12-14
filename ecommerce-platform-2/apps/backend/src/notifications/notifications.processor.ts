import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { NotificationStatus } from '@prisma/client';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma.service';

interface SendMailJobData {
  notificationId: number;
}

@Processor('mail-queue')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    private readonly mailService: MailService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<SendMailJobData, unknown, string>): Promise<void> {
    if (job.name !== 'send-mail') return;

    const { notificationId } = job.data;
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      this.logger.error(`Notification ${notificationId} not found`);
      return;
    }

    try {
      const metadata =
        (notification.metadata as Record<string, unknown> | null) || {};
      await this.mailService.sendMail({
        to: notification.recipient,
        subject: notification.subject,
        template: notification.template,
        context: {
          ...metadata,
          frontendUrl: process.env.FRONTEND_URL || 'http://localhost:4000',
        },
      });

      await this.prisma.notification.update({
        where: { id: notificationId },
        data: { status: NotificationStatus.SENT, error: null },
      });

      this.logger.log(`Email sent successfully to ${notification.recipient}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      const maxAttempts = job.opts.attempts ?? 1;
      const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;

      this.logger.error(
        `Failed to send email to ${notification.recipient} (attempt ${job.attemptsMade + 1}/${maxAttempts}): ${message}`,
      );

      if (isFinalAttempt) {
        await this.prisma.notification.update({
          where: { id: notificationId },
          data: {
            status: NotificationStatus.FAILED,
            error: message,
          },
        });
      }

      throw error;
    }
  }
}
