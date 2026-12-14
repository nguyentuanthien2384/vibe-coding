import { IsNumber, Min, Max } from 'class-validator';

export class UpdatePointsConfigDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  earnRate: number;

  @IsNumber()
  @Min(1)
  exchangeRate: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  maxUsagePercentage: number;
}
