// Skeleton loading components for Home Page
// Used when API data is being fetched

export const HeroBannerSkeleton = () => (
  <section className="bg-surface-container-lowest rounded-2xl overflow-hidden px-6 md:px-10 py-6 md:py-8 flex flex-col-reverse md:flex-row items-center justify-between gap-6 md:gap-10 animate-pulse">
    <div className="flex-1 flex flex-col gap-4 w-full">
      <div className="h-10 bg-surface-container rounded-xl w-3/4" />
      <div className="h-10 bg-surface-container rounded-xl w-1/2" />
      <div className="h-4 bg-surface-container rounded-lg w-full" />
      <div className="h-4 bg-surface-container rounded-lg w-4/5" />
      <div className="h-10 bg-primary/20 rounded-full w-32 mt-1" />
    </div>
    <div className="flex-1 w-full h-[240px] bg-surface-container rounded-xl" />
  </section>
);

export const CategorySectionSkeleton = () => (
  <section>
    <div className="flex items-end justify-between mb-4">
      <div className="h-7 w-48 bg-surface-container rounded-lg animate-pulse" />
      <div className="h-1 w-16 bg-surface-container rounded-full animate-pulse" />
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 md:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-surface-container-lowest rounded-xl p-4 md:p-5 flex flex-col items-center gap-3 animate-pulse"
        >
          <div className="w-12 h-12 bg-surface-container rounded-full" />
          <div className="h-4 w-20 bg-surface-container rounded-lg" />
        </div>
      ))}
    </div>
  </section>
);

export const FeaturedMenuSkeleton = () => (
  <section>
    <div className="flex items-center justify-between mb-4">
      <div className="h-7 w-44 bg-surface-container rounded-lg animate-pulse" />
      <div className="h-4 w-20 bg-surface-container rounded-lg animate-pulse" />
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-surface-container-lowest rounded-xl overflow-hidden animate-pulse">
          <div className="aspect-[5/4] bg-surface-container" />
          <div className="p-3.5 flex flex-col gap-2">
            <div className="h-4 bg-surface-container rounded-lg w-4/5" />
            <div className="h-4 bg-surface-container rounded-lg w-3/5" />
            <div className="h-5 bg-surface-container rounded-lg w-1/2 mt-1" />
            <div className="h-8 bg-primary/20 rounded-lg mt-1" />
          </div>
        </div>
      ))}
    </div>
  </section>
);
