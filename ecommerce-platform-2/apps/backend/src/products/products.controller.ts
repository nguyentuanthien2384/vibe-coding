import {
  Controller,
  Get,
  Query,
  Param,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { GetProductsDto } from './dto/get-products.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getProducts(@Query() query: GetProductsDto) {
    return this.productsService.getProducts(query);
  }

  @Get('featured')
  async getFeaturedProducts(@Query('limit') limitStr?: string) {
    const parsed = limitStr ? parseInt(limitStr, 10) : 8;
    const limit = Math.min(50, Math.max(1, Number.isNaN(parsed) ? 8 : parsed));
    const data = await this.productsService.getFeaturedProducts(limit);
    return { data };
  }

  @Get('search-suggest')
  async searchSuggest(
    @Query('q') q: string,
    @Query('limit') limitStr?: string,
  ) {
    const parsed = limitStr ? parseInt(limitStr, 10) : 5;
    const limit = Math.min(20, Math.max(1, Number.isNaN(parsed) ? 5 : parsed));
    const data = await this.productsService.searchSuggest(q, limit);
    return { data };
  }

  @Get(':identifier')
  async getProductDetail(@Param('identifier') identifier: string) {
    const data = await this.productsService.getProductDetail(identifier);
    return { data };
  }
}
