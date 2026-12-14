import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { AddressesService } from './addresses.service';
import { CreateAddressDto, UpdateAddressDto } from './addresses.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('addresses')
@UseGuards(AuthGuard)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  async findAll(@Req() req: any) {
    const userId = req.user.sub;
    const addresses = await this.addressesService.findAll(userId);
    return { status: 'success', data: addresses };
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const userId = req.user.sub;
    const address = await this.addressesService.findOne(userId, id);
    return { status: 'success', data: address };
  }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateAddressDto) {
    const userId = req.user.sub;
    const address = await this.addressesService.create(userId, dto);
    return {
      status: 'success',
      message: 'Đã thêm địa chỉ mới',
      data: address,
    };
  }

  @Patch(':id')
  async update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ) {
    const userId = req.user.sub;
    const address = await this.addressesService.update(userId, id, dto);
    return {
      status: 'success',
      message: 'Đã cập nhật địa chỉ',
      data: address,
    };
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const userId = req.user.sub;
    await this.addressesService.remove(userId, id);
    return {
      status: 'success',
      message: 'Đã xóa địa chỉ',
    };
  }

  @Patch(':id/default')
  async setDefault(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const userId = req.user.sub;
    const address = await this.addressesService.setDefault(userId, id);
    return {
      status: 'success',
      message: 'Đã đặt làm địa chỉ mặc định',
      data: address,
    };
  }
}
