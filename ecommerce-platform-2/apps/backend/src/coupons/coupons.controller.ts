import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { IsString, IsNumber, Min } from 'class-validator';
import { RateLimit, RateLimitGuard } from '../auth/guards/rate-limit.guard';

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
  @UseGuards(RateLimitGuard)
  @RateLimit(20, 60)
  async validate(@Body() body: ValidateCouponDto) {
    return this.couponsService.validate(body.code, body.orderAmount);
  }
}
