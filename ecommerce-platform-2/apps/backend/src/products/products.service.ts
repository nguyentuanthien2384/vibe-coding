import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEYS } from '../constants/cache.constant';
import { GetProductsDto, SortBy, SortOrder } from './dto/get-products.dto';
import {
  CreateProductDto,
  GetDashboardProductsDto,
  UpdateProductDto,
} from './dto/dashboard-products.dto';
import { generateSlug } from '../utils/slug.util';

const ACTIVE_CATEGORY_WHERE: Prisma.CategoryWhereInput = {
  isActive: true,
  deletedAt: null,
  OR: [
    { parentId: null },
    {
      parent: {
        isActive: true,
        deletedAt: null,
        OR: [
          { parentId: null },
          { parent: { isActive: true, deletedAt: null } },
        ],
      },
    },
  ],
};

function getEffectivePrice(price: Prisma.Decimal | number, salePrice: Prisma.Decimal | number | null): number {
  const base = Number(price);
  if (salePrice != null && Number(salePrice) > 0 && Number(salePrice) < base) {
    return Number(salePrice);
  }
  return base;
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private isAncestorChainActive(cat: {
    isActive: boolean;
    deletedAt: Date | null;
    parent?: {
      isActive: boolean;
      deletedAt: Date | null;
      parent?: { isActive: boolean; deletedAt: Date | null } | null;
    } | null;
  } | null): boolean {
    if (!cat || !cat.isActive || cat.deletedAt !== null) return false;
    if (cat.parent) {
      if (!cat.parent.isActive || cat.parent.deletedAt !== null) return false;
      if (cat.parent.parent) {
        if (!cat.parent.parent.isActive || cat.parent.parent.deletedAt !== null) {
          return false;
        }
      }
    }
    return true;
  }

  async getProducts(query: GetProductsDto) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 12));
    const sortBy = query.sortBy || SortBy.createdAt;
    const sortOrder = query.sortOrder || SortOrder.desc;

    const isDefaultQuery =
      page === 1 &&
      limit === 12 &&
      sortBy === SortBy.createdAt &&
      sortOrder === SortOrder.desc &&
      query.categoryId === undefined &&
      !query.categorySlug &&
      query.minPrice === undefined &&
      query.maxPrice === undefined &&
      !query.search;

    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.getDefaultList;
    const cacheKey = cacheConfig.key();

    if (isDefaultQuery) {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    }

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      deletedAt: null,
      category: ACTIVE_CATEGORY_WHERE,
    };

    if (query.categoryId || query.categorySlug) {
      const catWhere: Prisma.CategoryWhereInput = query.categoryId
        ? { id: query.categoryId, isActive: true, deletedAt: null }
        : { slug: query.categorySlug, isActive: true, deletedAt: null };

      const category = await this.prisma.category.findFirst({
        where: catWhere,
        include: {
          parent: {
            include: {
              parent: true,
            },
          },
          children: {
            where: { isActive: true, deletedAt: null },
            select: {
              id: true,
              children: {
                where: { isActive: true, deletedAt: null },
                select: { id: true },
              },
            },
          },
        },
      });

      const categoryIds: number[] = [];
      if (category && this.isAncestorChainActive(category)) {
        categoryIds.push(category.id);
        for (const child of category.children) {
          categoryIds.push(child.id);
          for (const grandChild of child.children) {
            categoryIds.push(grandChild.id);
          }
        }
      }

      where.categoryId = { in: categoryIds.length > 0 ? categoryIds : [-1] };
    }

    if (query.search) {
      where.name = { contains: query.search };
    }

    const baseWhere: Prisma.ProductWhereInput = { ...where };

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceCondition: Prisma.DecimalNullableFilter = {};
      const basePriceCondition: Prisma.DecimalFilter = {};
      if (query.minPrice !== undefined) {
        priceCondition.gte = query.minPrice;
        basePriceCondition.gte = query.minPrice;
      }
      if (query.maxPrice !== undefined) {
        priceCondition.lte = query.maxPrice;
        basePriceCondition.lte = query.maxPrice;
      }

      where.AND = [
        {
          OR: [
            {
              salePrice: { not: null, gt: 0, ...priceCondition },
            },
            {
              OR: [{ salePrice: null }, { salePrice: { lte: 0 } }],
              price: basePriceCondition,
            },
          ],
        },
      ];
    }

    const skip = (page - 1) * limit;
    const productSelect = {
      id: true,
      name: true,
      slug: true,
      price: true,
      salePrice: true,
      imageUrl: true,
      stock: true,
    } satisfies Prisma.ProductSelect;

    let products: Array<{
      id: number;
      name: string;
      slug: string;
      price: Prisma.Decimal;
      salePrice: Prisma.Decimal | null;
      imageUrl: string;
      stock: number;
    }> = [];
    let totalItems = 0;

    if (sortBy === SortBy.price) {
      const allMatching = await this.prisma.product.findMany({
        where,
        select: { id: true, price: true, salePrice: true },
      });
      totalItems = allMatching.length;
      allMatching.sort((a, b) => {
        const effA = getEffectivePrice(a.price, a.salePrice);
        const effB = getEffectivePrice(b.price, b.salePrice);
        return sortOrder === SortOrder.asc ? effA - effB : effB - effA;
      });
      const pageIds = allMatching.slice(skip, skip + limit).map((p) => p.id);
      if (pageIds.length > 0) {
        const unordered = await this.prisma.product.findMany({
          where: { id: { in: pageIds } },
          select: productSelect,
        });
        const byId = new Map(unordered.map((p) => [p.id, p]));
        products = pageIds
          .map((id) => byId.get(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
      }
    } else {
      const orderBy: Prisma.ProductOrderByWithRelationInput =
        sortBy === SortBy.featured
          ? { isFeatured: sortOrder }
          : { [sortBy]: sortOrder };

      const [rows, count] = await Promise.all([
        this.prisma.product.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          select: productSelect,
        }),
        this.prisma.product.count({ where }),
      ]);
      products = rows;
      totalItems = count;
    }

    const [aggNoSale, aggSale] = await Promise.all([
      this.prisma.product.aggregate({
        where: { ...baseWhere, salePrice: null },
        _min: { price: true },
        _max: { price: true },
      }),
      this.prisma.product.aggregate({
        where: { ...baseWhere, salePrice: { not: null, gt: 0 } },
        _min: { salePrice: true },
        _max: { salePrice: true },
      }),
    ]);

    const prices: number[] = [];
    if (aggNoSale._min.price !== null) {
      prices.push(Number(aggNoSale._min.price), Number(aggNoSale._max.price));
    }
    if (aggSale._min.salePrice !== null) {
      prices.push(
        Number(aggSale._min.salePrice),
        Number(aggSale._max.salePrice),
      );
    }

    const finalMin = prices.length > 0 ? Math.min(...prices) : 0;
    const finalMax = prices.length > 0 ? Math.max(...prices) : 100000000;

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
    const safeLimit = Math.min(50, Math.max(1, limit));
    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.getFeatured;
    const cacheKey = cacheConfig.key(safeLimit);
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        category: ACTIVE_CATEGORY_WHERE,
      },
      orderBy: [{ isFeatured: 'desc' }, { salesCount: 'desc' }],
      take: safeLimit,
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
        deletedAt: null,
        category: ACTIVE_CATEGORY_WHERE,
      },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    await this.redis.set(cacheKey, JSON.stringify(product), cacheConfig.ttl);
    return product;
  }

  async searchSuggest(q: string, limit: number = 5) {
    if (!q || q.trim().length === 0) return [];
    const safeLimit = Math.min(20, Math.max(1, limit));

    const cacheConfig = CACHE_KEYS.PRODUCTS.actions.searchSuggest;
    const cacheKey = cacheConfig.key(q, safeLimit);

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        category: ACTIVE_CATEGORY_WHERE,
        name: {
          contains: q.trim(),
        },
      },
      take: safeLimit,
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

  async getDashboardProducts(query: GetDashboardProductsDto) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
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
    return this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: { category: true },
    });
  }

  private validatePricing(price: number, salePrice?: number | null) {
    if (salePrice !== undefined && salePrice !== null) {
      if (salePrice <= 0) {
        throw new BadRequestException('Giá khuyến mãi phải lớn hơn 0');
      }
      if (salePrice >= price) {
        throw new BadRequestException('Giá khuyến mãi phải nhỏ hơn giá gốc');
      }
    }
  }

  private async ensureValidCategory(categoryId: number) {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, deletedAt: null },
    });
    if (!category) {
      throw new BadRequestException('Chuyên mục không tồn tại');
    }
  }

  private async resolveUniqueSlug(
    rawSlug: string,
    excludeId?: number,
  ): Promise<string> {
    const baseSlug = generateSlug(rawSlug) || `product-${Date.now()}`;
    const existing = await this.prisma.product.findFirst({
      where: {
        slug: baseSlug,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
      },
    });
    if (!existing) return baseSlug;
    return `${baseSlug}-${Date.now()}`;
  }

  async createProduct(data: CreateProductDto) {
    this.validatePricing(data.price, data.salePrice);
    await this.ensureValidCategory(data.categoryId);

    if (data.slug) {
      const normalized = generateSlug(data.slug);
      const conflict = await this.prisma.product.findUnique({
        where: { slug: normalized },
      });
      if (conflict) {
        throw new ConflictException('Slug sản phẩm đã tồn tại');
      }
    }

    const slug = data.slug
      ? generateSlug(data.slug)
      : await this.resolveUniqueSlug(data.name);

    const product = await this.prisma.product.create({
      data: {
        name: data.name,
        slug,
        price: data.price,
        salePrice: data.salePrice ?? null,
        stock: data.stock,
        imageUrl: data.imageUrl,
        galleryUrls: data.galleryUrls ?? [],
        shortDescription:
          data.shortDescription === undefined ? Prisma.JsonNull : data.shortDescription ?? Prisma.JsonNull,
        longDescription:
          data.longDescription === undefined ? Prisma.JsonNull : data.longDescription ?? Prisma.JsonNull,
        categoryId: data.categoryId,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
      },
    });

    await this.clearProductCache(product);
    return product;
  }

  async updateProduct(id: number, data: UpdateProductDto) {
    const existing = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) return null;

    const nextPrice = data.price !== undefined ? data.price : Number(existing.price);
    const nextSalePrice =
      data.salePrice !== undefined
        ? data.salePrice
        : existing.salePrice != null
          ? Number(existing.salePrice)
          : null;
    this.validatePricing(nextPrice, nextSalePrice);

    if (data.categoryId !== undefined) {
      await this.ensureValidCategory(data.categoryId);
    }

    let nextSlug: string | undefined;
    if (data.slug !== undefined && data.slug.trim() !== '') {
      const normalized = generateSlug(data.slug);
      const conflict = await this.prisma.product.findFirst({
        where: { slug: normalized, id: { not: id } },
      });
      if (conflict) {
        throw new ConflictException('Slug sản phẩm đã tồn tại');
      }
      nextSlug = normalized;
    } else if (data.name && data.name !== existing.name) {
      nextSlug = await this.resolveUniqueSlug(data.name, id);
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(nextSlug !== undefined && { slug: nextSlug }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.salePrice !== undefined && { salePrice: data.salePrice }),
        ...(data.stock !== undefined && { stock: data.stock }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.galleryUrls !== undefined && { galleryUrls: data.galleryUrls }),
        ...(data.shortDescription !== undefined && {
          shortDescription: data.shortDescription ?? Prisma.JsonNull,
        }),
        ...(data.longDescription !== undefined && {
          longDescription: data.longDescription ?? Prisma.JsonNull,
        }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
      },
    });

    await this.clearProductCache(existing, product);
    return product;
  }

  async deleteProduct(id: number) {
    const existing = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) return null;

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
        slug: `${existing.slug}-deleted-${Date.now()}`,
      },
    });

    await this.clearProductCache(existing, product);
    return product;
  }

  private async clearProductCache(
    ...products: Array<{ id: number; slug: string } | undefined>
  ) {
    const keysToDel = [
      CACHE_KEYS.PRODUCTS.actions.getDefaultList.key(),
      CACHE_KEYS.CATEGORIES.actions.getAllNested.key(),
    ];

    for (const product of products) {
      if (product) {
        keysToDel.push(
          CACHE_KEYS.PRODUCTS.actions.getDetail.key(product.id.toString()),
        );
        keysToDel.push(CACHE_KEYS.PRODUCTS.actions.getDetail.key(product.slug));
      }
    }

    await Promise.allSettled([
      this.redis.del(...keysToDel),
      this.redis.deleteByPattern('products:v1:home:featured:*'),
      this.redis.deleteByPattern('products:v1:search-suggest:*'),
    ]);
  }
}
