import { Controller, Get, Param } from '@nestjs/common';
import { SettingsService } from './settings.service';

@Controller('public/settings')
export class SettingsPublicController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get(':group')
  async findByGroup(@Param('group') group: string) {
    const data = await this.settingsService.findByGroup(group);
    return { data };
  }

  @Get()
  async findAll() {
    const data = await this.settingsService.findAll();
    return { data };
  }
}
