import { Controller, ForbiddenException, Get, Param } from '@nestjs/common';
import { SettingsService } from './settings.service';

const PUBLIC_SETTING_GROUPS = ['general', 'navigation', 'info_seo'] as const;

type PublicSettingGroup = (typeof PUBLIC_SETTING_GROUPS)[number];

function isPublicSettingGroup(group: string): group is PublicSettingGroup {
  return (PUBLIC_SETTING_GROUPS as readonly string[]).includes(group);
}

@Controller('public/settings')
export class SettingsPublicController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get(':group')
  async findByGroup(@Param('group') group: string) {
    if (!isPublicSettingGroup(group)) {
      throw new ForbiddenException('Không có quyền truy cập nhóm cấu hình này');
    }
    const data = await this.settingsService.findByGroup(group);
    return { data };
  }

  @Get()
  async findAll() {
    const all = await this.settingsService.findAll();
    const data: Record<string, Record<string, unknown>> = {};
    for (const group of PUBLIC_SETTING_GROUPS) {
      if (all[group]) {
        data[group] = all[group];
      }
    }
    return { data };
  }
}
