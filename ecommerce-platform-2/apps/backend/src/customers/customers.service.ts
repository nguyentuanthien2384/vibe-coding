import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import {
  CustomerQueryDto,
  CreateCustomerDto,
  UpdateCustomerDto,
  AddAddressDto,
} from './dto/customer.dto';
import { Prisma, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const SAFE_CUSTOMER_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  isActive: true,
  internalNotes: true,
  points: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

interface GuestRow {
  role: string;
  fullName: string;
  id: string;
  email: string;
  phone: string;
  status: number | boolean;
  createdAt: Date;
  orderCount: bigint | number;
  totalSpent: Prisma.Decimal | number | null;
}

@Injectable()
export class CustomersService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async findAll(query: CustomerQueryDto) {
    const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10', 10) || 10));
    const skip = (page - 1) * limit;
    const search = (query.search || '').trim();
    const role = query.role;
    const status = query.status;

    if (role === 'GUEST') {
      if (status === 'inactive') {
        return {
          data: [],
          meta: { total: 0, page, limit, totalPages: 0 },
        };
      }
      const guests = await this.findAllGuests(page, limit, search);
      return {
        data: guests.data,
        meta: {
          total: guests.total,
          page,
          limit,
          totalPages: Math.ceil(guests.total / limit),
        },
      };
    }

    if (role === 'CUSTOMER') {
      const registered = await this.findAllRegistered(
        page,
        limit,
        search,
        status,
      );
      return {
        data: registered.data,
        meta: {
          total: registered.total,
          page,
          limit,
          totalPages: Math.ceil(registered.total / limit),
        },
      };
    }

    const [registeredRes, guestsRes] = await Promise.all([
      this.findAllRegistered(1, 10000, search, status),
      status === 'inactive'
        ? Promise.resolve({ data: [], total: 0 })
        : this.findAllGuests(1, 10000, search),
    ]);

    const combinedData = [...registeredRes.data, ...guestsRes.data].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const total = combinedData.length;
    const paginatedData = combinedData.slice(skip, skip + limit);

    return {
      data: paginatedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async findAllRegistered(
    page: number,
    limit: number,
    search: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const where: Prisma.UserWhereInput = {
      role: UserRole.CUSTOMER,
      deletedAt: null,
    };

    if (status) {
      where.isActive = status === 'active';
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { orders: true },
          },
          orders: {
            select: { totalAmount: true },
          },
        },
      }),
    ]);

    const data = users.map((user) => ({
      id: user.id,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      status: user.isActive,
      internalNotes: user.internalNotes,
      points: user.points,
      orderCount: user._count.orders,
      totalSpent: user.orders.reduce(
        (sum, order) => sum + Number(order.totalAmount),
        0,
      ),
      createdAt: user.createdAt,
    }));

    return { data, total };
  }

  private async findAllGuests(page: number, limit: number, search: string) {
    const safePage = Math.max(1, Math.floor(page));
    const safeLimit = Math.min(10000, Math.max(1, Math.floor(limit)));
    const safeSkip = (safePage - 1) * safeLimit;

    const escaped = search.replace(/[%_\\]/g, '\\$&');
    const likePattern = `%${escaped}%`;
    const searchCondition = search
      ? Prisma.sql`AND (fullName LIKE ${likePattern} OR email LIKE ${likePattern} OR phone LIKE ${likePattern})`
      : Prisma.empty;

    const guests = await this.prisma.$queryRaw<GuestRow[]>`
      SELECT
        'GUEST' as role,
        ANY_VALUE(fullName) as fullName,
        email as id,
        email,
        ANY_VALUE(phone) as phone,
        1 as status,
        MAX(createdAt) as createdAt,
        COUNT(id) as orderCount,
        SUM(totalAmount) as totalSpent
      FROM orders
      WHERE userId IS NULL
      ${searchCondition}
      GROUP BY email
      ORDER BY createdAt DESC
      LIMIT ${safeLimit} OFFSET ${safeSkip}
    `;

    const totalCountRes = await this.prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(DISTINCT email) as count
      FROM orders
      WHERE userId IS NULL
      ${searchCondition}
    `;

    const total = Number(totalCountRes[0]?.count || 0);

    return {
      data: guests.map((g) => ({
        ...g,
        status: Boolean(g.status),
        orderCount: Number(g.orderCount),
        totalSpent: Number(g.totalSpent || 0),
      })),
      total,
    };
  }

  async findOne(id: string) {
    const isNumeric = /^\d+$/.test(id.trim());

    if (isNumeric) {
      const userId = Number(id.trim());
      const user = await this.prisma.user.findFirst({
        where: { id: userId, role: UserRole.CUSTOMER, deletedAt: null },
        include: {
          addresses: { where: { deletedAt: null } },
          orders: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          pointTransactions: {
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
          _count: {
            select: { orders: true },
          },
        },
      });

      if (!user) {
        throw new NotFoundException('Không tìm thấy khách hàng');
      }

      const totalSpent = await this.prisma.order.aggregate({
        where: { userId: user.id },
        _sum: { totalAmount: true },
      });

      return {
        profile: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          internalNotes: user.internalNotes,
          points: user.points,
          createdAt: user.createdAt,
        },
        addresses: user.addresses,
        pointTransactions: user.pointTransactions,
        orders: {
          data: user.orders,
          meta: { total: user._count.orders },
        },
        stats: {
          totalSpent: Number(totalSpent._sum.totalAmount || 0),
          lastOrderAt: user.orders[0]?.createdAt || null,
        },
      };
    }

    const email = id.trim();
    const orders = await this.prisma.order.findMany({
      where: { email: { equals: email }, userId: null },
      orderBy: { createdAt: 'desc' },
    });

    if (orders.length === 0) {
      throw new NotFoundException('Không tìm thấy khách hàng hoặc khách vãng lai');
    }

    const latestOrder = orders[0];
    const totalSpent = orders.reduce(
      (sum, o) => sum + Number(o.totalAmount),
      0,
    );

    return {
      profile: {
        id: id,
        fullName: latestOrder.fullName,
        email: latestOrder.email,
        phone: latestOrder.phone,
        role: 'GUEST',
        isActive: true,
        points: 0,
        createdAt: latestOrder.createdAt,
      },
      addresses: [],
      pointTransactions: [],
      orders: {
        data: orders,
        meta: { total: orders.length },
      },
      stats: {
        totalSpent,
        lastOrderAt: latestOrder.createdAt,
      },
    };
  }

  async create(dto: CreateCustomerDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email đã tồn tại trong hệ thống');
    }

    const normalizedPhone = dto.phone?.trim() ? dto.phone.trim() : null;
    if (normalizedPhone) {
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: normalizedPhone },
      });
      if (existingPhone) {
        throw new ConflictException('Số điện thoại đã tồn tại trong hệ thống');
      }
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phone: normalizedPhone,
        internalNotes: dto.internalNotes,
        password: hashedPassword,
        role: UserRole.CUSTOMER,
      },
      select: SAFE_CUSTOMER_SELECT,
    });
  }

  async update(id: number, dto: UpdateCustomerDto) {
    const user = await this.prisma.user.findFirst({
      where: { id, role: UserRole.CUSTOMER, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Email đã được sử dụng bởi người dùng khác');
      }
    }

    const normalizedPhone =
      dto.phone !== undefined
        ? dto.phone.trim()
          ? dto.phone.trim()
          : null
        : undefined;

    if (normalizedPhone) {
      const existingPhone = await this.prisma.user.findFirst({
        where: { phone: normalizedPhone, id: { not: id } },
      });
      if (existingPhone) {
        throw new ConflictException('Số điện thoại đã được sử dụng bởi người dùng khác');
      }
    }

    const shouldRevoke = dto.isActive === false;

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.fullName !== undefined && { fullName: dto.fullName }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(normalizedPhone !== undefined && { phone: normalizedPhone }),
        ...(dto.internalNotes !== undefined && {
          internalNotes: dto.internalNotes,
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(shouldRevoke && { tokenVersion: { increment: 1 } }),
      },
      select: SAFE_CUSTOMER_SELECT,
    });

    if (shouldRevoke) {
      await this.redis.deleteByPattern(`refresh_token:${id}:*`);
    }

    return updated;
  }

  async addAddress(userId: number, dto: AddAddressDto) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, role: UserRole.CUSTOMER, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...dto,
          userId,
        },
      });
    });
  }

  async updateStatus(id: number, isActive: boolean) {
    const user = await this.prisma.user.findFirst({
      where: { id, role: UserRole.CUSTOMER, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        isActive,
        tokenVersion: isActive ? undefined : { increment: 1 },
      },
      select: SAFE_CUSTOMER_SELECT,
    });

    if (!isActive) {
      await this.redis.deleteByPattern(`refresh_token:${id}:*`);
    }

    return updated;
  }
}
