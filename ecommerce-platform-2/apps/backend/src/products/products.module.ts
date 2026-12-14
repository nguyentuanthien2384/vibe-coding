import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { DashboardProductsController } from './dashboard-products.controller';
import { ProductsService } from './products.service';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [UploadModule],
  controllers: [ProductsController, DashboardProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
