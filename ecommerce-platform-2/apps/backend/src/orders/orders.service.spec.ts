import { BadRequestException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PointsService } from '../points/points.service';
import { SettingsService } from '../settings/settings.service';

describe('OrdersService state machine', () => {
  it('rejects invalid transition from CANCELLED to DELIVERED', async () => {
    const prismaMock = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: 1,
          orderCode: 'TB-1',
          orderStatus: OrderStatus.CANCELLED,
          items: [],
        }),
      },
    } as unknown as PrismaService;

    const service = new OrdersService(
      prismaMock,
      {} as RedisService,
      {} as NotificationsService,
      {} as PointsService,
      {} as SettingsService,
    );

    await expect(
      service.updateStatus(1, OrderStatus.DELIVERED),
    ).rejects.toThrow(BadRequestException);
  });
});

