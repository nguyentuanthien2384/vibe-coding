import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { SearchQueryDto } from './dto/search-query.dto';
import { JwtPayload } from '../auth/interfaces/authenticated-request.interface';
import { PERMISSIONS } from '../constants/permissions.constant';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  private hasPermission(user: JwtPayload | undefined, permission: string): boolean {
    if (!user) return false;
    if (user.role === UserRole.ADMIN) return true;
    const perms = user.permissions || [];
    return perms.includes(PERMISSIONS.ALL) || perms.includes(permission);
  }

  async searchAll(queryDto: SearchQueryDto, requester?: JwtPayload) {
    try {
      const { q, limit = 5 } = queryDto;
      const canViewOrders = this.hasPermission(requester, PERMISSIONS.VIEW_ORDERS);
      const canViewProducts = this.hasPermission(requester, PERMISSIONS.VIEW_PRODUCTS);
      const canViewCustomers = this.hasPermission(requester, PERMISSIONS.VIEW_CUSTOMERS);
      const canViewStaff = this.hasPermission(requester, PERMISSIONS.VIEW_STAFF);

      const allowedUserRoles: UserRole[] = [];
      if (canViewCustomers) allowedUserRoles.push(UserRole.CUSTOMER);
      if (canViewStaff) {
        allowedUserRoles.push(UserRole.ADMIN, UserRole.STAFF);
      }

      const [orders, products, users] = await Promise.all([
        canViewOrders
          ? this.prisma.order.findMany({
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
            })
          : Promise.resolve([]),
        canViewProducts
          ? this.prisma.product.findMany({
              where: {
                deletedAt: null,
                OR: [
                  { name: { contains: q } },
                  { slug: { contains: q } },
                ],
              },
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
                isActive: true,
              },
              take: limit,
              orderBy: { createdAt: 'desc' },
            })
          : Promise.resolve([]),
        allowedUserRoles.length > 0
          ? this.prisma.user.findMany({
              where: {
                deletedAt: null,
                role: { in: allowedUserRoles },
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
            })
          : Promise.resolve([]),
      ]);

      return {
        orders,
        products,
        users,
      };
    } catch {
      throw new InternalServerErrorException('An error occurred while searching data');
    }
  }
}
