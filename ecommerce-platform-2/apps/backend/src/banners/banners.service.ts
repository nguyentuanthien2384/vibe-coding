import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEYS } from '../constants/cache.constant';
import { BannerPosition } from '@prisma/client';

@Injectable()
export class BannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getBanners(position?: BannerPosition) {
    const posQuery = position || 'ALL';
    const cacheConfig = CACHE_KEYS.BANNERS.actions.getByPosition;
    const cacheKey = cacheConfig.key(posQuery);

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const where: any = { isActive: true, deletedAt: null };
    if (position) {
      where.position = position;
    }

    const banners = await this.prisma.banner.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    });

    await this.redis.set(cacheKey, JSON.stringify(banners), cacheConfig.ttl);
    return banners;
  }

  async findAll(position?: BannerPosition) {
    const where: any = { deletedAt: null };
    if (position) {
      where.position = position;
    }

    return this.prisma.banner.findMany({
      where,
      orderBy: [{ position: 'asc' }, { sortOrder: 'asc' }],
    });
  }

  async findOne(id: number) {
    return this.prisma.banner.findUnique({
      where: { id },
    });
  }

  async create(data: any) {
    const banner = await this.prisma.banner.create({
      data,
    });
    await this.clearBannerCache();
    return banner;
  }

  async update(id: number, data: any) {
    const banner = await this.prisma.banner.update({
      where: { id },
      data,
    });
    await this.clearBannerCache();
    return banner;
  }

  async remove(id: number) {
    await this.prisma.banner.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await this.clearBannerCache();
    return { success: true };
  }

  async reorder(orders: { id: number; sortOrder: number }[]) {
    await this.prisma.$transaction(
      orders.map((item) =>
        this.prisma.banner.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.clearBannerCache();
    return { success: true };
  }

  private async clearBannerCache() {
    const pattern = `${CACHE_KEYS.BANNERS.module}:${CACHE_KEYS.BANNERS.version}:*`;
    await Promise.allSettled([
      this.redis.deleteByPattern(pattern),
      this.redis.del(CACHE_KEYS.HOME.actions.getBanners.key()),
    ]);
  }
}
