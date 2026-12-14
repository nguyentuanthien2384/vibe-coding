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
  NotFoundException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';
import {
  GetDashboardProductsDto,
  CreateProductDto,
  UpdateProductDto,
} from './dto/dashboard-products.dto';

@Controller('dashboard/products')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions('VIEW_PRODUCTS')
export class DashboardProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getDashboardProducts(@Query() query: GetDashboardProductsDto) {
    return this.productsService.getDashboardProducts(query);
  }

  @Get(':id')
  async getAdminProductDetail(@Param('id', ParseIntPipe) id: number) {
    const data = await this.productsService.getAdminProductDetail(id);
    if (!data) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }
    return { data };
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('MANAGE_PRODUCTS')
  async createProduct(@Body() data: CreateProductDto) {
    const result = await this.productsService.createProduct(data);
    return { data: result };
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('MANAGE_PRODUCTS')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateProductDto,
  ) {
    const result = await this.productsService.updateProduct(id, data);
    if (!result) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }
    return { data: result };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Permissions('MANAGE_PRODUCTS')
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    const result = await this.productsService.deleteProduct(id);
    if (!result) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }
    return { message: 'Xóa sản phẩm thành công' };
  }
}
