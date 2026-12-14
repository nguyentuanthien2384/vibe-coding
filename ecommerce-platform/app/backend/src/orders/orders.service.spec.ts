import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderStatus, PaymentMethod, PaymentStatus, ShippingMethod } from '@prisma/client';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { VouchersService } from '../vouchers/vouchers.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PointsService } from '../points/points.service';
import { PaymentWebhookDto } from './dto/payment-webhook.dto';

interface MockOrderRecord {
  id: number;
  orderCode: string;
  userId: number | null;
  sessionId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  detailAddress: string;
  wardName: string;
  districtName: string;
  provinceName: string;
  shippingMethod: ShippingMethod;
  shippingFee: number;
  subtotal: number;
  discountAmount: number;
  pointsUsed: number;
  pointsDiscount: number;
  pointsEarned: number;
  voucherCode: string | null;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  orderNote: string | null;
  createdAt: Date;
  paidAt: Date | null;
  orderItems: Array<{
    id: number;
    productId: number;
    productName: string;
    productImageUrl: string | null;
    price: number;
    quantity: number;
    itemTotal: number;
  }>;
}

describe('OrdersService (Security & Payment Guards)', () => {
  let service: OrdersService;
  let prismaMock: {
    order: {
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    systemSetting: {
      findUnique: jest.Mock;
    };
  };
  let redisMock: {
    get: jest.Mock;
    setEx: jest.Mock;
    del: jest.Mock;
  };
  let notificationsMock: {
    broadcastToAdmins: jest.Mock;
  };

  const originalEnv = process.env;

  const baseOrder = (overrides: Partial<MockOrderRecord> = {}): MockOrderRecord => ({
    id: 101,
    orderCode: 'TB-123456',
    userId: 10,
    sessionId: null,
    customerName: 'Nguyen Van A',
    customerEmail: 'a@example.com',
    customerPhone: '0901234567',
    detailAddress: '123 Le Loi',
    wardName: 'Ben Nghe',
    districtName: 'Quan 1',
    provinceName: 'TP.HCM',
    shippingMethod: ShippingMethod.STANDARD,
    shippingFee: 30000,
    subtotal: 200000,
    discountAmount: 0,
    pointsUsed: 0,
    pointsDiscount: 0,
    pointsEarned: 0,
    voucherCode: null,
    totalAmount: 230000,
    paymentMethod: PaymentMethod.COD,
    paymentStatus: PaymentStatus.PENDING,
    orderStatus: OrderStatus.PENDING,
    orderNote: null,
    createdAt: new Date('2026-08-01T10:00:00Z'),
    paidAt: null,
    orderItems: [],
    ...overrides,
  });

  beforeEach(() => {
    process.env = { ...originalEnv };

    prismaMock = {
      order: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      systemSetting: {
        findUnique: jest.fn().mockResolvedValue(null),
      },
    };
    redisMock = {
      get: jest.fn().mockResolvedValue(null),
      setEx: jest.fn().mockResolvedValue(undefined),
      del: jest.fn().mockResolvedValue(undefined),
    };
    notificationsMock = {
      broadcastToAdmins: jest.fn().mockResolvedValue(undefined),
    };

    service = new OrdersService(
      prismaMock as unknown as PrismaService,
      redisMock as unknown as RedisService,
      {} as unknown as VouchersService,
      { emit: jest.fn() } as unknown as EventEmitter2,
      notificationsMock as unknown as NotificationsService,
      {} as unknown as PointsService,
    );
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.clearAllMocks();
  });

  describe('getOrderDetail (IDOR protection)', () => {
    it('throws UnauthorizedException when registered order is accessed anonymously', async () => {
      prismaMock.order.findUnique.mockResolvedValue(baseOrder({ userId: 10 }));

      await expect(service.getOrderDetail('TB-123456')).rejects.toThrow(UnauthorizedException);
    });

    it('throws ForbiddenException when another user accesses a registered order', async () => {
      prismaMock.order.findUnique.mockResolvedValue(baseOrder({ userId: 10 }));

      await expect(service.getOrderDetail('TB-123456', 99)).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when guest order sessionId mismatches caller session', async () => {
      prismaMock.order.findUnique.mockResolvedValue(
        baseOrder({ userId: null, sessionId: 'sess-1' }),
      );

      await expect(service.getOrderDetail('TB-123456', undefined, 'sess-2')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('returns order details for the rightful owner', async () => {
      prismaMock.order.findUnique.mockResolvedValue(baseOrder({ userId: 10 }));

      const result = await service.getOrderDetail('TB-123456', 10);

      expect(result.orderCode).toBe('TB-123456');
      expect(result.totalAmount).toBe(230000);
    });
  });

  describe('confirmDemoPayment', () => {
    it('throws ForbiddenException in production when ENABLE_DEMO_PAYMENT is not true', async () => {
      process.env.NODE_ENV = 'production';
      delete process.env.ENABLE_DEMO_PAYMENT;

      await expect(service.confirmDemoPayment('TB-123456')).rejects.toThrow(ForbiddenException);
      expect(prismaMock.order.findUnique).not.toHaveBeenCalled();
    });
  });

  describe('handlePaymentWebhook', () => {
    const webhookDto: PaymentWebhookDto = {
      transactionId: 'TXN-001',
      amount: 230000,
      transferContent: 'Thanh toan don TB-123456',
      bankAccount: '9999888899',
    };

    it('throws UnauthorizedException when webhook secret header is missing or invalid', async () => {
      process.env.PAYMENT_WEBHOOK_SECRET = 'super-secret-webhook-key';

      await expect(service.handlePaymentWebhook(webhookDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(
        service.handlePaymentWebhook(webhookDto, 'wrong-secret-webhook-key'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws BadRequestException when target order is already CANCELLED', async () => {
      process.env.PAYMENT_WEBHOOK_SECRET = 'super-secret-webhook-key';
      prismaMock.order.findUnique.mockResolvedValue(
        baseOrder({ orderStatus: OrderStatus.CANCELLED }),
      );

      await expect(
        service.handlePaymentWebhook(webhookDto, 'super-secret-webhook-key'),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when transfer amount is less than order totalAmount', async () => {
      process.env.PAYMENT_WEBHOOK_SECRET = 'super-secret-webhook-key';
      prismaMock.order.findUnique.mockResolvedValue(
        baseOrder({ orderStatus: OrderStatus.PENDING, totalAmount: 230000 }),
      );

      await expect(
        service.handlePaymentWebhook(
          { ...webhookDto, amount: 100000 },
          'super-secret-webhook-key',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
