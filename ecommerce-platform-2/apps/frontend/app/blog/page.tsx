import { Suspense } from 'react';
import { Metadata } from 'next';
import { BlogGrid } from '@/components/blog/BlogGrid';

export const metadata: Metadata = {
  title: 'Blog | E-Commerce Platform',
  description: 'Read the latest articles, news, and guides from our experts.',
};

export default function BlogListingPage() {
  return (
    <div className="bg-white flex-1 pb-12">
      {/* Hero Section */}
      <section className="bg-slate-50 border-b border-slate-100 py-7 md:py-9 mb-6">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            Our Blog
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            Discover the latest trends, expert advice, and inspiring stories to elevate your lifestyle.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 lg:px-6 max-w-7xl">
        <Suspense fallback={<div className="animate-pulse bg-slate-100 rounded-xl h-64 w-full" />}>
          <BlogGrid />
        </Suspense>
      </main>
    </div>
  );
}
