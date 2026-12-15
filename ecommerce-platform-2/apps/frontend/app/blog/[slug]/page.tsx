import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { RichTextDisplay } from '@/components/ui/RichTextDisplay';
import { fetchPostDetail } from '@/lib/api';
import { getImageUrl } from '@/lib/utils';

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const post = await fetchPostDetail(params.slug);
    return {
      title: `${post.title} | Blog`,
      description: post.title,
    };
  } catch (error) {
    return {
      title: 'Post Not Found | Blog',
    };
  }
}

export default async function BlogDetailPage({ params }: PageProps) {
  let post;
  try {
    post = await fetchPostDetail(params.slug);
  } catch {
    notFound();
  }

  return (
    <div className="bg-white flex-1 pb-12">
      <article className="container mx-auto px-4 max-w-3xl pt-6">
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-4">
          <Link href="/" className="hover:text-orange-600 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-orange-600 transition-colors">Blog</Link>
          <span>/</span>
          {post.category && (
            <>
              <Link href={`/blog?category=${post.category.slug}`} className="hover:text-orange-600 transition-colors">
                {post.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-slate-400 truncate max-w-[200px]">{post.title}</span>
        </div>

        {/* Post Header */}
        <header className="mb-6">
          <div className="flex items-center space-x-2 text-xs text-slate-500 mb-3">
            {post.category && (
              <span className="bg-slate-100 px-2.5 py-0.5 text-slate-700 rounded-full font-medium">
                {post.category.name}
              </span>
            )}
            {post.category && <span>•</span>}
            <span>{post.publishedAt ? format(new Date(post.publishedAt), 'MMMM dd, yyyy') : 'Draft'}</span>
            <span>•</span>
            <span>By <span className="font-medium text-slate-800">{post.author?.fullName || 'Anonymous'}</span></span>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-tight mb-5">
            {post.title}
          </h1>

          <div className="relative aspect-[21/9] max-h-[360px] w-full rounded-xl overflow-hidden bg-slate-100 shadow-sm">
            {post.thumbnail ? (
              <Image
                src={getImageUrl(post.thumbnail)}
                alt={post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 1024px"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                No image
              </div>
            )}
          </div>
        </header>

        {/* Post Content */}
        <div className="prose prose-sm md:prose-base prose-slate prose-a:text-orange-600 hover:prose-a:text-orange-700 max-w-none mx-auto">
          <RichTextDisplay content={post.content} />
        </div>

        {/* Post Footer (Tags) */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-8 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-900 mb-2.5 uppercase tracking-wider">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                  className="px-2.5 py-1 bg-slate-50 text-slate-600 text-xs rounded-md border border-slate-200 hover:border-primary hover:text-primary transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
