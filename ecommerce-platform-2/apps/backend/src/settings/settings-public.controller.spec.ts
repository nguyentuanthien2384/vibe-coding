import { ForbiddenException } from '@nestjs/common';
import { SettingsPublicController } from './settings-public.controller';
import { SettingsService } from './settings.service';

describe('SettingsPublicController', () => {
  let controller: SettingsPublicController;
  let settingsService: jest.Mocked<Pick<SettingsService, 'findAll' | 'findByGroup'>>;

  beforeEach(() => {
    settingsService = {
      findAll: jest.fn().mockResolvedValue({
        general: { site_name: 'TechBite' },
        navigation: { header_menu: [] },
        info_seo: { hotline: '1900' },
        email: { mail_pass: 'super-secret-smtp-password' },
        payment: { bank_account_no: '123456' },
      }),
      findByGroup: jest.fn().mockResolvedValue({ site_name: 'TechBite' }),
    };
    controller = new SettingsPublicController(
      settingsService as unknown as SettingsService,
    );
  });

  it('allows public setting groups', async () => {
    const res = await controller.findByGroup('general');
    expect(res.data).toEqual({ site_name: 'TechBite' });
  });

  it('blocks email and payment groups on public endpoint', async () => {
    await expect(controller.findByGroup('email')).rejects.toThrow(
      ForbiddenException,
    );
    await expect(controller.findByGroup('payment')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('filters out private groups from findAll()', async () => {
    const res = await controller.findAll();
    expect(res.data).toHaveProperty('general');
    expect(res.data).toHaveProperty('navigation');
    expect(res.data).toHaveProperty('info_seo');
    expect(res.data).not.toHaveProperty('email');
    expect(res.data).not.toHaveProperty('payment');
  });
});

