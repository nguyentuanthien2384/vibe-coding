import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma.module';
import { RedisModule } from './redis/redis.module';
import { HomeModule } from './home/home.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { BannersModule } from './banners/banners.module';
import { AuthModule } from './auth/auth.module';
import { ShippingMethodsModule } from './shipping-methods/shipping-methods.module';
import { CouponsModule } from './coupons/coupons.module';
import { OrdersModule } from './orders/orders.module';
import { AddressesModule } from './addresses/addresses.module';
import { BullModule } from '@nestjs/bullmq';
import { NotificationsModule } from './notifications/notifications.module';
import { CustomersModule } from './customers/customers.module';
import { UploadModule } from './upload/upload.module';
import { SettingsModule } from './settings/settings.module';
import { RolesModule } from './roles/roles.module';
import { StaffModule } from './staff/staff.module';
import { PointsModule } from './points/points.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { DashboardModule } from './dashboard/dashboard.module';
import { SearchModule } from './search/search.module';
import { TagsModule } from './tags/tags.module';
import { PostsModule } from './posts/posts.module';

function getRedisConnectionConfig() {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    try {
      const parsed = new URL(redisUrl);
      return {
        host: parsed.hostname || 'localhost',
        port: Number(parsed.port) || 6379,
        ...(parsed.password && { password: decodeURIComponent(parsed.password) }),
        ...(parsed.username && { username: decodeURIComponent(parsed.username) }),
      };
    } catch {
      // Fallback to host/port envs
    }
  }
  return {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
  };
}

@Module({
  imports: [
    PrismaModule,
    RedisModule,
    HomeModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    BannersModule,
    AuthModule,
    ShippingMethodsModule,
    CouponsModule,
    OrdersModule,
    AddressesModule,
    CustomersModule,
    UploadModule,
    SettingsModule,
    RolesModule,
    StaffModule,
    PointsModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      serveRoot: '/',
    }),
    BullModule.forRoot({
      connection: getRedisConnectionConfig(),
    }),
    NotificationsModule,
    DashboardModule,
    SearchModule,
    TagsModule,
    PostsModule,
  ],
  providers: [AppService],
})
export class AppModule {}
