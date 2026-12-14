import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { CouponsModule } from '../coupons/coupons.module';
import { ShippingMethodsModule } from '../shipping-methods/shipping-methods.module';
import { CartModule } from '../cart/cart.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PointsModule } from '../points/points.module';

import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    CouponsModule,
    ShippingMethodsModule,
    CartModule,
    NotificationsModule,
    PointsModule,
    SettingsModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
