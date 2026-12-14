import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { BannersService } from './banners.service';
import { BannerPosition, UserRole } from '@prisma/client';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ReorderBannersDto } from './dto/reorder-banners.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('dashboard/banners')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions('MANAGE_BANNERS')
export class BannersDashboardController {
  constructor(private readonly bannersService: BannersService) {}

  @Get()
  async findAll(@Query('position') position?: BannerPosition) {
    const data = await this.bannersService.findAll(position);
    return { data };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.bannersService.findOne(id);
    return { data };
  }

  @Post()
  async create(@Body() createBannerDto: CreateBannerDto) {
    const data = await this.bannersService.create(createBannerDto);
    return {
      message: 'Tạo banner thành công',
      data,
    };
  }

  @Patch('reorder')
  async reorder(@Body() reorderBannersDto: ReorderBannersDto) {
    await this.bannersService.reorder(reorderBannersDto.orders);
    return {
      message: 'Cập nhật thứ tự banner thành công',
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBannerDto: UpdateBannerDto,
  ) {
    const data = await this.bannersService.update(id, updateBannerDto);
    return {
      message: 'Cập nhật banner thành công',
      data,
    };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.bannersService.remove(id);
    return {
      message: 'Xóa banner thành công',
    };
  }
}
