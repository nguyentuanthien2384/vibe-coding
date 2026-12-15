export default function RootLoading() {
  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-6 py-10 flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3 text-on-surface-variant">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">
          progress_activity
        </span>
        <p className="text-sm font-medium">Đang tải dữ liệu...</p>
      </div>
    </main>
  );
}
