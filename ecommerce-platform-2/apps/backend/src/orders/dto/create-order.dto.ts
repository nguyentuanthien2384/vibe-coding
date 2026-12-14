import {
  IsString,
  IsEmail,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsInt,
  Min,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

class CustomerInfoDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;
}

class OrderItemDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ValidateNested()
  @Type(() => CustomerInfoDto)
  customerInfo: CustomerInfoDto;

  @IsArray()
  @ArrayMinSize(1, { message: 'Giỏ hàng không được trống' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsInt()
  shippingMethodId: number;

  @IsString()
  @IsOptional()
  couponCode?: string;

  @IsEnum(['COD', 'QR_CODE'])
  paymentMethod: 'COD' | 'QR_CODE';

  @IsOptional()
  usePoints?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  pointsToUse?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
