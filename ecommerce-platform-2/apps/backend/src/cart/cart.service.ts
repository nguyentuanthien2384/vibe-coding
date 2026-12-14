import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { Prisma } from '@prisma/client';

type CartWithItems = Prisma.CartGetPayload<{
  include: {
    items: {
      include: {
        product: true;
      };
    };
  };
}>;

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
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!cart) {
      return this.formatCartResponse(null);
    }

    return this.formatCartResponse(cart);
  }

  async addToCart(userId: number, productId: number, quantity: number) {
    const product = await this.prisma.product.findFirst({
      where: {
        id: productId,
        isActive: true,
        deletedAt: null,
        category: { isActive: true, deletedAt: null },
      },
    });

    if (!product) {
      throw new NotFoundException('Sản phẩm không tồn tại hoặc đã ngừng kinh doanh');
    }

    if (product.stock <= 0) {
      throw new BadRequestException('Sản phẩm đã hết hàng');
    }

    let cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
      });
    }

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

    if (!cartItem.product.isActive || cartItem.product.deletedAt !== null) {
      throw new BadRequestException('Sản phẩm này hiện đã ngừng kinh doanh');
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

  private formatCartResponse(cart: CartWithItems | null) {
    if (!cart || !cart.items) {
      return {
        id: cart?.id || null,
        items: [],
        totalItems: 0,
        totalAmount: 0,
        shippingFee: 0,
      };
    }

    const activeItems = cart.items.filter(
      (item) => item.product && item.product.isActive && item.product.deletedAt === null,
    );

    const items = activeItems.map((item) => {
      const effectivePrice =
        item.product.salePrice != null &&
        Number(item.product.salePrice) > 0 &&
        Number(item.product.salePrice) < Number(item.product.price)
          ? Number(item.product.salePrice)
          : Number(item.product.price);
      const subtotal = effectivePrice * item.quantity;
      return {
        id: item.id,
        productId: item.productId,
        name: item.product.name,
        imageUrl: item.product.imageUrl,
        price: Number(item.product.price),
        salePrice:
          item.product.salePrice != null ? Number(item.product.salePrice) : null,
        quantity: item.quantity,
        subtotal,
        stock: item.product.stock,
      };
    });

    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: cart.id,
      items,
      totalItems,
      totalAmount,
      shippingFee: 0,
    };
  }
}
