import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAllPublic(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: string,
    @Query('tag') tag?: string,
    @Query('search') search?: string,
  ) {
    return this.postsService.findAllPublic(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
      category,
      tag,
      search,
    );
  }

  @Get(':slug')
  async findOnePublic(@Param('slug') slug: string) {
    const data = await this.postsService.findOnePublic(slug);
    return { data };
  }
}
