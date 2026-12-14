import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import * as ejs from 'ejs';
import * as fs from 'fs';
import * as nodemailer from 'nodemailer';
import { join } from 'path';
import { SettingsService } from '../settings/settings.service';

export function resolveTemplatesDir(): string {
  const candidates = [
    join(__dirname, '../templates'),
    join(__dirname, '../../templates'),
    join(process.cwd(), 'dist/templates'),
    join(process.cwd(), 'src/templates'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) {
      return dir;
    }
  }
  return join(process.cwd(), 'src/templates');
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang xử lý',
  SHIPPING: 'Đang giao hàng',
  DELIVERED: 'Đã giao hàng',
  CANCELLED: 'Đã hủy',
  RETURNED: 'Đã hoàn trả',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: 'Chưa thanh toán',
  PENDING: 'Đang chờ xác nhận',
  PAID: 'Đã thanh toán',
  FAILED: 'Thanh toán thất bại',
  REFUNDED: 'Đã hoàn tiền',
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly settingsService: SettingsService,
  ) {}

  async sendMail(options: {
    to: string;
    subject: string;
    template: string;
    context: Record<string, unknown>;
    from?: string;
  }) {
    try {
      const [smtp, general] = await Promise.all([
        this.settingsService.findByGroup('email').catch(() => ({} as Record<string, unknown>)),
        this.settingsService.findByGroup('general').catch(() => ({} as Record<string, unknown>)),
      ]);

      const siteName =
        (general?.site_name as string) ||
        (smtp?.mail_from_name as string) ||
        'TechBite';
      const copyrightText =
        (general?.copyright_text as string) ||
        `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;

      const rawStatus = options.context?.status as string | undefined;
      const rawPaymentStatus = options.context?.paymentStatus as string | undefined;

      const enrichedContext: Record<string, unknown> = {
        ...options.context,
        siteName,
        copyrightText,
        frontendUrl:
          (options.context?.frontendUrl as string) ||
          process.env.FRONTEND_URL ||
          'http://localhost:4000',
        ...(rawStatus && {
          statusLabel: ORDER_STATUS_LABELS[rawStatus] || rawStatus,
        }),
        ...(rawPaymentStatus && {
          paymentStatusLabel:
            PAYMENT_STATUS_LABELS[rawPaymentStatus] || rawPaymentStatus,
        }),
      };

      const mailHost = (smtp?.mail_host as string) || process.env.MAIL_HOST;
      const mailPort = Number(smtp?.mail_port || process.env.MAIL_PORT || 587);
      const mailUser = (smtp?.mail_user as string) || process.env.MAIL_USER;
      const mailPass = (smtp?.mail_pass as string) || process.env.MAIL_PASS;
      const fromHeader =
        options.from ||
        `"${(smtp?.mail_from_name as string) || siteName}" <${(smtp?.mail_from_address as string) || mailUser || 'noreply@techbite.com'}>`;

      if (mailHost && mailUser && mailPass) {
        const cleanTemplate = options.template
          .replace(/^\.\//, '')
          .replace(/\.ejs$/i, '');
        const templatePath = join(resolveTemplatesDir(), `${cleanTemplate}.ejs`);
        const html = await ejs.renderFile(templatePath, enrichedContext, {
          strict: true,
        });

        const transporter = nodemailer.createTransport({
          host: mailHost,
          port: mailPort,
          secure: mailPort === 465,
          auth: {
            user: mailUser,
            pass: mailPass,
          },
        });

        this.logger.log(
          `Sending dynamic email to ${options.to} via ${mailHost}:${mailPort}`,
        );
        return await transporter.sendMail({
          from: fromHeader,
          to: options.to,
          subject: options.subject,
          html,
        });
      }

      return await this.mailerService.sendMail({
        ...options,
        from: fromHeader,
        context: enrichedContext,
      });
    } catch (error: unknown) {
      const stack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to send email to ${options.to}`, stack);
      throw error;
    }
  }
}
