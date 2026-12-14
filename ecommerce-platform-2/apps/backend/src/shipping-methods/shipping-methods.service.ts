import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ShippingMethodsService {
  private readonly CACHE_KEY = 'shipping-methods:active';

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async findAll() {
    const cached = await this.redis.get(this.CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }

    const methods = await this.prisma.shippingMethod.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    const formatted = methods.map((m) => ({
      ...m,
      price: Number(m.price),
    }));

    await this.redis.set(this.CACHE_KEY, JSON.stringify(formatted), 3600);
    return formatted;
  }
}
