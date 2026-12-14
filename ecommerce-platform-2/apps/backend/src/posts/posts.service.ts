import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(createPostDto: CreatePostDto, authorId: number) {
    const existing = await this.prisma.post.findUnique({
      where: { slug: createPostDto.slug },
    });
    if (existing) {
      throw new ConflictException('Post with this slug already exists');
    }

    const { tagIds, ...postData } = createPostDto;

    const post = await this.prisma.post.create({
      data: {
        ...postData,
        authorId,
        publishedAt: createPostDto.isPublished ? new Date() : null,
        tags: tagIds
          ? {
              create: tagIds.map((tagId) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        tags: { include: { tag: true } },
        author: { select: { fullName: true, email: true } },
      },
    });

    await this.clearPostCache(post.slug);
    return post;
  }

  async findAllPublic(page = 1, limit = 10, category?: string, tag?: string, search?: string) {
    const cacheKey = `blog:list:page=${page}&limit=${limit}&cat=${category || ''}&tag=${tag || ''}&search=${search || ''}`;
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const skip = (page - 1) * limit;
    const where: any = {
      isPublished: true,
      deletedAt: null,
    };

    if (category) {
      where.category = { slug: category };
    }

    if (tag) {
      where.tags = {
        some: {
          tag: { slug: tag },
        },
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { path: '$.content[*].content[*].text', array_contains: search } }, // simplistic JSON search attempt
      ];
    }

    const [totalItems, posts] = await Promise.all([
      this.prisma.post.count({ where }),
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          tags: { include: { tag: true } },
          author: { select: { fullName: true } },
        },
        orderBy: { publishedAt: 'desc' },
      }),
    ]);

    const mappedPosts = posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      thumbnail: post.thumbnail,
      publishedAt: post.publishedAt,
      category: post.category ? { name: post.category.name, slug: post.category.slug } : null,
      tags: post.tags.map((pt) => ({ name: pt.tag.name, slug: pt.tag.slug })),
      author: post.author,
    }));

    const result = {
      data: mappedPosts,
      meta: {
        page,
        limit,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
      },
    };

    await this.redis.set(cacheKey, JSON.stringify(result), 3600); // Cache 1h
    return result;
  }

  async findOnePublic(slug: string) {
    const cacheKey = `blog:detail:${slug}`;
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const post = await this.prisma.post.findFirst({
      where: { slug, isPublished: true, deletedAt: null },
      include: {
        category: true,
        tags: { include: { tag: true } },
        author: { select: { fullName: true } },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post with slug ${slug} not found`);
    }

    const result = {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      thumbnail: post.thumbnail,
      publishedAt: post.publishedAt,
      category: post.category ? { name: post.category.name, slug: post.category.slug } : null,
      tags: post.tags.map((pt) => ({ name: pt.tag.name, slug: pt.tag.slug })),
      author: post.author,
    };

    await this.redis.set(cacheKey, JSON.stringify(result), 3600); // Cache 1h
    return result;
  }

  async findAllAdmin(page = 1, limit = 10, search?: string, categoryId?: number, tagId?: number) {
    const skip = (page - 1) * limit;
    const where: any = { deletedAt: null };

    if (search) {
      where.title = { contains: search };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (tagId) {
      where.tags = {
        some: {
          tagId: tagId,
        },
      };
    }

    const [totalItems, posts] = await Promise.all([
      this.prisma.post.count({ where }),
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          tags: { include: { tag: true } },
          author: { select: { fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: posts,
      meta: {
        page,
        limit,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
      },
    };
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id, deletedAt: null },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }
    return post;
  }

  async update(id: number, updatePostDto: UpdatePostDto) {
    const post = await this.findOne(id);

    if (updatePostDto.slug && updatePostDto.slug !== post.slug) {
      const existing = await this.prisma.post.findFirst({
        where: { slug: updatePostDto.slug, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Post with this slug already exists');
      }
    }

    const { tagIds, ...postData } = updatePostDto;

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        publishedAt: updatePostDto.isPublished === true && !post.publishedAt ? new Date() : post.publishedAt,
        tags: tagIds
          ? {
              deleteMany: {},
              create: tagIds.map((tagId) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
    });

    await this.clearPostCache(post.slug);
    if (updatePostDto.slug) await this.clearPostCache(updatePostDto.slug);

    return updatedPost;
  }

  async remove(id: number) {
    const post = await this.findOne(id);

    await this.prisma.post.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.clearPostCache(post.slug);
    return { message: 'Post deleted successfully' };
  }

  private async clearPostCache(slug: string) {
    const detailKey = `blog:detail:${slug}`;
    await this.redis.del(detailKey);

    const listKeys = await this.redis.keys('blog:list:*');
    if (listKeys.length > 0) {
      await this.redis.del(...listKeys);
    }
  }
}
