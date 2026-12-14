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

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private redis: RedisService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Không tìm thấy token xác thực');
    }

    try {
      const payload: any = verify(token, JWT_CONFIG.ACCESS_SECRET);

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
      if (payload.sub && payload.tokenVersion) {
        // Có thể tối ưu bằng Redis cache ở đây
        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: { tokenVersion: true, isActive: true },
        });

        if (!user) {
          throw new UnauthorizedException('Người dùng không tồn tại');
        }

        if (!user.isActive) {
          throw new UnauthorizedException('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
        }

        if (user.tokenVersion !== payload.tokenVersion) {
          throw new UnauthorizedException(
            'Phiên đăng nhập không còn hiệu lực do đổi mật khẩu, vui lòng đăng nhập lại',
          );
        }
      }

      // Gán payload vào request để controller có thể sử dụng
      request['user'] = payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }
    return true;
  }

  private extractToken(request: Request): string | undefined {
    // 1. Ưu tiên lấy từ Authorization Header
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer') return token;

    // 2. Dự phòng lấy từ Cookie (Dành cho Client-side fetch với credentials include)
    if (request.cookies && request.cookies['accessToken']) {
      return request.cookies['accessToken'];
    }

    return undefined;
  }
}
