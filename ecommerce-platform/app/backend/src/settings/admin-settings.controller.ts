import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseArrayPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/auth-response.interface';
import { SettingsService } from './settings.service';
import {
  PaymentSettingsDto,
  ShippingSettingsDto,
  UpdateSystemSettingsDto,
} from './dto/update-system-settings.dto';
import { GeneralSettingsDto } from './dto/general-settings.dto';
import { MenuItemSettingDto } from './dto/menu-settings.dto';
import { SeoSocialSettingsDto } from './dto/seo-settings.dto';
import { EmailSettingsDto, TestEmailConnectionDto } from './dto/email-settings.dto';
import { SettingsResponse } from './interfaces/system-settings.interface';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AdminSettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /**
   * GET /api/v1/admin/settings
   * Lấy toàn bộ cấu hình hệ thống (General, Payment, Shipping, Banners, Menus, SEO, Email)
   * Quyền: ADMIN, STAFF (Yêu cầu setting.manage hoặc banner.manage)
   */
  @Get()
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage', 'banner.manage')
  @HttpCode(HttpStatus.OK)
  async getAllSettings(): Promise<SettingsResponse> {
    return this.settingsService.getAllSettings();
  }

  /**
   * GET /api/v1/admin/settings/:group
   * Lấy chi tiết một nhóm cấu hình (general | payment | shipping | menus | seo | email)
   * Quyền: ADMIN, STAFF (email chỉ ADMIN)
   */
  @Get(':group')
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async getGroupSettings(
    @Param('group') group: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ statusCode: number; message: string; data: unknown }> {
    return this.settingsService.getGroupSettings(group, user.role);
  }

  /**
   * PUT /api/v1/admin/settings
   * Cập nhật đồng loạt thông số cấu hình hệ thống
   * Quyền: ADMIN, STAFF (chỉ ADMIN được sửa payment và email)
   */
  @Put()
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async updateSettings(
    @Body() dto: UpdateSystemSettingsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.updateSettings(dto, user.role);
  }

  /**
   * PATCH /api/v1/admin/settings/general
   * Cập nhật nhanh Cấu hình chung
   * Quyền: ADMIN, STAFF (Yêu cầu setting.manage)
   */
  @Patch('general')
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async patchGeneral(
    @Body() dto: GeneralSettingsDto,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('general', dto);
  }

  /**
   * PATCH /api/v1/admin/settings/payment
   * Cập nhật nhanh cấu hình Thanh toán & VietQR
   * Quyền: ADMIN
   */
  @Patch('payment')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async patchPayment(
    @Body() dto: PaymentSettingsDto,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('payment', dto);
  }

  /**
   * PATCH /api/v1/admin/settings/shipping
   * Cập nhật nhanh cấu hình Phí giao hàng & Freeship
   * Quyền: ADMIN, STAFF (Yêu cầu setting.manage)
   */
  @Patch('shipping')
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async patchShipping(
    @Body() dto: ShippingSettingsDto,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('shipping', dto);
  }

  /**
   * PATCH /api/v1/admin/settings/menus
   * Cập nhật nhanh Menu Navigation
   * Quyền: ADMIN, STAFF (Yêu cầu setting.manage)
   */
  @Patch('menus')
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async patchMenus(
    @Body(new ParseArrayPipe({ items: MenuItemSettingDto })) dto: MenuItemSettingDto[],
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('menus', dto);
  }

  /**
   * PATCH /api/v1/admin/settings/seo
   * Cập nhật nhanh cấu hình SEO & Social
   * Quyền: ADMIN, STAFF (Yêu cầu setting.manage)
   */
  @Patch('seo')
  @Roles(Role.ADMIN, Role.STAFF)
  @RequirePermissions('setting.manage')
  @HttpCode(HttpStatus.OK)
  async patchSeo(
    @Body() dto: SeoSocialSettingsDto,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('seo', dto);
  }


  /**
   * PATCH /api/v1/admin/settings/email
   * Cập nhật nhanh cấu hình Email SMTP
   * Quyền: ADMIN
   */
  @Patch('email')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async patchEmail(
    @Body() dto: EmailSettingsDto,
  ): Promise<{ statusCode: number; message: string }> {
    return this.settingsService.patchGroupSettings('email', dto);
  }

  /**
   * POST /api/v1/admin/settings/email/test
   * Gửi email thử nghiệm để kiểm tra cấu hình SMTP hiện tại hoặc customSettings từ Form
   * Quyền: ADMIN
   */
  @Post('email/test')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async testEmailConnection(
    @Body() dto: TestEmailConnectionDto,
  ): Promise<{ success: boolean; message: string }> {
    return this.settingsService.testEmailConnection(dto);
  }
}
