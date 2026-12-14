import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class SettingsService {
  private readonly CACHE_PREFIX = 'settings:group:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const settings = await this.prisma.setting.findMany();
    
    // Group by 'group' field
    return settings.reduce((acc, curr) => {
      const group = curr.group || 'general';
      if (!acc[group]) {
        acc[group] = {};
      }
      acc[group][curr.key] = curr.value;
      return acc;
    }, {});
  }

  async findByGroup(group: string) {
    const cacheKey = `${this.CACHE_PREFIX}${group}`;
    
    // Try cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const settings = await this.prisma.setting.findMany({
      where: { group },
    });

    const result = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});

    // Cache for 24 hours as per plan
    await this.redis.set(cacheKey, JSON.stringify(result), 86400);
    return result;
  }

  async updateBulk(group: string, settings: { key: string; value: any }[]) {
    await this.prisma.$transaction(
      settings.map((s) =>
        this.prisma.setting.upsert({
          where: { key: s.key },
          update: { 
            value: s.value ?? null, 
            group 
          },
          create: { 
            key: s.key, 
            value: s.value ?? null, 
            group 
          },
        }),
      ),
    );

    // Invalidate cache for this group
    await this.redis.del(`${this.CACHE_PREFIX}${group}`);
    // Also clear a potential 'all' cache if exists (though we use grouped cache now)
    return { success: true };
  }

  async getByKey(key: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { key },
    });
    return setting?.value;
  }
}
