export default function DashboardRouteLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Đang chuyển trang...">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-72 rounded-md bg-slate-200/60" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-slate-200/80" />
      </div>

      <div className="h-16 w-full rounded-2xl bg-white border border-gray-100 p-4 flex items-center gap-3">
        <div className="h-9 w-64 rounded-xl bg-slate-100" />
        <div className="h-9 w-36 rounded-xl bg-slate-100" />
        <div className="h-9 w-36 rounded-xl bg-slate-100 hidden sm:block" />
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 p-6 space-y-4">
        <div className="h-10 w-full rounded-xl bg-slate-100" />
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="h-14 w-full rounded-xl bg-slate-50" />
        ))}
      </div>
    </div>
  );
}
