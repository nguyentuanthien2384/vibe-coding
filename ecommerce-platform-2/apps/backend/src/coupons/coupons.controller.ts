import { Controller, Post, Body } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { IsString, IsNumber, Min } from 'class-validator';

class ValidateCouponDto {
  @IsString()
  code: string;

  @IsNumber()
  @Min(0)
  orderAmount: number;
}

@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post('validate')
  async validate(@Body() body: ValidateCouponDto) {
    return this.couponsService.validate(body.code, body.orderAmount);
  }
}
