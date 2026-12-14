import { IsEnum, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client';

export class GetAdminOrdersDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['ALL', ...Object.values(OrderStatus)])
  orderStatus?: OrderStatus | 'ALL';

  @IsOptional()
  @IsIn(['ALL', ...Object.values(PaymentStatus)])
  paymentStatus?: PaymentStatus | 'ALL';

  @IsOptional()
  @IsIn(['ALL', ...Object.values(PaymentMethod)])
  paymentMethod?: PaymentMethod | 'ALL';

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsIn(['createdAt', 'totalAmount', 'orderCode'])
  sortBy?: 'createdAt' | 'totalAmount' | 'orderCode' = 'createdAt';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}
