import { OrderClient } from "@/components/orders/order-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Quản lý đơn hàng | TechBite Dashboard",
  description: "Quản lý đơn hàng và trạng thái vận chuyển",
};

export default function OrdersPage() {
  return (
    <PermissionGuard permissions={['VIEW_ORDERS']}>
      <OrderClient />
    </PermissionGuard>
  );
}
