import { Module } from '@nestjs/common';
import { BannersController } from './banners.controller';
import { BannersDashboardController } from './banners.dashboard.controller';
import { BannersService } from './banners.service';
import { PrismaModule } from '../prisma.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [PrismaModule, RedisModule],
  controllers: [BannersController, BannersDashboardController],
  providers: [BannersService],
})
export class BannersModule {}
