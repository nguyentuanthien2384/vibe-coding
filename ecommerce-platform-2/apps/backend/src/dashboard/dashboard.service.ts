import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { OrderStatus, UserRole } from '@prisma/client';
import dayjs from 'dayjs';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const todayStart = dayjs().startOf('day').toDate();

    const [
      totalUsers,
      newUsersToday,
      totalOrders,
      newOrdersToday,
      totalSalesData,
      newSalesTodayData,
      pendingOrders,
      pendingOrdersYesterday,
      recentOrders,
      salesChartData,
    ] = await Promise.all([
      // Users
      this.prisma.user.count({ where: { role: UserRole.CUSTOMER, deletedAt: null } }),
      this.prisma.user.count({ where: { role: UserRole.CUSTOMER, deletedAt: null, createdAt: { gte: todayStart } } }),
      
      // Orders
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: todayStart } } }),

      // Sales
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { orderStatus: { not: OrderStatus.CANCELLED } },
      }),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { orderStatus: { not: OrderStatus.CANCELLED }, createdAt: { gte: todayStart } },
      }),

      // Pending
      this.prisma.order.count({ where: { orderStatus: OrderStatus.PENDING } }),
      this.prisma.order.count({ where: { orderStatus: OrderStatus.PENDING, createdAt: { lt: todayStart } } }),

      // Recent
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),

      // Chart
      this.getSalesChartData(),
    ]);

    // Trend calculations
    const usersYesterdayTotal = totalUsers - newUsersToday;
    const userTrend = usersYesterdayTotal > 0 ? (newUsersToday / usersYesterdayTotal) * 100 : 0;

    const ordersYesterdayTotal = totalOrders - newOrdersToday;
    const orderTrend = ordersYesterdayTotal > 0 ? (newOrdersToday / ordersYesterdayTotal) * 100 : 0;

    const totalSales = Number(totalSalesData._sum.totalAmount) || 0;
    const salesToday = Number(newSalesTodayData._sum.totalAmount) || 0;
    const salesYesterdayTotal = totalSales - salesToday;
    const salesTrend = salesYesterdayTotal > 0 ? (salesToday / salesYesterdayTotal) * 100 : 0;

    const pendingTrend = pendingOrdersYesterday > 0 ? ((pendingOrders - pendingOrdersYesterday) / pendingOrdersYesterday) * 100 : 0;

    return {
      stats: [
        {
          title: 'Total User',
          value: totalUsers.toLocaleString(),
          trend: `${userTrend.toFixed(1)}%`,
          trendType: userTrend >= 0 ? 'up' : 'down',
          icon: 'users',
        },
        {
          title: 'Total Order',
          value: totalOrders.toLocaleString(),
          trend: `${orderTrend.toFixed(1)}%`,
          trendType: orderTrend >= 0 ? 'up' : 'down',
          icon: 'shopping-bag',
        },
        {
          title: 'Total Sales',
          value: totalSales.toLocaleString('vi-VN') + ' VNĐ',
          trend: `${salesTrend.toFixed(1)}%`,
          trendType: salesTrend >= 0 ? 'up' : 'down',
          icon: 'bar-chart',
        },
        {
          title: 'Pending Order',
          value: pendingOrders.toLocaleString(),
          trend: `${Math.abs(pendingTrend).toFixed(1)}%`,
          trendType: pendingTrend >= 0 ? 'up' : 'down',
          icon: 'clock',
        },
      ],
      recentOrders: recentOrders.map((order) => ({

        id: order.orderCode,
        product: order.items[0]?.productName || 'Unknown Product',
        location: order.address.split(',').slice(-2).join(',').trim(),
        date: dayjs(order.createdAt).format('DD.MM.YYYY - HH:mm A'),
        amount: Number(order.totalAmount).toLocaleString('vi-VN') + ' VNĐ',
        status: order.orderStatus,
      })),
      salesChart: salesChartData,
    };
  }

  private async getSalesChartData() {
    // Get sales for the last 12 days or specific points
    const days = 12;
    const chartData: any[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day');
      const startOfDay = date.startOf('day').toDate();
      const endOfDay = date.endOf('day').toDate();

      const sales = await this.prisma.order.aggregate({
        _sum: {
          totalAmount: true,
        },
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
          orderStatus: {
            not: OrderStatus.CANCELLED,
          },
        },
      });

      chartData.push({
        name: date.format('DD/MM'),
        sales: Number(sales._sum.totalAmount) || 0,
      });
    }

    return chartData;
  }
}
