export default function HomeLoading() {
  return (
    <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="w-full rounded-3xl bg-slate-200/80 min-h-[380px] sm:min-h-[440px]" />

      {/* Category Rail Skeleton */}
      <div className="py-4 sm:py-6 md:py-8 flex gap-3 justify-center overflow-hidden">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-11 w-28 rounded-2xl bg-slate-200/70 shrink-0" />
        ))}
      </div>

      {/* Social Proof Skeleton */}
      <div className="h-16 w-full rounded-2xl bg-slate-200/60 mb-8" />

      {/* Featured Products Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((card) => (
          <div key={card} className="bg-white rounded-2xl border border-slate-100 p-3 space-y-3">
            <div className="aspect-square w-full rounded-xl bg-slate-200/70" />
            <div className="h-4 w-3/4 rounded bg-slate-200/70" />
            <div className="h-4 w-1/2 rounded bg-slate-200/60" />
            <div className="h-9 w-full rounded-xl bg-slate-200/70" />
          </div>
        ))}
      </div>
    </main>
  );
}
