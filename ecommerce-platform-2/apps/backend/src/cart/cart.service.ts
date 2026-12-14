import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class CartService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  private getCartCacheKey(userId: number): string {
    return `cart:${userId}`;
  }

  async getCart(userId: number) {
    const cacheKey = this.getCartCacheKey(userId);
    const cachedCart = await this.redis.get(cacheKey);

    if (cachedCart) {
      return JSON.parse(cachedCart);
    }

    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart) {
      return this.formatCartResponse(null);
    }

    const formattedCart = this.formatCartResponse(cart);
    await this.redis.set(cacheKey, JSON.stringify(formattedCart), 86400); // 24h

    return formattedCart;
  }

  async addToCart(userId: number, productId: number, quantity: number) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      throw new NotFoundException('Sản phẩm không tồn tại');
    }

    if (product.stock === 0) {
      throw new BadRequestException('Sản phẩm đã hết hàng');
    }

    // Find or create cart
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
      });
    }

    // Check if item already exists
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > product.stock) {
      throw new BadRequestException(
        `Số lượng vượt quá tồn kho (Hiện có: ${product.stock})`,
      );
    }

    if (existingItem) {
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      });
    }

    await this.redis.del(this.getCartCacheKey(userId));
    return this.getCart(userId);
  }

  async updateCartItem(userId: number, itemId: number, quantity: number) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Mục giỏ hàng không tồn tại');
    }

    if (quantity > cartItem.product.stock) {
      throw new BadRequestException(
        `Số lượng vượt quá tồn kho (Hiện có: ${cartItem.product.stock})`,
      );
    }

    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    await this.redis.del(this.getCartCacheKey(userId));
    return this.getCart(userId);
  }

  async removeCartItem(userId: number, itemId: number) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Mục giỏ hàng không tồn tại');
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    await this.redis.del(this.getCartCacheKey(userId));
    return this.getCart(userId);
  }

  async clearCart(userId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (cart) {
      await this.prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
      await this.redis.del(this.getCartCacheKey(userId));
    }

    return this.formatCartResponse(null);
  }

  private formatCartResponse(cart: any) {
    if (!cart || !cart.items) {
      return {
        id: cart?.id || null,
        items: [],
        totalItems: 0,
        totalAmount: 0,
        shippingFee: 0,
      };
    }

    const items = cart.items.map((item: any) => {
      const price = Number(item.product.salePrice || item.product.price);
      const subtotal = price * item.quantity;
      return {
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        imageUrl: item.product.imageUrl,
        price: Number(item.product.price),
        salePrice: item.product.salePrice
          ? Number(item.product.salePrice)
          : null,
        quantity: item.quantity,
        subtotal,
        stock: item.product.stock,
      };
    });

    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + item.subtotal,
      0,
    );
    const totalItems = items.reduce(
      (sum: number, item: any) => sum + item.quantity,
      0,
    );

    return {
      id: cart.id,
      items,
      totalItems,
      totalAmount,
      shippingFee: 0, // Free shipping per requirement
    };
  }
}
