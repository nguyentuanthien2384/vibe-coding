import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateStaffDto, UpdateStaffDto, UpdateOverridesDto } from './dto/staff.dto';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@prisma/client';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  async findAll(roleGroup?: string) {
    return this.prisma.user.findMany({
      where: {
        role: { in: [UserRole.ADMIN, UserRole.STAFF] },
        roleId: roleGroup || undefined,
        deletedAt: null,
      },
      include: {
        roleGroup: {
          select: { 
            name: true,
            permissions: true
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const staff = await this.prisma.user.findUnique({
      where: { id },
      include: {
        roleGroup: true,
      },
    });
    if (!staff || staff.role === UserRole.CUSTOMER) {
      throw new NotFoundException('Không tìm thấy nhân viên');
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = staff;
    return result;
  }

  async create(data: CreateStaffDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) throw new ConflictException('Email đã được sử dụng');

    if (data.phone) {
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: data.phone },
      });
      if (existingPhone) throw new ConflictException('Số điện thoại đã được sử dụng');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const createData: any = { ...data };
    if (createData.roleId === '') {
      createData.roleId = null;
    }

    return this.prisma.user.create({
      data: {
        ...createData,
        password: hashedPassword,
      },
    });
  }

  async update(id: number, data: UpdateStaffDto) {
    await this.findOne(id);

    if (data.phone) {
      const existingPhone = await this.prisma.user.findFirst({
        where: { phone: data.phone, id: { not: id } },
      });
      if (existingPhone) throw new ConflictException('Số điện thoại đã được sử dụng');
    }

    const updateData: any = { ...data };
    if (updateData.roleId === '') {
      updateData.roleId = null;
    }
    if (updateData.role === UserRole.ADMIN) {
      updateData.roleId = null; // Admin should not have a specific role group
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async updateOverrides(id: number, data: UpdateOverridesDto) {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { extraPermissions: data.permissions },
    });
  }

  async remove(id: number) {
    const staff = await this.findOne(id);
    if (staff.role === UserRole.ADMIN) {
      const adminCount = await this.prisma.user.count({
        where: { role: UserRole.ADMIN, isActive: true },
      });
      if (adminCount <= 1) throw new BadRequestException('Không thể xóa quản trị viên cuối cùng');
    }

    return this.prisma.user.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
  }
}
