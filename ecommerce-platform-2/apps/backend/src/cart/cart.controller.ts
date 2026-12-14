import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto } from './cart.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('cart')
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Req() req: any) {
    const userId = req.user.sub;
    const cart = await this.cartService.getCart(userId);
    return { data: cart };
  }

  @Post('items')
  async addToCart(@Req() req: any, @Body() dto: AddToCartDto) {
    const userId = req.user.sub;
    const cart = await this.cartService.addToCart(
      userId,
      dto.productId,
      dto.quantity,
    );
    return {
      message: 'Đã thêm sản phẩm vào giỏ hàng',
      data: cart,
    };
  }

  @Patch('items/:itemId')
  async updateCartItem(
    @Req() req: any,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    const userId = req.user.sub;
    const cart = await this.cartService.updateCartItem(
      userId,
      itemId,
      dto.quantity,
    );
    return {
      message: 'Đã cập nhật số lượng',
      data: cart,
    };
  }

  @Delete('items/:itemId')
  async removeCartItem(
    @Req() req: any,
    @Param('itemId', ParseIntPipe) itemId: number,
  ) {
    const userId = req.user.sub;
    const cart = await this.cartService.removeCartItem(userId, itemId);
    return {
      message: 'Đã xóa sản phẩm khỏi giỏ hàng',
      data: cart,
    };
  }

  @Delete()
  async clearCart(@Req() req: any) {
    const userId = req.user.sub;
    const cart = await this.cartService.clearCart(userId);
    return {
      message: 'Đã làm trống giỏ hàng',
      data: cart,
    };
  }
}
