import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { PointsService } from './points.service';
import { UpdatePointsConfigDto } from './dto/update-points-config.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';

@Controller('admin/points')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions('MANAGE_POINTS')
export class AdminPointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('config')
  async getConfig() {
    const data = await this.pointsService.getConfig();
    return { status: 'success', data };
  }

  @Put('config')
  async updateConfig(@Body() dto: UpdatePointsConfigDto) {
    const data = await this.pointsService.updateConfig(dto);
    return { status: 'success', message: 'Cập nhật cấu hình điểm thành công', data };
  }
}
