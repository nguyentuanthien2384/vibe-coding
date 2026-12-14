import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto, UpdateOverridesDto } from './dto/staff.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';
import { PERMISSIONS } from '../constants/permissions.constant';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@Controller('staff')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions(PERMISSIONS.VIEW_STAFF, PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  findAll(
    @Query('roleGroup') roleGroup?: string,
    @Query('role') role?: UserRole,
  ) {
    return this.staffService.findAll(roleGroup, role);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.staffService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  create(
    @Body() createStaffDto: CreateStaffDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.staffService.create(createStaffDto, req.user);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStaffDto: UpdateStaffDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.staffService.update(id, updateStaffDto, req.user);
  }

  @Patch(':id/overrides')
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  updateOverrides(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOverridesDto: UpdateOverridesDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.staffService.updateOverrides(
      id,
      updateOverridesDto,
      req.user,
    );
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.staffService.remove(id, req.user);
  }
}
