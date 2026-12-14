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
    return this.prisma.$transaction(async (tx) => {
      const count = await tx.address.count({
        where: { userId, deletedAt: null },
      });
      const isDefault = count === 0 ? true : dto.isDefault || false;

      if (isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...dto,
          userId,
          isDefault,
        },
      });
    });
  }

  async update(userId: number, id: number, dto: UpdateAddressDto) {
    const address = await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault === true && !address.isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      // Prevent unsetting default on the user's sole default address
      const nextIsDefault =
        dto.isDefault === false && address.isDefault
          ? true
          : dto.isDefault;

      return tx.address.update({
        where: { id },
        data: {
          ...dto,
          ...(nextIsDefault !== undefined && { isDefault: nextIsDefault }),
        },
      });
    });
  }

  async remove(userId: number, id: number) {
    const address = await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      if (address.isDefault) {
        const anotherAddress = await tx.address.findFirst({
          where: { userId, id: { not: id }, deletedAt: null },
          orderBy: { createdAt: 'desc' },
        });

        if (anotherAddress) {
          await tx.address.update({
            where: { id: anotherAddress.id },
            data: { isDefault: true },
          });
        }
      }

      return tx.address.update({
        where: { id },
        data: { deletedAt: new Date(), isDefault: false },
      });
    });
  }

  async setDefault(userId: number, id: number) {
    await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });

      return tx.address.update({
        where: { id },
        data: { isDefault: true },
      });
    });
  }
}
