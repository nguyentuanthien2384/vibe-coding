'use client';

import { useState, useEffect } from 'react';
import { BlogCard } from './BlogCard';
import { CategoryFilter, Category } from './CategoryFilter';
import { fetchPosts, fetchCategories } from '@/lib/api';

export function BlogGrid() {
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const cats = await fetchCategories();
        // Map if necessary, our CategoryFilter expects Category { id, name, slug }
        const mappedCats = cats.map((c: any) => ({
          id: String(c.id),
          name: c.name,
          slug: c.slug,
        }));
        setCategories(mappedCats);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    async function loadPosts() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchPosts({
          category: activeCategory || undefined,
        });
        setPosts(res.data || []);
      } catch (err: any) {
        console.error('Failed to fetch posts:', err);
        setError(err.message || 'Failed to load blog posts. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
    loadPosts();
  }, [activeCategory]);

  if (isLoading) {
    return (
      <div className="w-full">
        <CategoryFilter 
          categories={categories} 
          activeCategory={activeCategory} 
          onSelectCategory={setActiveCategory} 
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-slate-100 rounded-xl h-80 w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full">
        <CategoryFilter 
          categories={categories} 
          activeCategory={activeCategory} 
          onSelectCategory={setActiveCategory} 
        />
        <div className="py-20 text-center bg-red-50 rounded-2xl border border-red-100">
          <h3 className="text-xl font-medium text-red-700 mb-2">Error Loading Posts</h3>
          <p className="text-red-500">{error}</p>
          <button 
            onClick={() => setActiveCategory(activeCategory)}
            className="mt-6 px-6 py-2 bg-red-600 text-white rounded-full font-medium hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <CategoryFilter 
        categories={categories} 
        activeCategory={activeCategory} 
        onSelectCategory={setActiveCategory} 
      />
      
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {posts.map((post) => (
            <BlogCard key={post.id} post={{
              id: String(post.id),
              title: post.title,
              slug: post.slug,
              thumbnail: post.thumbnail,
              publishedAt: post.publishedAt || new Date().toISOString(),
              author: {
                name: post.author?.fullName || 'Anonymous',
              },
              category: post.category,
            }} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-slate-50 rounded-2xl border border-slate-100">
          <h3 className="text-xl font-medium text-slate-700 mb-2">No posts found</h3>
          <p className="text-slate-500">There are currently no articles in this category.</p>
          <button 
            onClick={() => setActiveCategory(null)}
            className="mt-6 px-6 py-2 bg-orange-600 text-white rounded-full font-medium hover:bg-orange-700 transition-colors"
          >
            Clear Filter
          </button>
        </div>
      )}
    </div>
  );
}
