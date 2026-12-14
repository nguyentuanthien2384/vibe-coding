import { Controller, Get } from '@nestjs/common';
import { HomeService } from './home.service';

@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get('banners')
  async getBanners() {
    const data = await this.homeService.getBanners();
    return { data };
  }
}
