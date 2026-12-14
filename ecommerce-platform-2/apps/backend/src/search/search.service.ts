import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { SearchQueryDto } from './dto/search-query.dto';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchAll(queryDto: SearchQueryDto) {
    try {
      const { q, limit = 5 } = queryDto;

      const [orders, products, users] = await Promise.all([
        this.prisma.order.findMany({
          where: {
            OR: [
              { orderCode: { contains: q } },
              { fullName: { contains: q } },
              { phone: { contains: q } },
              { email: { contains: q } },
            ],
          },
          select: {
            id: true,
            orderCode: true,
            fullName: true,
            phone: true,
            totalAmount: true,
            orderStatus: true,
          },
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.product.findMany({
          where: {
            OR: [
              { name: { contains: q } },
              { slug: { contains: q } },
            ],
            isActive: true, // Only show active products in search
          },
          select: {
            id: true,
            name: true,
            price: true,
            imageUrl: true,
          },
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.user.findMany({
          where: {
            OR: [
              { fullName: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
            ],
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
          },
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      return {
        orders,
        products,
        users,
      };
    } catch (error) {
      throw new InternalServerErrorException('An error occurred while searching data');
    }
  }
}
