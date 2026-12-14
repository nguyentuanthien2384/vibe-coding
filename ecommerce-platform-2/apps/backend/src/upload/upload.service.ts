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
    if (!fileUrl || /^https?:\/\//i.test(fileUrl)) return false;

    try {
      const relativePath = fileUrl.startsWith('/')
        ? fileUrl.substring(1)
        : fileUrl;
      const baseUploadDir = path.resolve(process.cwd(), 'public', 'uploads');
      const absolutePath = path.resolve(
        process.cwd(),
        this.uploadDir,
        relativePath,
      );

      if (!absolutePath.startsWith(baseUploadDir + path.sep)) {
        this.logger.warn(`Blocked unsafe file delete path: ${fileUrl}`);
        return false;
      }

      await fs.access(absolutePath);
      await fs.unlink(absolutePath);

      this.logger.log(`Đã xóa file: ${absolutePath}`);
      return true;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Lỗi khi xóa file ${fileUrl}: ${msg}`);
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
