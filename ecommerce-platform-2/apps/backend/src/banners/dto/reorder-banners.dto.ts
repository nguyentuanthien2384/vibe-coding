import { IsArray, IsInt, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class BannerOrderDto {
  @IsInt()
  id: number;

  @IsInt()
  sortOrder: number;
}

export class ReorderBannersDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BannerOrderDto)
  orders: BannerOrderDto[];
}
