import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import {
  CustomerQueryDto,
  CreateCustomerDto,
  UpdateCustomerDto,
  AddAddressDto,
} from './dto/customer.dto';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: CustomerQueryDto) {
    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '10');
    const skip = (page - 1) * limit;
    const search = query.search || '';
    const role = query.role;
    const status = query.status;

    if (role === 'GUEST') {
      return this.findAllGuests(page, limit, search);
    }

    if (role === 'CUSTOMER') {
      return this.findAllRegistered(page, limit, search, status);
    }

    const [registeredRes, guestsRes] = await Promise.all([
      this.findAllRegistered(1, 1000000, search, status),
      this.findAllGuests(1, 1000000, search),
    ]);

    const combinedData = [...registeredRes.data, ...guestsRes.data].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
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

  private async findAllRegistered(page: number, limit: number, search: string, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = {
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
      orderCount: user._count.orders,
      totalSpent: user.orders.reduce((sum, order) => sum + Number(order.totalAmount), 0),
      createdAt: user.createdAt,
    }));

    return { data, total };
  }

  private async findAllGuests(page: number, limit: number, search: string) {
    const skip = (page - 1) * limit;
    
    const guests = await this.prisma.$queryRawUnsafe<any[]>(`
      SELECT 
        'GUEST' as role,
        ANY_VALUE(fullName) as fullName,
        email as id,
        email,
        ANY_VALUE(phone) as phone,
        true as status,
        MAX(createdAt) as createdAt,
        COUNT(id) as orderCount,
        SUM(totalAmount) as totalSpent
      FROM orders
      WHERE userId IS NULL
      ${search ? `AND (fullName LIKE '%${search}%' OR email LIKE '%${search}%' OR phone LIKE '%${search}%')` : ''}
      GROUP BY email
      ORDER BY createdAt DESC
      LIMIT ${limit} OFFSET ${skip}
    `);

    const totalCountRes = await this.prisma.$queryRawUnsafe<any[]>(`
      SELECT COUNT(DISTINCT email) as count
      FROM orders
      WHERE userId IS NULL
      ${search ? `AND (fullName LIKE '%${search}%' OR email LIKE '%${search}%' OR phone LIKE '%${search}%')` : ''}
    `);

    const total = Number(totalCountRes[0]?.count || 0);

    return {
      data: guests.map(g => ({
        ...g,
        orderCount: Number(g.orderCount),
        totalSpent: Number(g.totalSpent),
      })),
      total
    };
  }

  async findOne(id: string) {
    let user: any = null;
    const userId = parseInt(id);

    if (!isNaN(userId) && !id.includes('@')) {
      user = await this.prisma.user.findUnique({
        where: { id: userId, deletedAt: null },
        include: {
          addresses: { where: { deletedAt: null } },
          orders: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });
    }

    if (user) {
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
          createdAt: user.createdAt,
        },
        addresses: user.addresses,
        orders: {
          data: user.orders,
          meta: { total: user.orders.length },
        },
        stats: {
          totalSpent: Number(totalSpent._sum.totalAmount || 0),
          lastOrderAt: user.orders[0]?.createdAt || null,
        },
      };
    }

    if (!user) {
      const email = id.trim();
      const orders = await this.prisma.order.findMany({
        where: { email: { equals: email } },
        orderBy: { createdAt: 'desc' },
      });

      if (orders.length === 0) {
        throw new NotFoundException('Không tìm thấy khách hàng hoặc khách vãng lai');
      }

      const latestOrder = orders[0];
      const totalSpent = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);

      return {
        profile: {
          id: id,
          fullName: latestOrder.fullName,
          email: latestOrder.email,
          phone: latestOrder.phone,
          role: 'GUEST',
          isActive: true,
          createdAt: latestOrder.createdAt,
        },
        addresses: [],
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
  }  async create(dto: CreateCustomerDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new BadRequestException('Email đã tồn tại trong hệ thống');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
        role: UserRole.CUSTOMER,
      },
    });
  }

  async update(id: number, dto: UpdateCustomerDto) {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existing) throw new BadRequestException('Email đã được sử dụng bởi người dùng khác');
    }

    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async addAddress(userId: number, dto: AddAddressDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async updateStatus(id: number, isActive: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy khách hàng');
    }

    return this.prisma.user.update({
      where: { id },
      data: { 
        isActive,
        tokenVersion: isActive ? undefined : { increment: 1 },
      },
    });
  }
}
