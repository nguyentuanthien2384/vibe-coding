import { IsInt, IsNotEmpty, IsString, NotEquals } from 'class-validator';
import { Type } from 'class-transformer';

export class AdjustPointsDto {
  @Type(() => Number)
  @IsInt()
  userId: number;

  @Type(() => Number)
  @IsInt()
  @NotEquals(0, { message: 'Số điểm điều chỉnh phải khác 0' })
  points: number;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do điều chỉnh điểm' })
  description: string;
}

