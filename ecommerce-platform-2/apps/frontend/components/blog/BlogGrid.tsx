'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import debounce from 'lodash/debounce';
import { BlogCard } from './BlogCard';
import { CategoryFilter, Category } from './CategoryFilter';
import { Pagination } from '@/components/ui/Pagination';
import { fetchPosts, fetchCategories } from '@/lib/api';

export function BlogGrid() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get('category') || null;
  const activeTag = searchParams.get('tag') || null;
  const urlSearch = searchParams.get('search') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const updateParams = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === '') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    const qs = next.toString();
    router.push(qs ? `/blog?${qs}` : '/blog', { scroll: false });
  };

  const debouncedSearch = useRef(
    debounce((value: string, apply: (v: string) => void) => {
      apply(value);
    }, 400),
  ).current;

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const cats = await fetchCategories();
      return cats.map((c) => ({
        id: String(c.id),
        name: c.name,
        slug: c.slug,
      }));
    },
  });

  const {
    data: postsRes,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['blog-posts', { activeCategory, activeTag, urlSearch, page }],
    queryFn: () =>
      fetchPosts({
        page,
        limit: 9,
        category: activeCategory || undefined,
        tag: activeTag || undefined,
        search: urlSearch || undefined,
      }),
  });

  const posts = postsRes?.data || [];
  const totalPages = postsRes?.meta?.totalPages || 1;

  const handleSelectCategory = (slug: string | null) => {
    updateParams({ category: slug, page: 1 });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    debouncedSearch(value.trim(), (q) => {
      updateParams({ search: q || null, page: 1 });
    });
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        <div className="relative w-full md:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">
            search
          </span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Tìm kiếm bài viết..."
            className="w-full pl-9 pr-3.5 py-1.5 rounded-full border border-slate-200 text-sm focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {activeTag && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-slate-500">Đang lọc theo tag:</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
            #{activeTag}
            <button
              type="button"
              onClick={() => updateParams({ tag: null, page: 1 })}
              className="hover:text-red-600"
              aria-label="Xóa lọc tag"
            >
              ×
            </button>
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-slate-100 rounded-xl h-64 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="py-12 text-center bg-red-50 rounded-2xl border border-red-100">
          <h3 className="text-lg font-medium text-red-700 mb-2">
            Lỗi tải bài viết
          </h3>
          <p className="text-sm text-red-500">
            {error instanceof Error ? error.message : 'Không thể tải danh sách bài viết.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 px-5 py-2 bg-red-600 text-white rounded-full text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Thử lại
          </button>
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <BlogCard
                key={post.id}
                post={{
                  id: String(post.id),
                  title: post.title,
                  slug: post.slug,
                  thumbnail: post.thumbnail,
                  excerpt: post.excerpt || '',
                  publishedAt: post.publishedAt || new Date().toISOString(),
                  author: {
                    name: post.author?.fullName || 'Anonymous',
                  },
                  category: post.category ?? undefined,
                }}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => {
                  updateParams({ page: p });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </>
      ) : (
        <div className="py-12 text-center bg-slate-50 rounded-2xl border border-slate-100">
          <h3 className="text-lg font-medium text-slate-700 mb-2">
            Không tìm thấy bài viết
          </h3>
          <p className="text-sm text-slate-500">
            Hiện chưa có bài viết phù hợp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              router.push('/blog');
            }}
            className="mt-4 px-5 py-2 bg-primary text-white rounded-full text-sm font-medium hover:bg-primary-container transition-colors"
          >
            Xem tất cả bài viết
          </button>
        </div>
      )}
    </div>
  );
}
