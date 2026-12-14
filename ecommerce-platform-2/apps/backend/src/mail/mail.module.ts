import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { EjsAdapter } from '@nestjs-modules/mailer/adapters/ejs.adapter';
import { join } from 'path';
import { SettingsModule } from '../settings/settings.module';
import { SettingsService } from '../settings/settings.service';
import { MailService } from './mail.service';

@Module({
  imports: [
    SettingsModule,
    MailerModule.forRootAsync({
      imports: [SettingsModule],
      useFactory: async (settingsService: SettingsService) => {
        const settings = await settingsService.findByGroup('email');

        return {
          transport: {
            host: settings?.mail_host || process.env.MAIL_HOST || 'smtp.mailtrap.io',
            port: Number(settings?.mail_port) || Number(process.env.MAIL_PORT) || 2525,
            auth: {
              user: settings?.mail_user || process.env.MAIL_USER,
              pass: settings?.mail_pass || process.env.MAIL_PASS,
            },
            secure: Number(settings?.mail_port || process.env.MAIL_PORT) === 465,
          },
          defaults: {
            from: `"${settings?.mail_from_name || 'TechBite'}" <${settings?.mail_from_address || 'noreply@techbite.com'}>`,
          },
          template: {
            dir: join(__dirname, '../../templates'),
            adapter: new EjsAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
      inject: [SettingsService],
    }),
  ],
  providers: [MailService],
  exports: [MailService, MailerModule],
})
export class MailModule { }

