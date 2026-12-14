import { ProductForm } from "@/components/products/product-form";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Thêm sản phẩm mới | DashStack",
  description: "Thêm sản phẩm mới vào hệ thống",
};

export default function NewProductPage() {
  return (
    <PermissionGuard permission="MANAGE_PRODUCTS">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#202224]">Thêm sản phẩm mới</h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">Điền đầy đủ thông tin để tạo sản phẩm mới</p>
        </div>

        <ProductForm mode="add" />
      </div>
    </PermissionGuard>
  );
}
