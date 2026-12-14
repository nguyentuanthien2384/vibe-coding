// lib/product-detail.ts

import { apiFetch, ApiResponse } from './api';
import { ProductDetailData } from '@/types/product-detail';
import { ProductItemData } from '@/types/product-list';
import { getProductsList } from './product-list';

export interface RawProductDetail {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: Record<string, unknown> | null;
  longDescription: Record<string, unknown> | null;
  images?: Array<{ url: string; position: number }> | null;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
  category: {
    id: number;
    name: string;
    slug?: string;
  };
}

export interface FetchProductDetailResult {
  product: ProductDetailData | null;
  isError: boolean;
  notFound?: boolean;
}

/**
 * Lấy chi tiết sản phẩm từ NestJS Backend API (GET /api/v1/products/:slug)
 */
export async function getProductBySlug(slug: string): Promise<FetchProductDetailResult> {
  try {
    const res = await apiFetch<ApiResponse<RawProductDetail>>(`/api/v1/products/${encodeURIComponent(slug)}`);
    const data = res.data;

    if (!data) {
      return { product: null, isError: false, notFound: true };
    }

    const price = data.salePrice !== null ? data.salePrice : data.price;
    const originalPrice = data.salePrice !== null ? data.price : undefined;
    const discountPercentage =
      data.salePrice !== null && data.price > 0
        ? Math.round(((data.price - data.salePrice) / data.price) * 100)
        : undefined;

    const galleryUrls = Array.isArray(data.images)
      ? [...data.images]
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map((item) => item.url)
          .filter((url): url is string => Boolean(url))
      : [];
    const images = Array.from(new Set([data.imageUrl, ...galleryUrls].filter(Boolean)));

    const product: ProductDetailData = {
      id: String(data.id),
      name: data.name,
      slug: data.slug,
      description: data.description,
      shortDescription: data.shortDescription || null,
      longDescription: data.longDescription || null,
      price,
      originalPrice,
      discountPercentage,
      stock: data.stock,
      imageUrl: data.imageUrl,
      images: images.length > 0 ? images : [data.imageUrl],
      isNew: data.isFeatured,
      category: {
        id: data.category.id,
        name: data.category.name,
        slug: data.category.slug,
      },
      rating: 4.9,
      reviewCount: 156,
      soldCount: 2400,
    };

    return { product, isError: false };
  } catch (error) {
    console.error(`Failed to fetch product detail for slug ${slug}:`, error);
    return { product: null, isError: true };
  }
}

/**
 * Lấy danh sách sản phẩm liên quan cùng category
 */
export async function getRelatedProducts(
  categoryId: number,
  currentProductId: string,
  slug?: string,
): Promise<ProductItemData[]> {
  try {
    if (slug) {
      const relatedRes = await apiFetch<
        ApiResponse<
          Array<{
            id: number;
            name: string;
            slug: string;
            price: number;
            salePrice: number | null;
            stock: number;
            imageUrl: string;
            isFeatured: boolean;
            category: { id: number; name: string; slug?: string };
          }>
        >
      >(`/api/v1/products/${encodeURIComponent(slug)}/related?limit=4`);
      if (Array.isArray(relatedRes.data)) {
        return relatedRes.data
          .filter((p) => String(p.id) !== currentProductId)
          .slice(0, 4)
          .map((p) => {
            const effectivePrice = p.salePrice !== null ? p.salePrice : p.price;
            const discountPercentage =
              p.salePrice !== null && p.price > 0
                ? Math.round(((p.price - p.salePrice) / p.price) * 100)
                : undefined;
            return {
              id: String(p.id),
              name: p.name,
              slug: p.slug,
              price: effectivePrice,
              originalPrice: p.salePrice !== null ? p.price : undefined,
              discountPercentage,
              stock: p.stock,
              imageUrl: p.imageUrl,
              isNew: p.isFeatured,
              categoryName: p.category.name,
              categorySlug: p.category.slug || '',
            };
          });
      }
    }

    const res = await getProductsList({ page: 1, limit: 8 });
    return res.products.filter((p) => p.id !== currentProductId).slice(0, 4);
  } catch (error) {
    console.error('Failed to fetch related products:', error);
    return [];
  }
}
