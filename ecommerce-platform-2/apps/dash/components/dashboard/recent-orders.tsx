"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface RecentOrderRow {
  id: string;
  orderId?: number;
  product: string;
  itemsCount?: number;
  location: string;
  date: string;
  amount: string;
  status: string;
}

const statusMap = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPING: "info",
  DELIVERED: "success",
  CANCELLED: "danger",
  RETURNED: "danger",
} as const;

export function RecentOrders({ orders = [] }: { orders: RecentOrderRow[] }) {
  return (
    <div className="bg-white rounded-xl border border-[#E0E0E0] overflow-hidden">
      <div className="px-5 py-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#202224]">Recent Orders</h2>
        <Link href="/orders" className="text-xs font-semibold text-[#4880FF] hover:underline">
          Xem tất cả
        </Link>
      </div>
      {orders.length === 0 ? (
        <div className="p-10 text-center text-sm text-gray-500">
          Chưa có đơn hàng nào gần đây.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Order Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => {
              const detailHref = order.orderId ? `/orders/${order.orderId}` : "/orders";
              const extraItems = (order.itemsCount ?? 1) - 1;
              return (
                <TableRow key={order.id} className="hover:bg-[#F9FAFB]/70">
                  <TableCell>
                    <Link
                      href={detailHref}
                      className="font-bold text-[#4880FF] hover:underline"
                    >
                      #{order.id}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={detailHref} className="hover:text-[#4880FF] transition-colors">
                      <span>{order.product}</span>
                      {extraItems > 0 && (
                        <span className="text-xs text-gray-500 ml-1.5">
                          (+{extraItems} sản phẩm khác)
                        </span>
                      )}
                    </Link>
                  </TableCell>
                  <TableCell>{order.location}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>{order.amount}</TableCell>
                  <TableCell>
                    <Badge
                      variant={statusMap[order.status as keyof typeof statusMap] || "neutral"}
                      className="px-2.5 py-0.5 text-xs rounded-lg"
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

