import { CustomerClient } from "@/components/customers/customer-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Quản lý khách hàng | TechBite Dashboard",
  description: "Xem danh sách và quản lý thông tin khách hàng",
};

export default function CustomersPage() {
  return (
    <PermissionGuard permissions={["VIEW_CUSTOMERS", "MANAGE_CUSTOMERS"]}>
      <CustomerClient />
    </PermissionGuard>
  );
}
