import { ProductForm } from "@/components/products/product-form";
import { PermissionGuard } from "@/components/auth/permission-guard";

export const metadata = {
  title: "Chỉnh sửa sản phẩm | DashStack",
  description: "Cập nhật thông tin sản phẩm",
};

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  return (
    <PermissionGuard permission="MANAGE_PRODUCTS">
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#202224]">Chỉnh sửa sản phẩm</h1>
          <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Cập nhật các thông tin chi tiết của sản phẩm</p>
        </div>
        
        <ProductForm mode="edit" productId={id} />
      </div>
    </PermissionGuard>
  );
}
