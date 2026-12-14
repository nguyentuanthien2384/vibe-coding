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

@Controller('dashboard/settings')
@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
@Permissions('MANAGE_SETTINGS', 'MANAGE_GENERAL_SETTINGS', 'MANAGE_NAVIGATION', 'MANAGE_SEO', 'MANAGE_SMTP', 'MANAGE_POINTS', 'MANAGE_PAYMENT_SETTINGS')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async findAll() {
    const data = await this.settingsService.findAll();
    return { data };
  }

  @Get(':group')
  async findByGroup(@Param('group') group: string) {
    const data = await this.settingsService.findByGroup(group);
    return { data };
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './public/uploads/settings',
        filename: (req, file, cb) => {
          cb(null, `${uuid()}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg|webp|ico)$/)) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file hình ảnh (jpg, png, gif, svg, webp, ico)',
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
  async updateBulk(@Body() updateSettingsDto: UpdateSettingsDto) {
    await this.settingsService.updateBulk(
      updateSettingsDto.group,
      updateSettingsDto.settings,
    );
    return {
      message: 'Cập nhật cấu hình thành công',
    };
  }
}
