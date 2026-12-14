import { ProductClient } from "@/components/products/product-client";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Quản lý sản phẩm | DashStack",
  description: "Quản lý danh sách sản phẩm của hệ thống",
};

export default async function ProductPage() {
  return (
    <PermissionGuard permission="VIEW_PRODUCTS">
      <ProductClient />
    </PermissionGuard>
  );
}
