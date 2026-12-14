'use client';

// Next.js App Router: error.tsx tự động catch lỗi từ Server Component
// BẮT BUỘC là Client Component để dùng reset() callback

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function HomeError({ error, reset }: ErrorPageProps) {
  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 flex flex-col items-center justify-center gap-6 min-h-[60vh]">
      <div className="bg-error-container text-on-error-container rounded-2xl px-8 py-10 flex flex-col items-center gap-4 max-w-md w-full text-center shadow-lg">
        <span
          className="material-symbols-outlined text-5xl text-error"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          cloud_off
        </span>
        <h2 className="text-xl font-bold">Không tải được dữ liệu</h2>
        <p className="text-sm text-on-error-container/70 leading-relaxed">
          {error.message || 'Đã có lỗi xảy ra khi tải trang. Vui lòng thử lại.'}
        </p>
        <button
          onClick={reset}
          className="mt-2 bg-error text-on-error px-8 py-3 rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-md"
        >
          Thử lại
        </button>
      </div>
    </main>
  );
}
