import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './addresses.dto';

@Injectable()
export class AddressesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number) {
    return this.prisma.address.findMany({
      where: { userId, deletedAt: null },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(userId: number, id: number) {
    const address = await this.prisma.address.findFirst({
      where: { id, userId, deletedAt: null },
    });

    if (!address) {
      throw new NotFoundException('Không tìm thấy địa chỉ');
    }

    return address;
  }

  async create(userId: number, dto: CreateAddressDto) {
    // If this is the first address, make it default regardless of dto.isDefault
    const count = await this.prisma.address.count({
      where: { userId, deletedAt: null },
    });
    const isDefault = count === 0 ? true : dto.isDefault || false;

    // If setting as default, unset other defaults
    if (isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        ...dto,
        userId,
        isDefault,
      },
    });
  }

  async update(userId: number, id: number, dto: UpdateAddressDto) {
    const address = await this.findOne(userId, id);

    // If setting as default, unset other defaults
    if (dto.isDefault === true && !address.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.update({
      where: { id },
      data: dto,
    });
  }

  async remove(userId: number, id: number) {
    const address = await this.findOne(userId, id);

    // If deleting default address, try to set another one as default
    if (address.isDefault) {
      const anotherAddress = await this.prisma.address.findFirst({
        where: { userId, id: { not: id }, deletedAt: null },
      });

      if (anotherAddress) {
        await this.prisma.address.update({
          where: { id: anotherAddress.id },
          data: { isDefault: true },
        });
      }
    }

    return this.prisma.address.update({
      where: { id },
      data: { deletedAt: new Date(), isDefault: false },
    });
  }

  async setDefault(userId: number, id: number) {
    await this.findOne(userId, id);

    // Unset current default
    await this.prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });

    // Set new default
    return this.prisma.address.update({
      where: { id },
      data: { isDefault: true },
    });
  }
}
