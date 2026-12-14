import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import {
  CustomerQueryDto,
  CreateCustomerDto,
  UpdateCustomerStatusDto,
  UpdateCustomerDto,
  AddAddressDto,
} from './dto/customer.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';
import { PERMISSIONS } from '../constants/permissions.constant';

@Controller('customers')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions(PERMISSIONS.VIEW_CUSTOMERS, PERMISSIONS.MANAGE_CUSTOMERS)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  findAll(@Query() query: CustomerQueryDto) {
    return this.customersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.MANAGE_CUSTOMERS)
  update(@Param('id') id: string, @Body() updateDto: UpdateCustomerDto) {
    if (!/^\d+$/.test(id)) {
      throw new BadRequestException(
        'Không thể chỉnh sửa thông tin khách vãng lai',
      );
    }
    return this.customersService.update(Number(id), updateDto);
  }

  @Patch(':id/status')
  @Permissions(PERMISSIONS.MANAGE_CUSTOMERS)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateCustomerStatusDto,
  ) {
    return this.customersService.updateStatus(id, updateDto.isActive);
  }

  @Post(':id/addresses')
  @Permissions(PERMISSIONS.MANAGE_CUSTOMERS)
  addAddress(
    @Param('id', ParseIntPipe) id: number,
    @Body() addressDto: AddAddressDto,
  ) {
    return this.customersService.addAddress(id, addressDto);
  }

  @Post()
  @Permissions(PERMISSIONS.MANAGE_CUSTOMERS)
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }
}
