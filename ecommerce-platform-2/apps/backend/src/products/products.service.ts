import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEYS } from '../constants/cache.constant';
import { GetProductsDto, SortBy, SortOrder } from './dto/get-products.dto';
import { generateSlug } from '../utils/slug.util';

import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly uploadService: UploadService,
  ) {}

  async getProducts(query: GetProductsDto) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const sortBy = query.sortBy || SortBy.createdAt;
    const sortOrder = query.sortOrder || SortOrder.desc;

    // Check if query is default (to apply CACHE)
    const isDefaultQuery =
      page === 1 &&
      limit === 12 &&
      sortBy === SortBy.createdAt &&
      sortOrder === SortOrder.desc &&
      !query.categoryId &&
      !query.categorySlug &&
      !query.minPrice &&
      !query.maxPrice &&
      !query.search;

    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.getDefaultList;
    const cacheKey = cacheConfig.key();

    if (isDefaultQuery) {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    }

    const where: any = { isActive: true, deletedAt: null };
    
    if (query.categoryId) {
      const category = await this.prisma.category.findFirst({
        where: { id: query.categoryId, isActive: true, deletedAt: null },
        include: {
          children: {
            where: { isActive: true, deletedAt: null },
            select: {
              id: true,
              children: { 
                where: { isActive: true, deletedAt: null },
                select: { id: true } 
              }
            }
          }
        }
      });

      const categoryIds = category ? [query.categoryId] : [];
      if (category?.children) {
        category.children.forEach(child => {
          categoryIds.push(child.id);
          if (child.children) {
            child.children.forEach(grandChild => {
              categoryIds.push(grandChild.id);
            });
          }
        });
      }
      
      // If categoryId was provided but category is not found/active, 
      // we should probably return 0 results instead of all results.
      where.categoryId = { in: categoryIds.length > 0 ? categoryIds : [-1] };
    }
    
    if (query.categorySlug) {
      const category = await this.prisma.category.findFirst({
        where: { slug: query.categorySlug, isActive: true, deletedAt: null },
        include: {
          children: {
            where: { isActive: true, deletedAt: null },
            select: {
              id: true,
              children: { 
                where: { isActive: true, deletedAt: null },
                select: { id: true } 
              }
            }
          }
        }
      });

      const categoryIds = category ? [category.id] : [];
      if (category?.children) {
        category.children.forEach(child => {
          categoryIds.push(child.id);
          if (child.children) {
            child.children.forEach(grandChild => {
              categoryIds.push(grandChild.id);
            });
          }
        });
      }
      
      where.categoryId = { in: categoryIds.length > 0 ? categoryIds : [-1] };
    }

    if (query.search) where.name = { contains: query.search };
    const baseWhere: any = { ...where }; // Capture base filters without price

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceCondition: any = {};
      if (query.minPrice !== undefined) priceCondition.gte = query.minPrice;
      if (query.maxPrice !== undefined) priceCondition.lte = query.maxPrice;

      where.AND = [
        {
          OR: [
            {
              salePrice: { not: null, ...priceCondition },
            },
            {
              salePrice: null,
              price: priceCondition,
            },
          ],
        },
      ];
    }

    let orderBy: any = {};
    if (sortBy === SortBy.featured) {
      orderBy = { isFeatured: sortOrder };
    } else {
      orderBy = { [sortBy]: sortOrder };
    }

    const skip = (page - 1) * limit;

    const [products, totalItems, aggregations] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          salePrice: true,
          imageUrl: true,
          stock: true,
        },
      }),
      this.prisma.product.count({ where }),
      this.prisma.product.aggregate({
        where: baseWhere,
        _min: { price: true, salePrice: true },
        _max: { price: true, salePrice: true },
      }),
    ]);

    // Calculate precise min/max effective prices
    const [aggNoSale, aggSale] = await Promise.all([
      this.prisma.product.aggregate({
        where: { ...baseWhere, salePrice: null },
        _min: { price: true },
        _max: { price: true },
      }),
      this.prisma.product.aggregate({
        where: { ...baseWhere, salePrice: { not: null } },
        _min: { salePrice: true },
        _max: { salePrice: true },
      }),
    ]);

    const prices: number[] = [];
    if (aggNoSale._min.price !== null) prices.push(Number(aggNoSale._min.price), Number(aggNoSale._max.price));
    if (aggSale._min.salePrice !== null) prices.push(Number(aggSale._min.salePrice), Number(aggSale._max.salePrice));

    let finalMin = prices.length > 0 ? Math.min(...prices) : 0;
    let finalMax = prices.length > 0 ? Math.max(...prices) : 100000000;

    const result = {
      data: products,
      meta: {
        currentPage: page,
        itemsPerPage: limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        minPrice: finalMin,
        maxPrice: finalMax,
      },
    };

    if (isDefaultQuery) {
      await this.redis.set(cacheKey, JSON.stringify(result), cacheConfig.ttl);
    }

    return result;
  }

  async getFeaturedProducts(limit: number = 8) {
    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.getFeatured;
    const cacheKey = cacheConfig.key(limit);
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const products = await this.prisma.product.findMany({
      where: { isActive: true },
      orderBy: { salesCount: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        salePrice: true,
        stock: true,
        imageUrl: true,
      },
    });

    await this.redis.set(cacheKey, JSON.stringify(products), cacheConfig.ttl);
    return products;
  }

  async getProductDetail(identifier: string) {
    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.getDetail;
    const cacheKey = cacheConfig.key(identifier);
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const isId = /^\d+$/.test(identifier);

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [
          { id: isId ? parseInt(identifier, 10) : -1 },
          { slug: identifier },
        ],
        isActive: true,
      },
      include: {
        category: true,
      },
    });

    if (product) {
      await this.redis.set(cacheKey, JSON.stringify(product), cacheConfig.ttl);
    }

    return product;
  }

  async searchSuggest(q: string, limit: number = 5) {
    if (!q || q.trim().length === 0) return [];

    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.searchSuggest;
    const cacheKey = cacheConfig.key(q);

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        name: {
          contains: q.trim(),
        },
      },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        salePrice: true,
        imageUrl: true,
        category: {
          select: {
            name: true,
          },
        },
      },
    });

    const formatted = products.map((p) => ({
      ...p,
      categoryName: p.category.name,
      category: undefined,
    }));

    await this.redis.set(cacheKey, JSON.stringify(formatted), cacheConfig.ttl);
    return formatted;
  }

  async getDashboardProducts(query: any) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { slug: { contains: query.search } },
      ];
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: { name: true },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAdminProductDetail(id: number) {
    return this.prisma.product.findUnique({
      where: { id, deletedAt: null },
      include: { category: true },
    });
  }

  async createProduct(data: any) {
    const slug = generateSlug(data.name);

    const product = await this.prisma.product.create({
      data: {
        ...data,
        slug,
      },
    });

    await this.clearProductCache();
    return product;
  }

  async updateProduct(id: number, data: any) {
    const existing = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!existing) return null;

    const updateData: any = { ...data };
    if (data.name && data.name !== existing.name) {
      updateData.slug = generateSlug(data.name);
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: updateData,
    });

    // Xóa ảnh cũ nếu có thay đổi
    if (
      data.imageUrl &&
      existing.imageUrl &&
      data.imageUrl !== existing.imageUrl
    ) {
      await this.uploadService.deleteFile(existing.imageUrl);
    }

    // Xóa các ảnh trong gallery bị gỡ bỏ
    if (
      data.galleryUrls &&
      Array.isArray(data.galleryUrls) &&
      existing.galleryUrls &&
      Array.isArray(existing.galleryUrls)
    ) {
      const oldGallery = existing.galleryUrls as string[];
      const newGallery = data.galleryUrls as string[];
      const removedFiles = oldGallery.filter(
        (url) => !newGallery.includes(url),
      );

      if (removedFiles.length > 0) {
        await this.uploadService.deleteFiles(removedFiles);
      }
    }

    await this.clearProductCache(existing);
    return product;
  }

  async deleteProduct(id: number) {
    const existing = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!existing) return null;

    const product = await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    // Xóa ảnh chính
    if (existing.imageUrl) {
      await this.uploadService.deleteFile(existing.imageUrl);
    }

    // Xóa bộ sưu tập ảnh (gallery)
    if (existing.galleryUrls && Array.isArray(existing.galleryUrls)) {
      await this.uploadService.deleteFiles(existing.galleryUrls as string[]);
    }

    await this.clearProductCache(existing);
    return product;
  }

  private async clearProductCache(product?: any) {
    const keysToDel = [CACHE_KEYS.PRODUCTS.actions.getDefaultList.key()];

    const featuredKeys = await this.redis.keys('products:v1:home:featured:*');
    keysToDel.push(...featuredKeys);

    if (product) {
      keysToDel.push(
        CACHE_KEYS.PRODUCTS.actions.getDetail.key(product.id.toString()),
      );
      keysToDel.push(CACHE_KEYS.PRODUCTS.actions.getDetail.key(product.slug));
    }

    await Promise.all(keysToDel.map((key) => this.redis.del(key)));
  }
}
