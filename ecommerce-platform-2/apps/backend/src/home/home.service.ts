import { Injectable } from '@nestjs/common';
import { BannerPosition } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEYS } from '../constants/cache.constant';

@Injectable()
export class HomeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getBanners() {
    const cacheConfig = CACHE_KEYS.HOME.actions.getBanners;
    const cacheKey = cacheConfig.key();
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const banners = await this.prisma.banner.findMany({
      where: {
        position: BannerPosition.HOME_HERO,
        isActive: true,
        deletedAt: null,
      },
      orderBy: { sortOrder: 'asc' },
    });

    await this.redis.set(cacheKey, JSON.stringify(banners), cacheConfig.ttl);
    return banners;
  }
}
