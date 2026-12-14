import { OrderDetailClient } from "@/components/orders/order-detail-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Chi tiết đơn hàng | TechBite Dashboard",
  description: "Xem chi tiết và cập nhật hành trình đơn hàng",
};

export default function OrderDetailPage() {
  return (
    <PermissionGuard permissions={['VIEW_ORDERS']}>
      <OrderDetailClient />
    </PermissionGuard>
  );
}
