import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
  IsUrl,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'Tên chuyên mục phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Tên chuyên mục không được để trống' })
  name: string;

  @IsOptional()
  @IsInt({ message: 'ID chuyên mục cha phải là số nguyên' })
  parentId?: number;

  @IsOptional()
  @IsString({ message: 'Icon URL phải là chuỗi ký tự' })
  iconUrl?: string;

  @IsOptional()
  @IsBoolean({ message: 'Trạng thái hoạt động phải là kiểu boolean' })
  isActive?: boolean;
}
