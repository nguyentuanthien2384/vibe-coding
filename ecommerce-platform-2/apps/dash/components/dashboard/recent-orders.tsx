"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const statusMap = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPING: "info",
  DELIVERED: "success",
  CANCELLED: "danger",
  RETURNED: "danger",
};

export function RecentOrders({ orders = [] }: { orders: any[] }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E0E0E0] overflow-hidden">
      <div className="p-8 pb-4">
        <h2 className="text-[24px] font-bold text-[#202224]">Recent Orders</h2>
      </div>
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
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="py-5">#{order.id}</TableCell>
              <TableCell className="py-5">{order.product}</TableCell>
              <TableCell className="py-5">{order.location}</TableCell>
              <TableCell className="py-5">{order.date}</TableCell>
              <TableCell className="py-5">{order.amount}</TableCell>
              <TableCell className="py-5">
                <Badge 
                  variant={statusMap[order.status as keyof typeof statusMap] as any || "neutral"}
                  className="px-4 py-1.5 rounded-lg"
                >
                  {order.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

