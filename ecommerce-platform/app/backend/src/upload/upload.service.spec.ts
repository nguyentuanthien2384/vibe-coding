import { BadRequestException } from '@nestjs/common';
import { UploadService } from './upload.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UploadService (Path Traversal & Filename Guards)', () => {
  let service: UploadService;

  beforeEach(() => {
    const prismaMock = {
      category: { count: jest.fn(), updateMany: jest.fn() },
      product: { count: jest.fn(), findMany: jest.fn(), updateMany: jest.fn() },
      banner: { count: jest.fn(), updateMany: jest.fn() },
      post: { count: jest.fn(), updateMany: jest.fn() },
    };
    service = new UploadService(prismaMock as unknown as PrismaService);
  });

  describe('renameMediaFile', () => {
    it.each(['../secret.png', 'a/b.png', 'a\\b.png'])(
      'rejects path traversal in oldFilename: %s',
      async (badFilename) => {
        await expect(service.renameMediaFile(badFilename, 'safe-name')).rejects.toThrow(
          BadRequestException,
        );
      },
    );

    it('rejects disallowed file extensions', async () => {
      await expect(service.renameMediaFile('shell.php', 'safe-name')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('rejects empty or dash-only sanitized newFilename', async () => {
      await expect(service.renameMediaFile('valid.png', '---')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.renameMediaFile('valid.png', '   ')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('deleteMediaFileByName', () => {
    it.each(['../etc/passwd', 'sub/file.png', 'sub\\file.png'])(
      'rejects path traversal in filename: %s',
      async (badFilename) => {
        await expect(service.deleteMediaFileByName(badFilename)).rejects.toThrow(
          BadRequestException,
        );
      },
    );
  });

  describe('extractFilename', () => {
    it('extracts valid uploaded blog thumbnail filenames', () => {
      expect(service.extractFilename('/uploads/images/blog-thumbnail-123.webp')).toBe(
        'blog-thumbnail-123.webp',
      );
    });

    it('returns null for traversal or external remote URLs', () => {
      expect(service.extractFilename('/uploads/images/../secret.png')).toBeNull();
      expect(service.extractFilename('https://images.unsplash.com/photo-1')).toBeNull();
    });
  });
});
