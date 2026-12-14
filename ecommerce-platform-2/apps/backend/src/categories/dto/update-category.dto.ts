import { IsString, IsOptional, IsInt, IsBoolean } from 'class-validator';

export class UpdateCategoryDto {
  @IsOptional()
  @IsString({ message: 'Tên chuyên mục phải là chuỗi ký tự' })
  name?: string;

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
