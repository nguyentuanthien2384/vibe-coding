import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import {
  CreateStaffDto,
  UpdateStaffDto,
  UpdateOverridesDto,
} from './dto/staff.dto';
import * as bcrypt from 'bcrypt';
import { Prisma, UserRole } from '@prisma/client';
import {
  ALL_ASSIGNABLE_PERMISSIONS,
  PERMISSIONS,
} from '../constants/permissions.constant';
import { JwtPayload } from '../auth/interfaces/authenticated-request.interface';

const SAFE_STAFF_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
  roleId: true,
  extraPermissions: true,
  internalNotes: true,
  roleGroup: {
    select: {
      id: true,
      name: true,
      permissions: true,
    },
  },
} satisfies Prisma.UserSelect;

@Injectable()
export class StaffService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async findAll(roleGroup?: string, roleFilter?: UserRole) {
    const allowedRoleFilter =
      roleFilter === UserRole.ADMIN || roleFilter === UserRole.STAFF
        ? roleFilter
        : undefined;

    return this.prisma.user.findMany({
      where: {
        role: allowedRoleFilter
          ? allowedRoleFilter
          : { in: [UserRole.ADMIN, UserRole.STAFF] },
        roleId: roleGroup || undefined,
        deletedAt: null,
      },
      select: SAFE_STAFF_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const staff = await this.prisma.user.findFirst({
      where: {
        id,
        role: { in: [UserRole.ADMIN, UserRole.STAFF] },
        deletedAt: null,
      },
      select: SAFE_STAFF_SELECT,
    });
    if (!staff) {
      throw new NotFoundException('Không tìm thấy nhân viên');
    }
    return staff;
  }

  async create(data: CreateStaffDto, requester?: JwtPayload) {
    if (
      data.role === UserRole.ADMIN &&
      requester &&
      requester.role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ quản trị viên tối cao mới có thể tạo tài khoản ADMIN',
      );
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) throw new ConflictException('Email đã được sử dụng');

    const normalizedPhone = data.phone?.trim() ? data.phone.trim() : null;
    if (normalizedPhone) {
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: normalizedPhone },
      });
      if (existingPhone) {
        throw new ConflictException('Số điện thoại đã được sử dụng');
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const normalizedRoleId =
      data.role === UserRole.ADMIN || !data.roleId ? null : data.roleId;

    return this.prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        phone: normalizedPhone,
        password: hashedPassword,
        role: data.role,
        roleId: normalizedRoleId,
        isActive: data.isActive ?? true,
      },
      select: SAFE_STAFF_SELECT,
    });
  }

  async update(id: number, data: UpdateStaffDto, requester?: JwtPayload) {
    const target = await this.findOne(id);

    if (requester && requester.role !== UserRole.ADMIN) {
      if (target.role === UserRole.ADMIN || data.role === UserRole.ADMIN) {
        throw new ForbiddenException(
          'Chỉ quản trị viên tối cao mới có quyền chỉnh sửa tài khoản ADMIN',
        );
      }
    }

    if (requester && requester.sub === id) {
      if (data.isActive === false) {
        throw new BadRequestException('Không thể tự khóa tài khoản của chính mình');
      }
      if (data.role && data.role !== target.role) {
        throw new BadRequestException('Không thể tự thay đổi vai trò của chính mình');
      }
    }

    const isDemotingOrDeactivatingAdmin =
      target.role === UserRole.ADMIN &&
      ((data.role && data.role !== UserRole.ADMIN) || data.isActive === false);

    if (isDemotingOrDeactivatingAdmin) {
      const adminCount = await this.prisma.user.count({
        where: { role: UserRole.ADMIN, isActive: true, deletedAt: null },
      });
      if (adminCount <= 1) {
        throw new BadRequestException(
          'Không thể hạ cấp hoặc khóa quản trị viên cuối cùng',
        );
      }
    }

    const normalizedPhone =
      data.phone !== undefined
        ? data.phone.trim()
          ? data.phone.trim()
          : null
        : undefined;

    if (normalizedPhone) {
      const existingPhone = await this.prisma.user.findFirst({
        where: { phone: normalizedPhone, id: { not: id } },
      });
      if (existingPhone) {
        throw new ConflictException('Số điện thoại đã được sử dụng');
      }
    }

    const nextRole = data.role ?? target.role;
    const normalizedRoleId =
      nextRole === UserRole.ADMIN
        ? null
        : data.roleId !== undefined
          ? data.roleId || null
          : undefined;

    const shouldRevokeSessions =
      data.isActive === false ||
      (data.role !== undefined && data.role !== target.role) ||
      (normalizedRoleId !== undefined && normalizedRoleId !== target.roleId);

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(data.fullName !== undefined && { fullName: data.fullName }),
        ...(normalizedPhone !== undefined && { phone: normalizedPhone }),
        ...(data.role !== undefined && { role: data.role }),
        ...(normalizedRoleId !== undefined && { roleId: normalizedRoleId }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.internalNotes !== undefined && {
          internalNotes: data.internalNotes,
        }),
        ...(shouldRevokeSessions && { tokenVersion: { increment: 1 } }),
      },
      select: SAFE_STAFF_SELECT,
    });

    if (shouldRevokeSessions) {
      await this.redis.deleteByPattern(`refresh_token:${id}:*`);
    }

    return updated;
  }

  async updateOverrides(
    id: number,
    data: UpdateOverridesDto,
    requester?: JwtPayload,
  ) {
    const target = await this.findOne(id);

    if (
      requester &&
      requester.role !== UserRole.ADMIN &&
      target.role === UserRole.ADMIN
    ) {
      throw new ForbiddenException(
        'Không thể chỉnh sửa quyền bổ sung của tài khoản ADMIN',
      );
    }

    const invalidPerms = data.permissions.filter(
      (p) =>
        p === PERMISSIONS.ALL ||
        (!ALL_ASSIGNABLE_PERMISSIONS.includes(p) && requester?.role !== UserRole.ADMIN),
    );
    if (invalidPerms.length > 0 && requester?.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        `Quyền không hợp lệ hoặc bị giới hạn: ${invalidPerms.join(', ')}`,
      );
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        extraPermissions: data.permissions,
        tokenVersion: { increment: 1 },
      },
      select: SAFE_STAFF_SELECT,
    });

    await this.redis.deleteByPattern(`refresh_token:${id}:*`);
    return updated;
  }

  async remove(id: number, requester?: JwtPayload) {
    const staff = await this.findOne(id);

    if (requester && requester.sub === id) {
      throw new BadRequestException('Không thể tự xóa tài khoản của chính mình');
    }

    if (
      requester &&
      requester.role !== UserRole.ADMIN &&
      staff.role === UserRole.ADMIN
    ) {
      throw new ForbiddenException(
        'Chỉ quản trị viên tối cao mới có quyền xóa ADMIN',
      );
    }

    if (staff.role === UserRole.ADMIN) {
      const adminCount = await this.prisma.user.count({
        where: { role: UserRole.ADMIN, isActive: true, deletedAt: null },
      });
      if (adminCount <= 1) {
        throw new BadRequestException(
          'Không thể xóa quản trị viên cuối cùng',
        );
      }
    }

    const deleted = await this.prisma.user.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
        tokenVersion: { increment: 1 },
      },
      select: SAFE_STAFF_SELECT,
    });

    await this.redis.deleteByPattern(`refresh_token:${id}:*`);
    return deleted;
  }
}
