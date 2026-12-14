import { Suspense } from 'react';
import { Metadata } from 'next';
import { BlogGrid } from '@/components/blog/BlogGrid';

export const metadata: Metadata = {
  title: 'Blog | E-Commerce Platform',
  description: 'Read the latest articles, news, and guides from our experts.',
};

export default function BlogListingPage() {
  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Hero Section */}
      <section className="bg-slate-50 border-b border-slate-100 py-16 md:py-24 mb-12">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4">
            Our Blog
          </h1>
          <p className="text-lg text-slate-600">
            Discover the latest trends, expert advice, and inspiring stories to elevate your lifestyle.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 max-w-7xl">
        <Suspense fallback={<div className="animate-pulse bg-slate-100 rounded-xl h-80 w-full" />}>
          <BlogGrid />
        </Suspense>
      </main>
    </div>
  );
}
