import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PointTransactionType, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { AdjustPointsDto } from './dto/adjust-points.dto';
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
      earnRate: config.earnRate,
      maxUsagePercentage: config.maxUsagePercentage,
      history,
    };
  }

  async adjustCustomerPoints(dto: AdjustPointsDto) {
    return this.prisma.$transaction(async (tx) => {
      const customer = await tx.user.findFirst({
        where: { id: dto.userId, role: UserRole.CUSTOMER, deletedAt: null },
        select: { id: true, points: true },
      });

      if (!customer) {
        throw new NotFoundException('Không tìm thấy khách hàng');
      }

      if (dto.points < 0) {
        const deduct = Math.abs(dto.points);
        const updated = await tx.user.updateMany({
          where: { id: dto.userId, points: { gte: deduct } },
          data: { points: { decrement: deduct } },
        });
        if (updated.count === 0) {
          throw new BadRequestException(
            'Số dư điểm hiện tại không đủ để trừ',
          );
        }
      } else {
        await tx.user.update({
          where: { id: dto.userId },
          data: { points: { increment: dto.points } },
        });
      }

      const freshUser = await tx.user.findUnique({
        where: { id: dto.userId },
        select: { points: true },
      });

      const transaction = await tx.pointTransaction.create({
        data: {
          userId: dto.userId,
          type: PointTransactionType.ADMIN_ADJ,
          points: dto.points,
          balance: freshUser?.points ?? 0,
          description: dto.description,
        },
      });

      return {
        currentPoints: freshUser?.points ?? 0,
        transaction,
      };
    });
  }
}
