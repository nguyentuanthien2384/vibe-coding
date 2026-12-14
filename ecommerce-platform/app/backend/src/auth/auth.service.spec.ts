import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('AuthService (Normalization & Replay Protection)', () => {
  let service: AuthService;
  let prismaMock: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
  };
  let jwtMock: {
    sign: jest.Mock;
    verify: jest.Mock;
  };
  let redisMock: {
    get: jest.Mock;
    setEx: jest.Mock;
    delByPattern: jest.Mock;
  };
  let eventEmitterMock: {
    emit: jest.Mock;
  };
  let notificationsMock: {
    broadcastToAdmins: jest.Mock;
  };

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    jwtMock = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
      verify: jest.fn(),
    };
    redisMock = {
      get: jest.fn(),
      setEx: jest.fn().mockResolvedValue(undefined),
      delByPattern: jest.fn().mockResolvedValue(1),
    };
    eventEmitterMock = {
      emit: jest.fn(),
    };
    notificationsMock = {
      broadcastToAdmins: jest.fn().mockResolvedValue(undefined),
    };

    service = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtMock as unknown as JwtService,
      redisMock as unknown as RedisService,
      eventEmitterMock as unknown as EventEmitter2,
      notificationsMock as unknown as NotificationsService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('throws BadRequestException on password confirmation mismatch', async () => {
      await expect(
        service.register({
          email: 'user@example.com',
          password: 'Password1',
          confirmPassword: 'Password2',
          fullName: 'Test User',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('normalizes email casing and whitespace during registration', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        id: 7,
        email: 'user@example.com',
        fullName: 'Test User',
        phone: null,
        avatarUrl: null,
        role: Role.CUSTOMER,
        loyaltyPoints: 0,
        membershipTier: 'MEMBER',
        totalSpentAccum: 0,
        createdAt: new Date('2026-08-01T00:00:00Z'),
        lastLoginAt: null,
      });

      const result = await service.register({
        email: '  User@Example.COM  ',
        password: 'Password1',
        confirmPassword: 'Password1',
        fullName: '  Test User ',
      });

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'user@example.com' },
      });
      const createCalls = prismaMock.user.create.mock.calls as Array<
        [{ data: { email: string; fullName: string } }]
      >;
      expect(createCalls[0][0].data.email).toBe('user@example.com');
      expect(createCalls[0][0].data.fullName).toBe('Test User');
      expect(result.user.email).toBe('user@example.com');
    });
  });

  describe('login', () => {
    it('normalizes email casing and whitespace when looking up user', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'Admin@Example.COM ',
          password: 'Password1',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'admin@example.com' },
        include: { roleGroup: true },
      });
    });
  });

  describe('refreshToken (Replay Attack Prevention)', () => {
    it('revokes all user refresh sessions, marks password_changed, emits security event, and throws UnauthorizedException', async () => {
      jwtMock.verify.mockReturnValue({ sub: 42, jti: 'replayed-jti' });
      redisMock.get.mockResolvedValue(null);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 42,
        email: 'victim@example.com',
        fullName: 'Victim User',
      });

      await expect(service.refreshToken('replayed-refresh-token')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(redisMock.delByPattern).toHaveBeenCalledWith('auth:refresh:42:*');
      expect(redisMock.setEx).toHaveBeenCalledWith(
        'auth:password_changed:42',
        900,
        expect.any(String),
      );
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        'security.token_compromised',
        expect.anything(),
      );
    });
  });
});
