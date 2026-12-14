import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';
import { PERMISSIONS } from '../constants/permissions.constant';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

@Controller('roles')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS, PERMISSIONS.VIEW_STAFF)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  create(
    @Body() createRoleDto: CreateRoleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.rolesService.create(createRoleDto, req.user);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.rolesService.update(id, updateRoleDto, req.user);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.MANAGE_STAFF_PERMISSIONS)
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
