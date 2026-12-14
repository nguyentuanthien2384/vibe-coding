import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { Prisma } from '@prisma/client';

export class GetDashboardProductsDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Giá gốc không được nhỏ hơn 0' })
  price: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Giá khuyến mãi không được nhỏ hơn 0' })
  salePrice?: number | null;

  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Số lượng tồn kho không được nhỏ hơn 0' })
  stock: number;

  @IsString()
  @IsNotEmpty({ message: 'Ảnh sản phẩm không được để trống' })
  imageUrl: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  galleryUrls?: string[];

  @IsOptional()
  shortDescription?: Prisma.InputJsonValue | string | null;

  @IsOptional()
  longDescription?: Prisma.InputJsonValue | string | null;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty({ message: 'Chuyên mục không được để trống' })
  categoryId: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean = false;
}

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  name?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Giá gốc không được nhỏ hơn 0' })
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Giá khuyến mãi không được nhỏ hơn 0' })
  salePrice?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Số lượng tồn kho không được nhỏ hơn 0' })
  stock?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Ảnh sản phẩm không được để trống' })
  imageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  galleryUrls?: string[];

  @IsOptional()
  shortDescription?: Prisma.InputJsonValue | string | null;

  @IsOptional()
  longDescription?: Prisma.InputJsonValue | string | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}
