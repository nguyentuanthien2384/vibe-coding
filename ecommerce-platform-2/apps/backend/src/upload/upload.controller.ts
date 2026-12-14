import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Controller('upload')
export class UploadController {
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './public/uploads',
        filename: (req, file, cb) => {
          cb(null, `${uuid()}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif|svg|webp)$/)) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file hình ảnh (jpg, png, gif, svg, webp)',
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

    // Trả về đường dẫn file để frontend sử dụng
    // Lưu ý: Cần cấu hình ServeStaticModule để truy cập được file này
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
        .filter(file => {
          const filePath = path.join(uploadDir, file);
          return !file.startsWith('.') && fs.statSync(filePath).isFile();
        })
        .map(file => {
          const filePath = path.join(uploadDir, file);
          const stats = fs.statSync(filePath);
          return {
            filename: file,
            url: `/uploads/${file}`,
            createdAt: stats.mtime,
          };
        });

      // Sắp xếp mới nhất lên đầu
      return fileStats.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error reading media files:', error);
      return [];
    }
  }

  @Delete(':filename')
  deleteFile(@Param('filename') filename: string) {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    const filePath = path.join(uploadDir, filename);
    
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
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
