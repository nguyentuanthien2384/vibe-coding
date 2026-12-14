import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(createTagDto: CreateTagDto) {
    const existing = await this.prisma.tag.findUnique({
      where: { slug: createTagDto.slug },
    });
    if (existing) {
      throw new ConflictException('Tag with this slug already exists');
    }
    return this.prisma.tag.create({
      data: createTagDto,
    });
  }

  async findAll() {
    return this.prisma.tag.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
    });
    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }
    return tag;
  }

  async update(id: number, updateTagDto: UpdateTagDto) {
    await this.findOne(id);
    if (updateTagDto.slug) {
      const existing = await this.prisma.tag.findFirst({
        where: { slug: updateTagDto.slug, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Tag with this slug already exists');
      }
    }
    const updated = await this.prisma.tag.update({
      where: { id },
      data: updateTagDto,
    });
    await this.redis.deleteByPattern('blog:*');
    return updated;
  }

  async remove(id: number) {
    await this.findOne(id);
    const deleted = await this.prisma.tag.delete({
      where: { id },
    });
    await this.redis.deleteByPattern('blog:*');
    return deleted;
  }
}
