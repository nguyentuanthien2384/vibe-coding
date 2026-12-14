import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import {
  ALL_ASSIGNABLE_PERMISSIONS,
  PERMISSIONS,
} from '../constants/permissions.constant';
import { JwtPayload } from '../auth/interfaces/authenticated-request.interface';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  private validatePermissionsList(permissions: string[], requester?: JwtPayload) {
    const isAdmin = requester?.role === UserRole.ADMIN;
    const disallowed = permissions.filter((p) =>
      isAdmin
        ? p !== PERMISSIONS.ALL && !ALL_ASSIGNABLE_PERMISSIONS.includes(p)
        : !ALL_ASSIGNABLE_PERMISSIONS.includes(p),
    );
    if (disallowed.length > 0) {
      throw new ForbiddenException(
        `Quyền không hợp lệ hoặc bị giới hạn: ${disallowed.join(', ')}`,
      );
    }
  }

  async findAll() {
    return this.prisma.role.findMany({
      include: {
        _count: {
          select: { users: { where: { deletedAt: null } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
    });
    if (!role) throw new NotFoundException('Không tìm thấy nhóm quyền');
    return role;
  }

  async create(data: CreateRoleDto, requester?: JwtPayload) {
    const existing = await this.prisma.role.findUnique({
      where: { name: data.name },
    });
    if (existing) throw new ConflictException('Tên nhóm quyền đã tồn tại');

    this.validatePermissionsList(data.permissions, requester);

    return this.prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        permissions: data.permissions,
        isSystem: false,
      },
    });
  }

  async update(id: string, data: UpdateRoleDto, requester?: JwtPayload) {
    const role = await this.findOne(id);

    if (role.isSystem) {
      if (data.name && data.name !== role.name) {
        throw new BadRequestException('Không thể đổi tên nhóm quyền hệ thống');
      }
      if (data.permissions !== undefined) {
        throw new BadRequestException(
          'Không thể chỉnh sửa quyền của nhóm quyền hệ thống',
        );
      }
    }

    if (data.name && data.name !== role.name) {
      const existingName = await this.prisma.role.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (existingName) {
        throw new ConflictException('Tên nhóm quyền đã tồn tại');
      }
    }

    if (data.permissions !== undefined) {
      this.validatePermissionsList(data.permissions, requester);
    }

    const updated = await this.prisma.role.update({
      where: { id },
      data,
    });

    if (data.permissions !== undefined) {
      await this.prisma.user.updateMany({
        where: { roleId: id, deletedAt: null },
        data: { tokenVersion: { increment: 1 } },
      });
    }

    return updated;
  }

  async remove(id: string) {
    const role = await this.findOne(id);
    if (role.isSystem) {
      throw new BadRequestException('Không thể xóa nhóm quyền hệ thống');
    }

    const userCount = await this.prisma.user.count({
      where: { roleId: id, deletedAt: null },
    });
    if (userCount > 0) {
      throw new BadRequestException(
        'Không thể xóa nhóm quyền đang có nhân viên thuộc về',
      );
    }

    return this.prisma.role.delete({ where: { id } });
  }
}
