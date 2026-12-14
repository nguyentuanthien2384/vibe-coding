import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { EjsAdapter } from '@nestjs-modules/mailer/adapters/ejs.adapter';
import { SettingsModule } from '../settings/settings.module';
import { SettingsService } from '../settings/settings.service';
import { MailService, resolveTemplatesDir } from './mail.service';

@Module({
  imports: [
    SettingsModule,
    MailerModule.forRootAsync({
      imports: [SettingsModule],
      useFactory: async (settingsService: SettingsService) => {
        let settings: Record<string, unknown> = {};
        try {
          settings = await settingsService.findByGroup('email');
        } catch {
          settings = {};
        }

        const mailHost =
          (settings?.mail_host as string) ||
          process.env.MAIL_HOST ||
          'smtp.mailtrap.io';
        const mailPort =
          Number(settings?.mail_port) || Number(process.env.MAIL_PORT) || 2525;
        const mailUser = (settings?.mail_user as string) || process.env.MAIL_USER;
        const mailPass = (settings?.mail_pass as string) || process.env.MAIL_PASS;
        const fromName = (settings?.mail_from_name as string) || 'TechBite';
        const fromAddress =
          (settings?.mail_from_address as string) || 'noreply@techbite.com';

        return {
          transport: {
            host: mailHost,
            port: mailPort,
            auth:
              mailUser && mailPass
                ? { user: mailUser, pass: mailPass }
                : undefined,
            secure: mailPort === 465,
          },
          defaults: {
            from: `"${fromName}" <${fromAddress}>`,
          },
          template: {
            dir: resolveTemplatesDir(),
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
export class MailModule {}
