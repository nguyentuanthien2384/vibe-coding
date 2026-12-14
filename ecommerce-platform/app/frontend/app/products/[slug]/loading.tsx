export default function ProductDetailLoading() {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-5 w-64 rounded bg-slate-200/70 mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery Skeleton */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square w-full rounded-2xl bg-slate-200/80" />
          <div className="flex gap-3">
            {[0, 1, 2, 3].map((t) => (
              <div key={t} className="w-20 h-20 rounded-xl bg-slate-200/70" />
            ))}
          </div>
        </div>

        {/* Info Skeleton */}
        <div className="lg:col-span-6 space-y-5">
          <div className="h-6 w-28 rounded-full bg-slate-200/70" />
          <div className="h-9 w-4/5 rounded-xl bg-slate-200/80" />
          <div className="h-10 w-44 rounded-xl bg-slate-200/70" />
          <div className="space-y-2.5 pt-2">
            <div className="h-4 w-full rounded bg-slate-200/60" />
            <div className="h-4 w-5/6 rounded bg-slate-200/60" />
            <div className="h-4 w-2/3 rounded bg-slate-200/60" />
          </div>
          <div className="h-12 w-full rounded-xl bg-slate-200/80 pt-4" />
        </div>
      </div>
    </main>
  );
}
