// Skeleton loading components for Home Page
// Used when API data is being fetched

export const HeroBannerSkeleton = () => (
  <section className="bg-surface-container-lowest rounded-2xl overflow-hidden px-8 py-12 flex flex-col-reverse md:flex-row items-center justify-between gap-12 animate-pulse">
    <div className="flex-1 flex flex-col gap-6 w-full">
      <div className="h-14 bg-surface-container rounded-xl w-3/4" />
      <div className="h-14 bg-surface-container rounded-xl w-1/2" />
      <div className="h-5 bg-surface-container rounded-lg w-full" />
      <div className="h-5 bg-surface-container rounded-lg w-4/5" />
      <div className="h-14 bg-primary/20 rounded-full w-40 mt-2" />
    </div>
    <div className="flex-1 w-full h-[400px] bg-surface-container rounded-xl" />
  </section>
);

export const CategorySectionSkeleton = () => (
  <section>
    <div className="flex items-end justify-between mb-8">
      <div className="h-8 w-52 bg-surface-container rounded-lg animate-pulse" />
      <div className="h-1 w-24 bg-surface-container rounded-full animate-pulse" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-surface-container-lowest rounded-xl p-8 flex flex-col items-center gap-4 animate-pulse"
        >
          <div className="w-16 h-16 bg-surface-container rounded-full" />
          <div className="h-4 w-20 bg-surface-container rounded-lg" />
        </div>
      ))}
    </div>
  </section>
);

export const FeaturedMenuSkeleton = () => (
  <section>
    <div className="flex items-center justify-between mb-8">
      <div className="h-8 w-48 bg-surface-container rounded-lg animate-pulse" />
      <div className="h-4 w-20 bg-surface-container rounded-lg animate-pulse" />
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-surface-container-lowest rounded-xl overflow-hidden animate-pulse">
          <div className="aspect-square bg-surface-container" />
          <div className="p-5 flex flex-col gap-3">
            <div className="h-4 bg-surface-container rounded-lg w-4/5" />
            <div className="h-4 bg-surface-container rounded-lg w-3/5" />
            <div className="h-6 bg-surface-container rounded-lg w-1/2 mt-1" />
            <div className="h-10 bg-primary/20 rounded-lg mt-2" />
          </div>
        </div>
      ))}
    </div>
  </section>
);
