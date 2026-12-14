import { Controller, Get, Query } from '@nestjs/common';
import { BannersService } from './banners.service';
import { BannerPosition } from '@prisma/client';

@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get()
  async getBanners(@Query('position') position?: BannerPosition) {
    const data = await this.bannersService.getBanners(position);
    return { data };
  }
}
