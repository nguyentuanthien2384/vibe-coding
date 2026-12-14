import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';

export interface Post {
  id: string;
  title: string;
  slug: string;
  thumbnail: string | null;
  excerpt: string;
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
      <Link href={`/blog/${post.slug}`} className="block relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
        {post.thumbnail ? (
          <Image
            src={post.thumbnail}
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
          <div className="absolute top-4 left-4">
            <span className="bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-slate-800 rounded-full shadow-sm">
              {post.category.name}
            </span>
          </div>
        )}
      </Link>
      
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center text-xs text-slate-500 mb-3 space-x-2">
          <span>{format(new Date(post.publishedAt), 'MMM dd, yyyy')}</span>
          <span>•</span>
          <span>{post.author.name}</span>
        </div>
        
        <Link href={`/blog/${post.slug}`} className="block group-hover:text-orange-600 transition-colors">
          <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2 leading-tight">
            {post.title}
          </h3>
        </Link>
        
        <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1">
          {post.excerpt}
        </p>
        
        <div className="mt-auto pt-4 border-t border-slate-50">
          <Link 
            href={`/blog/${post.slug}`}
            className="text-orange-600 font-semibold text-sm hover:text-orange-700 transition-colors inline-flex items-center"
          >
            Read article
            <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
