import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Param,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
  Req,
} from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { UserRole } from '@prisma/client';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs';
import {
  PERMISSIONS,
  SETTINGS_GROUP_PERMISSION_MAP,
} from '../constants/permissions.constant';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';

const ALLOWED_SETTING_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

@Controller('dashboard/settings')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions(
  PERMISSIONS.MANAGE_SETTINGS,
  PERMISSIONS.MANAGE_GENERAL_SETTINGS,
  PERMISSIONS.MANAGE_NAVIGATION,
  PERMISSIONS.MANAGE_SEO,
  PERMISSIONS.MANAGE_SMTP,
  PERMISSIONS.MANAGE_POINTS,
  PERMISSIONS.MANAGE_PAYMENT_SETTINGS,
)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  private hasGroupAccess(permissions: string[] | undefined, group: string): boolean {
    if (!permissions) return false;
    if (
      permissions.includes(PERMISSIONS.ALL) ||
      permissions.includes(PERMISSIONS.MANAGE_SETTINGS)
    ) {
      return true;
    }
    const required = SETTINGS_GROUP_PERMISSION_MAP[group];
    return required ? permissions.includes(required) : false;
  }

  private redactEmailSettings(
    group: string,
    values: Record<string, unknown>,
  ): Record<string, unknown> {
    if (group !== 'email') return values;
    const hasPass = Boolean(values.mail_pass);
    return {
      ...values,
      mail_pass: '',
      has_mail_pass: hasPass,
    };
  }

  @Get()
  async findAll(@Req() req: AuthenticatedRequest) {
    const all = await this.settingsService.findAll();
    const data: Record<string, Record<string, unknown>> = {};
    for (const [group, values] of Object.entries(all)) {
      if (this.hasGroupAccess(req.user?.permissions, group)) {
        data[group] = this.redactEmailSettings(group, values);
      }
    }
    return { data };
  }

  @Get(':group')
  async findByGroup(
    @Param('group') group: string,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!this.hasGroupAccess(req.user?.permissions, group)) {
      throw new ForbiddenException(
        'Bạn không có quyền xem nhóm cấu hình này',
      );
    }
    const raw = await this.settingsService.findByGroup(group);
    return { data: this.redactEmailSettings(group, raw) };
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = './public/uploads/settings';
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${uuid()}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (
          !file.originalname.match(/\.(jpg|jpeg|png|gif|webp|ico)$/i) ||
          !ALLOWED_SETTING_MIME_TYPES.has(file.mimetype)
        ) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file hình ảnh (jpg, png, gif, webp, ico)',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 2 * 1024 * 1024, // 2MB cho settings assets
      },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file để upload');
    }
    const filePath = `/uploads/settings/${file.filename}`;
    return {
      url: filePath,
    };
  }

  @Patch('bulk')
  async updateBulk(
    @Body() updateSettingsDto: UpdateSettingsDto,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!this.hasGroupAccess(req.user?.permissions, updateSettingsDto.group)) {
      throw new ForbiddenException(
        'Bạn không có quyền chỉnh sửa nhóm cấu hình này',
      );
    }
    await this.settingsService.updateBulk(
      updateSettingsDto.group,
      updateSettingsDto.settings,
    );
    return {
      message: 'Cập nhật cấu hình thành công',
    };
  }
}
