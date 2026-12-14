import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

@Controller('upload')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class UploadController {
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = path.join(process.cwd(), 'public', 'uploads');
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${uuid()}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (
          !file.originalname.match(/\.(jpg|jpeg|png|gif|webp|ico)$/i) ||
          !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)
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
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file để upload');
    }

    const filePath = `/uploads/${file.filename}`;
    return {
      url: filePath,
      filename: file.filename,
    };
  }

  @Get()
  listMedia() {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    try {
      if (!fs.existsSync(uploadDir)) {
        return [];
      }

      const files = fs.readdirSync(uploadDir);
      const fileStats = files
        .filter((file) => {
          const filePath = path.join(uploadDir, file);
          return !file.startsWith('.') && fs.statSync(filePath).isFile();
        })
        .map((file) => {
          const filePath = path.join(uploadDir, file);
          const stats = fs.statSync(filePath);
          return {
            filename: file,
            url: `/uploads/${file}`,
            createdAt: stats.mtime,
          };
        });

      return fileStats.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } catch (error) {
      console.error('Error reading media files:', error);
      return [];
    }
  }

  @Delete(':filename')
  deleteFile(@Param('filename') filename: string) {
    const safeName = path.basename(filename);
    if (!safeName || safeName !== filename || safeName.startsWith('.')) {
      throw new BadRequestException('Tên file không hợp lệ');
    }

    const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
    const resolvedPath = path.resolve(uploadDir, safeName);

    if (!resolvedPath.startsWith(uploadDir + path.sep)) {
      throw new BadRequestException('Đường dẫn file không hợp lệ');
    }

    try {
      if (fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
        return { success: true, message: 'Đã xóa file thành công' };
      }
      throw new BadRequestException('File không tồn tại');
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error('Error deleting file:', error);
      throw new BadRequestException('Không thể xóa file');
    }
  }
}
