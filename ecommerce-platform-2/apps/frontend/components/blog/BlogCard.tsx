import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { getImageUrl } from '@/lib/utils';

export interface Post {
  id: string;
  title: string;
  slug: string;
  thumbnail: string | null;
  excerpt?: string;
  publishedAt: string;
  author: {
    name: string;
  };
  category?: {
    name: string;
    slug: string;
  };
}

interface BlogCardProps {
  post: Post;
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="group flex flex-col bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-slate-100">
      <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] w-full overflow-hidden bg-slate-50">
        {post.thumbnail ? (
          <Image
            src={getImageUrl(post.thumbnail)}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            No image
          </div>
        )}
        {post.category && (
          <div className="absolute top-3 left-3">
            <span className="bg-white/90 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 rounded-full shadow-sm">
              {post.category.name}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center text-[11px] text-slate-500 mb-2 space-x-2">
          <span>{format(new Date(post.publishedAt), 'MMM dd, yyyy')}</span>
          <span>•</span>
          <span>{post.author.name}</span>
        </div>

        <Link href={`/blog/${post.slug}`} className="block group-hover:text-primary transition-colors">
          <h3 className="font-bold text-base text-slate-900 mb-1.5 line-clamp-2 leading-snug">
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p className="text-slate-600 text-xs sm:text-sm line-clamp-2 mb-3 flex-1">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto pt-2.5 border-t border-slate-50">
          <Link
            href={`/blog/${post.slug}`}
            className="text-primary font-semibold text-xs hover:text-primary-container transition-colors inline-flex items-center"
          >
            Đọc bài viết
            <svg className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
