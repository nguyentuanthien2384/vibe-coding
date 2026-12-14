import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { isOriginAllowed } from './config/cors.constants';

async function bootstrap() {
  // Đảm bảo thư mục uploads/images tồn tại khi khởi động server
  const uploadsDir = join(process.cwd(), 'uploads');
  const imagesDir = join(uploadsDir, 'images');
  if (!existsSync(imagesDir)) {
    mkdirSync(imagesDir, { recursive: true });
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Phục vụ static files từ thư mục /uploads với header chống XSS & MIME sniffing
  app.useStaticAssets(uploadsDir, {
    prefix: '/uploads',
    setHeaders: (res: Response, filePath: string) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (filePath.toLowerCase().endsWith('.svg')) {
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('Content-Disposition', 'attachment');
      }
    },
  });

  // Loại trừ route /uploads khỏi global prefix /api/v1
  app.setGlobalPrefix('api/v1', {
    exclude: ['uploads/(.*)'],
  });

  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: (origin, callback) => {
      // Cho phép requests không có origin (mobile apps, curl, Postman) hoặc origin hợp lệ
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'x-session-id', 'X-Session-ID'],
    credentials: true,
  });

  // Keep the API URL useful when opened directly in a browser. Application
  // endpoints remain namespaced under /api/v1.
  app.getHttpAdapter().get('/', (_request: Request, response: Response) => {
    response.status(200).json({
      name: 'TechBite API',
      status: 'ok',
      apiBaseUrl: '/api/v1',
    });
  });

  app.getHttpAdapter().get('/api/v1/health', (_request: Request, response: Response) => {
    response.status(200).json({
      status: 'ok',
      service: 'techbite-backend',
      timestamp: new Date().toISOString(),
    });
  });

  const port = process.env.PORT ?? 3001;
  await app.listen(port, '0.0.0.0');
}
bootstrap();
