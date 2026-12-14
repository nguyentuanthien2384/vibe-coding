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

@Controller('customers')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions('VIEW_CUSTOMERS', 'MANAGE_CUSTOMERS')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) { }

  @Get()
  findAll(@Query() query: CustomerQueryDto) {
    return this.customersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateCustomerDto) {
    const userId = parseInt(id);
    if (isNaN(userId) || id.includes('@')) {
      throw new BadRequestException('Không thể chỉnh sửa thông tin khách vãng lai');
    }
    return this.customersService.update(userId, updateDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateCustomerStatusDto,
  ) {
    return this.customersService.updateStatus(+id, updateDto.isActive);
  }

  @Post(':id/addresses')
  addAddress(@Param('id') id: string, @Body() addressDto: AddAddressDto) {
    return this.customersService.addAddress(+id, addressDto);
  }

  @Post()
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }
}
