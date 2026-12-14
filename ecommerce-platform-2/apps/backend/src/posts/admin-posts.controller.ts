import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Query,
  Param,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryAdminPostsDto } from './dto/query-post.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../constants/permissions.constant';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@Controller('admin/posts')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class AdminPostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @Permissions(PERMISSIONS.MANAGE_POSTS)
  create(
    @Body() createPostDto: CreatePostDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const authorId = req.user.sub;
    return this.postsService.create(createPostDto, authorId);
  }

  @Get()
  @Permissions(PERMISSIONS.VIEW_POSTS, PERMISSIONS.MANAGE_POSTS)
  findAll(@Query() query: QueryAdminPostsDto) {
    return this.postsService.findAllAdmin(
      query.page ?? 1,
      query.limit ?? 10,
      query.search,
      query.categoryId,
      query.tagId,
      query.isPublished,
    );
  }

  @Get(':id')
  @Permissions(PERMISSIONS.VIEW_POSTS, PERMISSIONS.MANAGE_POSTS)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.MANAGE_POSTS)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePostDto: UpdatePostDto,
  ) {
    return this.postsService.update(id, updatePostDto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.MANAGE_POSTS)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}
