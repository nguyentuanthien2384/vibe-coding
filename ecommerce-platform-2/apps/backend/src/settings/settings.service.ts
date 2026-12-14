import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class SettingsService {
  private readonly CACHE_PREFIX = 'settings:group:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(): Promise<Record<string, Record<string, unknown>>> {
    const settings = await this.prisma.setting.findMany({
      where: { deletedAt: null },
    });

    return settings.reduce<Record<string, Record<string, unknown>>>(
      (acc, curr) => {
        const group = curr.group || 'general';
        if (!acc[group]) {
          acc[group] = {};
        }
        acc[group][curr.key] = curr.value;
        return acc;
      },
      {},
    );
  }

  async findByGroup(group: string): Promise<Record<string, unknown>> {
    const cacheKey = `${this.CACHE_PREFIX}${group}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as Record<string, unknown>;
    }

    const settings = await this.prisma.setting.findMany({
      where: { group, deletedAt: null },
    });

    const result = settings.reduce<Record<string, unknown>>((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});

    await this.redis.set(cacheKey, JSON.stringify(result), 86400);
    return result;
  }

  async updateBulk(
    group: string,
    settings: { key: string; value: Prisma.InputJsonValue | null }[],
  ) {
    // Keep existing SMTP password if admin leaves mail_pass empty on save
    const filteredSettings =
      group === 'email'
        ? settings.filter(
            (s) =>
              !(
                s.key === 'mail_pass' &&
                (s.value === '' || s.value === null || s.value === undefined)
              ),
          )
        : settings;

    if (filteredSettings.length > 0) {
      await this.prisma.$transaction(
        filteredSettings.map((s) =>
          this.prisma.setting.upsert({
            where: { key: s.key },
            update: {
              value: s.value ?? Prisma.JsonNull,
              group,
              deletedAt: null,
            },
            create: {
              key: s.key,
              value: s.value ?? Prisma.JsonNull,
              group,
            },
          }),
        ),
      );
    }

    await this.redis.del(`${this.CACHE_PREFIX}${group}`);
    return { success: true };
  }

  async getByKey(key: string) {
    const setting = await this.prisma.setting.findFirst({
      where: { key, deletedAt: null },
    });
    return setting?.value;
  }
}
