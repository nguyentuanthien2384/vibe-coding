import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ShippingMethodsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.shippingMethod.findMany({
      where: { isActive: true },
    });
  }
}
