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
    const limit = limitStr ? parseInt(limitStr, 10) : 8;
    const data = await this.productsService.getFeaturedProducts(
      isNaN(limit) ? 8 : limit,
    );
    return { data };
  }

  @Get('search-suggest')
  async searchSuggest(
    @Query('q') q: string,
    @Query('limit') limitStr?: string,
  ) {
    const limit = limitStr ? parseInt(limitStr, 10) : 5;
    const data = await this.productsService.searchSuggest(
      q,
      isNaN(limit) ? 5 : limit,
    );
    return { data };
  }

  @Get(':identifier')
  async getProductDetail(@Param('identifier') identifier: string) {
    const data = await this.productsService.getProductDetail(identifier);
    return { data };
  }
}
