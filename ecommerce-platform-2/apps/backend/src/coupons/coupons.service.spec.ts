import { CouponType } from '@prisma/client';
import { CouponsService } from './coupons.service';
import { PrismaService } from '../prisma.service';

describe('CouponsService', () => {
  it('caps FIXED discountAmount at orderAmount', async () => {
    const prismaMock = {
      coupon: {
        findUnique: jest.fn().mockResolvedValue({
          id: 1,
          code: 'BIG500',
          type: CouponType.FIXED,
          value: 500000,
          minOrderAmount: null,
          maxDiscount: null,
          startDate: new Date('2020-01-01'),
          endDate: new Date('2099-01-01'),
          usageLimit: 100,
          usedCount: 0,
          isActive: true,
        }),
      },
    } as unknown as PrismaService;

    const service = new CouponsService(prismaMock);
    const result = await service.validate('BIG500', 120000);
    expect(result.discountAmount).toBe(120000);
  });
});

