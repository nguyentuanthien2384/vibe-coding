import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-24 flex flex-col items-center justify-center text-center gap-6 min-h-[60vh]">
      <span className="text-6xl font-black text-primary">404</span>
      <h1 className="text-2xl md:text-3xl font-bold text-on-surface">
        Không tìm thấy trang
      </h1>
      <p className="text-on-surface-variant max-w-md">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
      </p>
      <div className="flex gap-4">
        <Link
          href="/"
          className="px-6 py-3 rounded-full bg-primary text-on-primary font-bold text-sm hover:bg-primary-container transition-colors"
        >
          Về trang chủ
        </Link>
        <Link
          href="/products"
          className="px-6 py-3 rounded-full bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest transition-colors"
        >
          Xem sản phẩm
        </Link>
      </div>
    </main>
  );
}

