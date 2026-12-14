import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { PointsService } from './points.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('points')
@UseGuards(AuthGuard)
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('me')
  async getMyPoints(@Req() req: any) {
    const userId = req.user.sub;
    const data = await this.pointsService.getUserPointsInfo(userId);
    return { status: 'success', data };
  }
}
