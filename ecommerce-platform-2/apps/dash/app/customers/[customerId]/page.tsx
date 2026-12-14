import { CustomerDetailClient } from "@/components/customers/customer-detail-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Chi tiết khách hàng | TechBite Dashboard",
  description: "Xem thông tin chi tiết, địa chỉ và lịch sử đơn hàng của khách hàng",
};

export default async function CustomerDetailPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  return (
    <PermissionGuard permissions={["VIEW_CUSTOMERS", "MANAGE_CUSTOMERS"]}>
      <CustomerDetailClient customerId={customerId} />
    </PermissionGuard>
  );
}
