import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { JWT_CONFIG } from '../constants/auth.constant';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { JwtPayload } from './interfaces/authenticated-request.interface';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      (request as Request & { user: JwtPayload | null }).user = null;
      return true;
    }

    try {
      const payload = verify(
        token,
        JWT_CONFIG.ACCESS_SECRET,
      ) as unknown as JwtPayload;

      if (payload.jti) {
        const isBlacklisted = await this.redis.get(`blacklist:${payload.jti}`);
        if (isBlacklisted) {
          throw new UnauthorizedException(
            'Phiên đăng nhập đã hết hạn hoặc bị thu hồi',
          );
        }
      }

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

      (request as Request & { user: JwtPayload | null }).user = payload;
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer' && token) return token;
    if (request.cookies?.['accessToken']) {
      return request.cookies['accessToken'] as string;
    }
    return undefined;
  }
}
