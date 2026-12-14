import { Controller, Get, Query, Param } from '@nestjs/common';
import { PostsService } from './posts.service';
import { QueryPostsDto } from './dto/query-post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAllPublic(@Query() query: QueryPostsDto) {
    return this.postsService.findAllPublic(
      query.page ?? 1,
      query.limit ?? 10,
      query.category,
      query.tag,
      query.search,
    );
  }

  @Get(':slug')
  async findOnePublic(@Param('slug') slug: string) {
    const data = await this.postsService.findOnePublic(slug);
    return { data };
  }
}
