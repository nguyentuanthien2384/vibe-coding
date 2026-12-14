import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

function normalizeContent(
  content: Prisma.InputJsonValue | string,
): Prisma.InputJsonValue {
  if (typeof content === 'string') {
    const trimmed = content.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed) as Prisma.InputJsonValue;
      } catch {
        return content;
      }
    }
  }
  return content;
}

function collectTextFromTiptap(node: unknown, parts: string[]) {
  if (!node || typeof node !== 'object') return;
  const obj = node as { text?: unknown; content?: unknown[] };
  if (typeof obj.text === 'string') {
    parts.push(obj.text);
  }
  if (Array.isArray(obj.content)) {
    for (const child of obj.content) {
      collectTextFromTiptap(child, parts);
    }
  }
}

function extractExcerpt(content: unknown, maxLen = 180): string {
  if (!content) return '';
  let parsed = content;
  if (typeof parsed === 'string') {
    const trimmed = parsed.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        return trimmed.slice(0, maxLen);
      }
    } else {
      return trimmed.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
    }
  }
  const parts: string[] = [];
  collectTextFromTiptap(parsed, parts);
  const text = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + '...';
}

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

    const { tagIds, content, ...postData } = createPostDto;

    const post = await this.prisma.post.create({
      data: {
        ...postData,
        content: normalizeContent(content),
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
        author: { select: { id: true, fullName: true, email: true } },
      },
    });

    await this.clearPostCache(post.slug);
    return post;
  }

  async findAllPublic(
    page = 1,
    limit = 10,
    category?: string,
    tag?: string,
    search?: string,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const cacheKey = `blog:list:page=${safePage}&limit=${safeLimit}&cat=${category || ''}&tag=${tag || ''}&search=${search || ''}`;
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const skip = (safePage - 1) * safeLimit;
    const where: Prisma.PostWhereInput = {
      isPublished: true,
      deletedAt: null,
    };

    if (category) {
      where.category = { slug: category, deletedAt: null };
    }

    if (tag) {
      where.tags = {
        some: {
          tag: { slug: tag },
        },
      };
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q } },
        { slug: { contains: q } },
      ];
    }

    const [totalItems, posts] = await Promise.all([
      this.prisma.post.count({ where }),
      this.prisma.post.findMany({
        where,
        skip,
        take: safeLimit,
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
      excerpt: extractExcerpt(post.content),
      publishedAt: post.publishedAt,
      category: post.category
        ? { name: post.category.name, slug: post.category.slug }
        : null,
      tags: post.tags.map((pt) => ({ name: pt.tag.name, slug: pt.tag.slug })),
      author: post.author,
    }));

    const result = {
      data: mappedPosts,
      meta: {
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(totalItems / safeLimit),
        totalItems,
      },
    };

    await this.redis.set(cacheKey, JSON.stringify(result), 3600);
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
      category: post.category
        ? { name: post.category.name, slug: post.category.slug }
        : null,
      tags: post.tags.map((pt) => ({ name: pt.tag.name, slug: pt.tag.slug })),
      author: post.author,
    };

    await this.redis.set(cacheKey, JSON.stringify(result), 3600);
    return result;
  }

  async findAllAdmin(
    page = 1,
    limit = 10,
    search?: string,
    categoryId?: number,
    tagId?: number,
    isPublished?: boolean,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const where: Prisma.PostWhereInput = { deletedAt: null };

    if (search) {
      where.title = { contains: search };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (tagId) {
      where.tags = {
        some: {
          tagId,
        },
      };
    }

    if (isPublished !== undefined) {
      where.isPublished = isPublished;
    }

    const [totalItems, posts] = await Promise.all([
      this.prisma.post.count({ where }),
      this.prisma.post.findMany({
        where,
        skip,
        take: safeLimit,
        include: {
          category: true,
          tags: { include: { tag: true } },
          author: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: posts,
      meta: {
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(totalItems / safeLimit),
        totalItems,
      },
    };
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        tags: { include: { tag: true } },
        author: { select: { id: true, fullName: true, email: true } },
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

    const { tagIds, content, ...postData } = updatePostDto;

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        ...(content !== undefined && { content: normalizeContent(content) }),
        publishedAt:
          updatePostDto.isPublished === true && !post.publishedAt
            ? new Date()
            : post.publishedAt,
        tags: tagIds
          ? {
              deleteMany: {},
              create: tagIds.map((tagId) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        tags: { include: { tag: true } },
        author: { select: { id: true, fullName: true, email: true } },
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
      data: {
        deletedAt: new Date(),
        isPublished: false,
        slug: `${post.slug}-deleted-${Date.now()}`,
      },
    });

    await this.clearPostCache(post.slug);
    return { message: 'Post deleted successfully' };
  }

  private async clearPostCache(slug: string) {
    const detailKey = `blog:detail:${slug}`;
    await Promise.allSettled([
      this.redis.del(detailKey),
      this.redis.deleteByPattern('blog:list:*'),
    ]);
  }
}
