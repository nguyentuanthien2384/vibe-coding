import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { UpdatePointsConfigDto } from './dto/update-points-config.dto';

@Injectable()
export class PointsService {
  private readonly CONFIG_CACHE_KEY = 'points:config';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getConfig() {
    // Try Cache
    const cached = await this.redis.get(this.CONFIG_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }

    // Try DB
    let config = await this.prisma.pointsConfig.findUnique({
      where: { id: 'system_config' },
    });

    // If not exist, create default
    if (!config) {
      config = await this.prisma.pointsConfig.create({
        data: {
          id: 'system_config',
          earnRate: 0.1, // 10%
          exchangeRate: 10.0, // 1 point = 10đ
          maxUsagePercentage: 0.5, // 50%
        },
      });
    }

    // Format response (convert decimals to percentages for UI consistency)
    const formattedConfig = {
      earnRate: Number(config.earnRate) * 100,
      exchangeRate: Number(config.exchangeRate),
      maxUsagePercentage: Number(config.maxUsagePercentage) * 100,
    };

    // Cache for 24 hours
    await this.redis.set(
      this.CONFIG_CACHE_KEY,
      JSON.stringify(formattedConfig),
      86400,
    );

    return formattedConfig;
  }

  async updateConfig(dto: UpdatePointsConfigDto) {
    const config = await this.prisma.pointsConfig.upsert({
      where: { id: 'system_config' },
      update: {
        earnRate: dto.earnRate / 100,
        exchangeRate: dto.exchangeRate,
        maxUsagePercentage: dto.maxUsagePercentage / 100,
      },
      create: {
        id: 'system_config',
        earnRate: dto.earnRate / 100,
        exchangeRate: dto.exchangeRate,
        maxUsagePercentage: dto.maxUsagePercentage / 100,
      },
    });

    // Clear cache
    await this.redis.del(this.CONFIG_CACHE_KEY);

    return {
      earnRate: Number(config.earnRate) * 100,
      exchangeRate: Number(config.exchangeRate),
      maxUsagePercentage: Number(config.maxUsagePercentage) * 100,
    };
  }

  async getUserPointsInfo(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    const history = await this.prisma.pointTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const config = await this.getConfig();

    return {
      currentPoints: user.points,
      balanceInCurrency: user.points * config.exchangeRate,
      exchangeRate: config.exchangeRate,
      history,
    };
  }
}
