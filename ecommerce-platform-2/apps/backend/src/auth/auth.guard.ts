import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verify } from 'jsonwebtoken';
import { JWT_CONFIG } from '../constants/auth.constant';
import { Request } from 'express';
import { RedisService } from '../redis/redis.service';
import { PrismaService } from '../prisma.service';
import {
  AuthenticatedRequest,
  JwtPayload,
} from './interfaces/authenticated-request.interface';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private redis: RedisService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Không tìm thấy token xác thực');
    }

    try {
      const payload = verify(
        token,
        JWT_CONFIG.ACCESS_SECRET,
      ) as unknown as JwtPayload;

      // Kiểm tra JTI có nằm trong blacklist không
      if (payload.jti) {
        const isBlacklisted = await this.redis.get(`blacklist:${payload.jti}`);
        if (isBlacklisted) {
          throw new UnauthorizedException(
            'Phiên đăng nhập đã hết hạn hoặc bị thu hồi',
          );
        }
      }

      // Kiểm tra tokenVersion (To revoke all sessions on password change)
      if (payload.sub && payload.tokenVersion !== undefined) {
        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: { tokenVersion: true, isActive: true, deletedAt: true },
        });

        if (!user || user.deletedAt !== null) {
          throw new UnauthorizedException('Người dùng không tồn tại');
        }

        if (!user.isActive) {
          throw new UnauthorizedException(
            'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.',
          );
        }

        if (user.tokenVersion !== payload.tokenVersion) {
          throw new UnauthorizedException(
            'Phiên đăng nhập không còn hiệu lực do đổi mật khẩu, vui lòng đăng nhập lại',
          );
        }
      }

      // Gán payload & accessToken vào request để controller có thể sử dụng
      request.user = payload;
      request.accessToken = token;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }
    return true;
  }

  private extractToken(request: Request): string | undefined {
    // 1. Ưu tiên lấy từ Authorization Header
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer' && token) return token;

    // 2. Dự phòng lấy từ Cookie (Dành cho Client-side fetch với credentials include)
    if (request.cookies && request.cookies['accessToken']) {
      return request.cookies['accessToken'] as string;
    }

    return undefined;
  }
}
