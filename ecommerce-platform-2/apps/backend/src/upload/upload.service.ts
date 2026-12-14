import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly uploadDir = './public';

  /**
   * Xóa một file dựa trên URL (ví dụ: /uploads/abc.jpg)
   */
  async deleteFile(fileUrl: string): Promise<boolean> {
    if (!fileUrl) return false;

    try {
      // Chuyển đổi /uploads/filename thành đường dẫn vật lý ./public/uploads/filename
      const relativePath = fileUrl.startsWith('/')
        ? fileUrl.substring(1)
        : fileUrl;
      const absolutePath = path.join(
        process.cwd(),
        this.uploadDir,
        relativePath,
      );

      // Kiểm tra file tồn tại trước khi xóa
      await fs.access(absolutePath);
      await fs.unlink(absolutePath);

      this.logger.log(`Đã xóa file: ${absolutePath}`);
      return true;
    } catch (error: any) {
      this.logger.error(`Lỗi khi xóa file ${fileUrl}: ${error.message}`);
      return false;
    }
  }

  /**
   * Xóa nhiều file
   */
  async deleteFiles(fileUrls: string[]): Promise<void> {
    if (!fileUrls || !Array.isArray(fileUrls)) return;

    await Promise.all(fileUrls.map((url) => this.deleteFile(url)));
  }
}
