import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E0E0E0] p-8 text-center shadow-sm">
        <p className="text-5xl font-extrabold text-[#4880FF] mb-3">404</p>
        <h1 className="text-xl font-bold text-[#202224] mb-2">
          Không tìm thấy trang
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#4880FF] text-white text-sm font-semibold hover:bg-[#3A6FE0] transition-colors"
        >
          Quay về Dashboard
        </Link>
      </div>
    </div>
  );
}

