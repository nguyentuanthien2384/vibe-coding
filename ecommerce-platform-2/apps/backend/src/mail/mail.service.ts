import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { SettingsService } from '../settings/settings.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly settingsService: SettingsService,
  ) {}

  /**
   * Gửi email sử dụng cấu hình SMTP từ Database (Real-time)
   */
  async sendMail(options: {
    to: string;
    subject: string;
    template: string;
    context: any;
    from?: string;
  }) {
    try {
      const smtp = await this.settingsService.findByGroup('email');
      
      // Nếu không có cấu hình trong DB, dùng MailerService mặc định (từ ENV)
      if (!smtp || !smtp.mail_host || !smtp.mail_user) {
        return await this.mailerService.sendMail(options);
      }

      this.logger.log(`Sending dynamic email to ${options.to} via ${smtp.mail_host}`);

      // Tạo transporter tạm thời từ cấu hình DB
      const transporter = nodemailer.createTransport({
        host: smtp.mail_host,
        port: Number(smtp.mail_port),
        secure: Number(smtp.mail_port) === 465,
        auth: {
          user: smtp.mail_user,
          pass: smtp.mail_pass,
        },
      });

      return await this.mailerService.sendMail({
        ...options,
        from: options.from || `"${smtp.mail_from_name || 'TechBite'}" <${smtp.mail_from_address || 'noreply@techbite.com'}>`,
      });
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error.stack);
      throw error;
    }
  }
}
