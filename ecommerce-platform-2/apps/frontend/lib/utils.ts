import type { Category } from './types';

export function formatPrice(price: number | string): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(price) || 0);
}

export function calculateDiscount(
  price: number | string,
  salePrice: number | string | null | undefined,
): string | null {
  const base = Number(price);
  const sale = salePrice != null ? Number(salePrice) : null;
  if (!base || base <= 0 || sale === null || sale <= 0 || sale >= base) {
    return null;
  }
  const discount = Math.round(((base - sale) / base) * 100);
  return discount > 0 ? `-${discount}%` : null;
}

export function getImageUrl(path: string | null | undefined): string {
  if (!path) return 'https://placehold.co/600x600?text=No+Image';

  if (path.startsWith('http') || path.startsWith('data:')) return path;

  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL?.split('/api/v1')[0] ||
    'http://localhost:3000';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  return `${baseUrl}${cleanPath}`;
}

export function findCategoryBySlug(
  categories: Category[],
  slug: string,
): Category | undefined {
  for (const cat of categories) {
    if (cat.slug === slug) return cat;
    if (cat.children && cat.children.length > 0) {
      const found = findCategoryBySlug(cat.children, slug);
      if (found) return found;
    }
  }
  return undefined;
}

export function findCategoryById(
  categories: Category[],
  id: number,
): Category | undefined {
  for (const cat of categories) {
    if (cat.id === id) return cat;
    if (cat.children && cat.children.length > 0) {
      const found = findCategoryById(cat.children, id);
      if (found) return found;
    }
  }
  return undefined;
}
