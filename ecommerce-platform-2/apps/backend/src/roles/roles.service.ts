import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      include: {
        _count: {
          select: { users: true },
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

  async create(data: CreateRoleDto) {
    const existing = await this.prisma.role.findUnique({
      where: { name: data.name },
    });
    if (existing) throw new ConflictException('Tên nhóm quyền đã tồn tại');

    return this.prisma.role.create({
      data,
    });
  }

  async update(id: string, data: UpdateRoleDto) {
    const role = await this.findOne(id);
    
    if (role.isSystem && data.name && data.name !== role.name) {
      throw new BadRequestException('Không thể đổi tên nhóm quyền hệ thống');
    }

    return this.prisma.role.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    const role = await this.findOne(id);
    if (role.isSystem) throw new BadRequestException('Không thể xóa nhóm quyền hệ thống');

    const userCount = await this.prisma.user.count({ where: { roleId: id } });
    if (userCount > 0) {
      throw new BadRequestException('Không thể xóa nhóm quyền đang có nhân viên thuộc về');
    }

    return this.prisma.role.delete({ where: { id } });
  }
}
