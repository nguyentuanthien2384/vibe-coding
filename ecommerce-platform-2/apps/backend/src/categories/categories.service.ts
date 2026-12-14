import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEYS } from '../constants/cache.constant';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { generateSlug } from '../utils/slug.util';

import { UploadService } from '../upload/upload.service';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly uploadService: UploadService,
  ) {}

  /**
   * Lấy danh sách chuyên mục cho dashboard (có phân trang & lọc)
   */
  async findAll(query: QueryCategoryDto) {
    const { page = 1, limit = 10, search, parentId, isActive } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.name = { contains: search };
    }

    if (parentId !== undefined) {
      where.parentId = parentId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const [data, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        skip,
        take: limit,
        include: {
          parent: { select: { name: true } },
          _count: {
            select: {
              children: true,
              products: { where: { isActive: true, deletedAt: null } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.category.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Lấy toàn bộ cây chuyên mục (Cho Dropdown/Menu) - Có Caching
   */
  async getCategoryTree() {
    const cacheConfig = CACHE_KEYS.CATEGORIES.actions.getAllNested;
    const cacheKey = cacheConfig.key();

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const categories = await this.prisma.category.findMany({
      where: { parentId: null, isActive: true, deletedAt: null },
      include: {
        _count: {
          select: {
            products: { where: { isActive: true, deletedAt: null } },
          },
        },
        children: {
          where: { isActive: true, deletedAt: null },
          include: {
            _count: {
              select: {
                products: { where: { isActive: true, deletedAt: null } },
              },
            },
            children: {
              where: { isActive: true, deletedAt: null },
              include: {
                _count: {
                  select: {
                    products: { where: { isActive: true, deletedAt: null } },
                  },
                },
              },
            },
          },
        },
      },
    });

    await this.redis.set(cacheKey, JSON.stringify(categories), cacheConfig.ttl);
    return categories;
  }

  /**
   * Lấy chi tiết 1 chuyên mục
   */
  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id, deletedAt: null },
      include: {
        parent: true,
        children: true,
      },
    });

    if (!category) {
      throw new NotFoundException(`Không tìm thấy chuyên mục với ID ${id}`);
    }

    return category;
  }

  /**
   * Tạo chuyên mục mới
   */
  async create(createCategoryDto: CreateCategoryDto) {
    const { name, parentId } = createCategoryDto;

    // Check if parent exists
    if (parentId) {
      const parent = await this.prisma.category.findUnique({
        where: { id: parentId },
      });
      if (!parent)
        throw new BadRequestException('Chuyên mục cha không tồn tại');
    }

    const slug = generateSlug(name);

    // Check slug unique
    const existing = await this.prisma.category.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const category = await this.prisma.category.create({
      data: {
        ...createCategoryDto,
        slug: finalSlug,
      },
    });

    await this.clearCategoryCache();
    return category;
  }

  /**
   * Cập nhật chuyên mục
   */
  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    if (updateCategoryDto.parentId) {
      const parent = await this.prisma.category.findUnique({
        where: { id: updateCategoryDto.parentId },
      });
      if (!parent)
        throw new BadRequestException('Chuyên mục cha không tồn tại');
      if (updateCategoryDto.parentId === id)
        throw new BadRequestException(
          'Không thể chọn chính nó làm chuyên mục cha',
        );
    }

    const data: any = { ...updateCategoryDto };
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const slug = generateSlug(updateCategoryDto.name);
      const existing = await this.prisma.category.findFirst({
        where: { slug, id: { not: id } },
      });
      data.slug = existing ? `${slug}-${Date.now()}` : slug;
    }

    const updated = await this.prisma.category.update({
      where: { id },
      data,
    });

    // Xóa ảnh cũ nếu có thay đổi
    if (
      updateCategoryDto.iconUrl &&
      category.iconUrl &&
      updateCategoryDto.iconUrl !== category.iconUrl
    ) {
      await this.uploadService.deleteFile(category.iconUrl);
    }

    await this.clearCategoryCache();
    return updated;
  }

  /**
   * Xóa chuyên mục (Soft Delete)
   */
  async remove(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true, children: true } },
      },
    });

    if (!category)
      throw new NotFoundException(`Không tìm thấy chuyên mục với ID ${id}`);

    if (category._count.products > 0) {
      throw new BadRequestException(
        'Không thể xóa chuyên mục đang chứa sản phẩm',
      );
    }

    if (category._count.children > 0) {
      throw new BadRequestException(
        'Không thể xóa chuyên mục đang chứa chuyên mục con',
      );
    }

    await this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    // Xóa ảnh liên quan
    if (category.iconUrl) {
      await this.uploadService.deleteFile(category.iconUrl);
    }

    await this.clearCategoryCache();
    return { message: 'Xóa chuyên mục thành công' };
  }

  /**
   * Xóa cache liên quan đến chuyên mục
   */
  private async clearCategoryCache() {
    const keys = [
      CACHE_KEYS.CATEGORIES.actions.getAllNested.key(),
      CACHE_KEYS.CATEGORIES.actions.getHomeRoot.key(),
    ];
    await Promise.all(keys.map((key) => this.redis.del(key)));
  }

  /**
   * Lấy chuyên mục cho trang chủ (Cũ - giữ lại để không break)
   */
  async getHomeCategories() {
    const cacheConfig = CACHE_KEYS.CATEGORIES.actions.getHomeRoot;
    const cacheKey = cacheConfig.key();
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const categories = await this.prisma.category.findMany({
      where: { parentId: null, isActive: true, deletedAt: null },
      select: { id: true, name: true, slug: true, iconUrl: true },
    });

    await this.redis.set(cacheKey, JSON.stringify(categories), cacheConfig.ttl);
    return categories;
  }
}
