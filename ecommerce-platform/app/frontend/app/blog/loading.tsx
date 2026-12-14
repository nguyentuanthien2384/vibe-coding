export default function BlogLoading() {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 space-y-8 animate-pulse">
      {/* Header + Category Filter Skeleton */}
      <div className="space-y-4">
        <div className="h-9 w-64 rounded-xl bg-slate-200/80" />
        <div className="flex gap-2.5 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 w-28 rounded-full bg-slate-200/70 shrink-0" />
          ))}
        </div>
      </div>

      {/* Hero Featured Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 h-[360px] rounded-3xl bg-slate-200/80" />
        <div className="lg:col-span-4 space-y-6">
          <div className="h-[168px] rounded-2xl bg-slate-200/70" />
          <div className="h-[168px] rounded-2xl bg-slate-200/70" />
        </div>
      </div>

      {/* Blog Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4 space-y-3">
            <div className="aspect-video w-full rounded-xl bg-slate-200/70" />
            <div className="h-5 w-4/5 rounded bg-slate-200/70" />
            <div className="h-4 w-3/5 rounded bg-slate-200/60" />
          </div>
        ))}
      </div>
    </main>
  );
}
