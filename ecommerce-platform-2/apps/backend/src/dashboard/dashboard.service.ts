import { Injectable } from '@nestjs/common';
import { OrderStatus, PaymentStatus, UserRole } from '@prisma/client';
import dayjs from 'dayjs';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class DashboardService {
  private readonly OVERVIEW_CACHE_KEY = 'dashboard:overview';

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  private calcTrendPercent(today: number, yesterday: number): {
    trend: string;
    trendType: 'up' | 'down';
  } {
    if (yesterday === 0) {
      const pct = today > 0 ? 100 : 0;
      return { trend: `${pct.toFixed(1)}%`, trendType: 'up' };
    }
    const diffPct = ((today - yesterday) / yesterday) * 100;
    return {
      trend: `${Math.abs(diffPct).toFixed(1)}%`,
      trendType: diffPct >= 0 ? 'up' : 'down',
    };
  }

  async getOverview() {
    const cached = await this.redis.get(this.OVERVIEW_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }

    const todayStart = dayjs().startOf('day').toDate();
    const yesterdayStart = dayjs().subtract(1, 'day').startOf('day').toDate();

    const paidRevenueWhere = {
      orderStatus: { notIn: [OrderStatus.CANCELLED, OrderStatus.RETURNED] },
      paymentStatus: PaymentStatus.PAID,
    };

    const [
      totalUsers,
      newUsersToday,
      newUsersYesterday,
      totalOrders,
      newOrdersToday,
      newOrdersYesterday,
      totalSalesData,
      salesTodayData,
      salesYesterdayData,
      pendingOrders,
      pendingOrdersYesterdayCreated,
      recentOrders,
      salesChartData,
    ] = await Promise.all([
      this.prisma.user.count({
        where: { role: UserRole.CUSTOMER, deletedAt: null },
      }),
      this.prisma.user.count({
        where: {
          role: UserRole.CUSTOMER,
          deletedAt: null,
          createdAt: { gte: todayStart },
        },
      }),
      this.prisma.user.count({
        where: {
          role: UserRole.CUSTOMER,
          deletedAt: null,
          createdAt: { gte: yesterdayStart, lt: todayStart },
        },
      }),

      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
      this.prisma.order.count({
        where: { createdAt: { gte: yesterdayStart, lt: todayStart } },
      }),

      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: paidRevenueWhere,
      }),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { ...paidRevenueWhere, createdAt: { gte: todayStart } },
      }),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          ...paidRevenueWhere,
          createdAt: { gte: yesterdayStart, lt: todayStart },
        },
      }),

      this.prisma.order.count({ where: { orderStatus: OrderStatus.PENDING } }),
      this.prisma.order.count({
        where: {
          orderStatus: OrderStatus.PENDING,
          createdAt: { gte: yesterdayStart, lt: todayStart },
        },
      }),

      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),

      this.getSalesChartData(),
    ]);

    const totalSales = Number(totalSalesData._sum.totalAmount) || 0;
    const salesToday = Number(salesTodayData._sum.totalAmount) || 0;
    const salesYesterday = Number(salesYesterdayData._sum.totalAmount) || 0;

    const pendingTodayCount = await this.prisma.order.count({
      where: {
        orderStatus: OrderStatus.PENDING,
        createdAt: { gte: todayStart },
      },
    });

    const userTrend = this.calcTrendPercent(newUsersToday, newUsersYesterday);
    const orderTrend = this.calcTrendPercent(newOrdersToday, newOrdersYesterday);
    const salesTrend = this.calcTrendPercent(salesToday, salesYesterday);
    const pendingTrend = this.calcTrendPercent(
      pendingTodayCount,
      pendingOrdersYesterdayCreated,
    );

    const overview = {
      stats: [
        {
          title: 'Total User',
          value: totalUsers.toLocaleString(),
          trend: userTrend.trend,
          trendType: userTrend.trendType,
          icon: 'users',
        },
        {
          title: 'Total Order',
          value: totalOrders.toLocaleString(),
          trend: orderTrend.trend,
          trendType: orderTrend.trendType,
          icon: 'shopping-bag',
        },
        {
          title: 'Total Sales',
          value: totalSales.toLocaleString('vi-VN') + ' VNĐ',
          trend: salesTrend.trend,
          trendType: salesTrend.trendType,
          icon: 'bar-chart',
        },
        {
          title: 'Pending Order',
          value: pendingOrders.toLocaleString(),
          trend: pendingTrend.trend,
          trendType: pendingTrend.trendType,
          icon: 'clock',
        },
      ],
      recentOrders: recentOrders.map((order) => ({
        orderId: order.id,
        id: order.orderCode,
        product: order.items[0]?.productName || 'Unknown Product',
        itemsCount: order.items.length,
        location: order.address.split(',').slice(-2).join(',').trim(),
        date: dayjs(order.createdAt).format('DD.MM.YYYY - HH:mm'),
        amount: Number(order.totalAmount).toLocaleString('vi-VN') + ' VNĐ',
        status: order.orderStatus,
      })),
      salesChart: salesChartData,
    };

    await this.redis.set(
      this.OVERVIEW_CACHE_KEY,
      JSON.stringify(overview),
      60,
    );
    return overview;
  }

  private async getSalesChartData() {
    const days = 12;
    const windowStart = dayjs().subtract(days - 1, 'day').startOf('day').toDate();
    const windowEnd = dayjs().endOf('day').toDate();

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: windowStart,
          lte: windowEnd,
        },
        orderStatus: {
          notIn: [OrderStatus.CANCELLED, OrderStatus.RETURNED],
        },
        paymentStatus: PaymentStatus.PAID,
      },
      select: {
        createdAt: true,
        totalAmount: true,
      },
    });

    const totalsByDay = new Map<string, number>();
    for (const order of orders) {
      const key = dayjs(order.createdAt).format('DD/MM');
      totalsByDay.set(
        key,
        (totalsByDay.get(key) || 0) + Number(order.totalAmount || 0),
      );
    }

    const chartData: Array<{ name: string; sales: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const name = dayjs().subtract(i, 'day').format('DD/MM');
      chartData.push({
        name,
        sales: totalsByDay.get(name) || 0,
      });
    }

    return chartData;
  }
}
