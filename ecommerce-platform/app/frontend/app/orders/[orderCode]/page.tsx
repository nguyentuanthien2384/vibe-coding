import { Metadata } from "next";
import { OrderDetailContainer } from "@/components/orders/order-detail-container";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}): Promise<Metadata> {
  const { orderCode } = await params;
  return {
    title: `Chi tiết đơn hàng ${orderCode} | TechBite Store`,
    description: `Xem chi tiết sản phẩm, tiến trình vận chuyển và thông tin thanh toán cho đơn hàng ${orderCode}`,
  };
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = await params;

  return (
    <main className="flex-1">
      <OrderDetailContainer orderCode={orderCode} />
    </main>
  );
}
