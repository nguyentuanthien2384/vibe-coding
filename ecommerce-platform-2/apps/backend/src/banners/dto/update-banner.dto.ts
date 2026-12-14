import { IsString, IsOptional, IsEnum, IsBoolean, IsInt } from 'class-validator';
import { BannerPosition } from '@prisma/client';

export class UpdateBannerDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  subtitle?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  linkUrl?: string;

  @IsEnum(BannerPosition)
  @IsOptional()
  position?: BannerPosition;

  @IsInt()
  @IsOptional()
  sortOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
