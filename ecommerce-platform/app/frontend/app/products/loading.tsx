import SkeletonCard from '@/components/shared/skeleton-card';

export default function ProductsLoading() {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 space-y-8 animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="w-full aspect-[21/9] sm:aspect-[3/1] rounded-2xl bg-slate-200/80" />

      {/* Sidebar + Grid Skeleton */}
      <div className="flex flex-col lg:flex-row items-start gap-6 md:gap-8">
        <div className="w-full lg:w-64 h-[420px] rounded-2xl bg-white border border-slate-100 p-5 space-y-4 shrink-0">
          <div className="h-5 w-28 rounded bg-slate-200/80" />
          <div className="space-y-2.5 pt-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 w-full rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>

        <div className="flex-1 w-full min-w-0 space-y-6">
          <div className="h-16 w-full rounded-2xl bg-white border border-slate-100" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
