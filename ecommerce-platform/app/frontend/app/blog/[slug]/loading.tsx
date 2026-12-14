export default function BlogDetailLoading() {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 animate-pulse">
      <div className="h-4 w-60 rounded bg-slate-200/70 mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-10 w-5/6 rounded-xl bg-slate-200/80" />
          <div className="h-5 w-48 rounded bg-slate-200/60" />
          <div className="aspect-video w-full rounded-2xl bg-slate-200/80" />
          <div className="space-y-3 pt-4">
            <div className="h-4 w-full rounded bg-slate-200/60" />
            <div className="h-4 w-11/12 rounded bg-slate-200/60" />
            <div className="h-4 w-4/5 rounded bg-slate-200/60" />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="h-56 rounded-2xl bg-white border border-slate-100" />
          <div className="h-72 rounded-2xl bg-white border border-slate-100" />
        </div>
      </div>
    </main>
  );
}
