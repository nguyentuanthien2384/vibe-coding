import { Controller, Get, HttpCode, HttpStatus, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/auth-response.interface';
import { DashboardService } from './dashboard.service';
import { DashboardOverviewResponse } from './interfaces/dashboard-overview.interface';
import { AdminGlobalSearchResponse } from './interfaces/global-search.interface';
import { GlobalSearchQueryDto } from './dto/global-search.dto';

@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.OK)
  getOverview(): Promise<DashboardOverviewResponse> {
    return this.dashboardService.getOverview();
  }

  @Get('search/global')
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.OK)
  globalSearch(
    @Query() query: GlobalSearchQueryDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AdminGlobalSearchResponse> {
    return this.dashboardService.globalSearch(query.q, query.limit, user);
  }
}

