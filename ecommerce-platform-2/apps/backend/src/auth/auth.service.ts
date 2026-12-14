import {
  ConflictException,
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { sign, verify } from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { JWT_CONFIG } from '../constants/auth.constant';

import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private notifications: NotificationsService,
  ) {}

  async generateTokens(userId: number, role: string, tokenVersion: number) {
    // Lấy bộ quyền của user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { roleGroup: true },
    });

    let permissions: string[] = [];
    if (user?.role === 'ADMIN') {
      permissions = ['ALL'];
    } else if (user) {
      const groupPerms = (user.roleGroup?.permissions as string[]) || [];
      const extraPerms = (user.extraPermissions as string[]) || [];
      permissions = Array.from(new Set([...groupPerms, ...extraPerms]));
    }

    const jti = randomUUID();
    const payload = { sub: userId, role, tokenVersion, jti, permissions };

    const accessToken = sign(payload, JWT_CONFIG.ACCESS_SECRET, {
      expiresIn: JWT_CONFIG.ACCESS_EXPIRES as any,
    });

    const refreshToken = sign(payload, JWT_CONFIG.REFRESH_SECRET, {
      expiresIn: JWT_CONFIG.REFRESH_EXPIRES as any,
    });

    // Lưu jti của refresh token vào redis với TTL
    await this.redis.set(
      `refresh_token:${userId}:${jti}`,
      'active',
      JWT_CONFIG.REFRESH_EXPIRES_SECONDS,
    );

    return { accessToken, refreshToken };
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { roleGroup: true },
    });

    if (!user) {
      throw new BadRequestException('Người dùng không tồn tại');
    }

    let permissions: string[] = [];
    if (user.role === 'ADMIN') {
      permissions = ['ALL'];
    } else {
      const groupPerms = (user.roleGroup?.permissions as string[]) || [];
      const extraPerms = (user.extraPermissions as string[]) || [];
      permissions = Array.from(new Set([...groupPerms, ...extraPerms]));
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userData } = user;
    return {
      status: 'success',
      data: {
        ...userData,
        permissions,
      },
    };
  }

  async updateProfile(userId: number, updateDto: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('Người dùng không tồn tại');
    }

    // Kiểm tra email nếu thay đổi
    if (updateDto.email && updateDto.email !== user.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: updateDto.email },
      });
      if (existingEmail) {
        throw new ConflictException('Email đã được sử dụng');
      }
    }

    // Kiểm tra số điện thoại nếu thay đổi
    if (updateDto.phone && updateDto.phone !== user.phone) {
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: updateDto.phone },
      });
      if (existingPhone) {
        throw new ConflictException('Số điện thoại đã được sử dụng');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateDto,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = updatedUser;
    return {
      status: 'success',
      message: 'Cập nhật thông tin cá nhân thành công',
      data: result,
    };
  }

  async changePassword(
    userId: number,
    changePasswordDto: any,
    currentAccessToken?: string,
  ) {
    const { oldPassword, newPassword, confirmPassword } = changePasswordDto;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('Mật khẩu mới không khớp');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('Người dùng không tồn tại');
    }

    // Kiểm tra mật khẩu cũ
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Mật khẩu cũ không chính xác');
    }

    // Hash mật khẩu mới
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        tokenVersion: { increment: 1 },
      },
    });

    // THU HỒI TẤT CẢ TOKEN
    // 1. Blacklist access token hiện tại nếu có
    if (currentAccessToken) {
      try {
        const decoded: any = verify(
          currentAccessToken,
          JWT_CONFIG.ACCESS_SECRET,
        );
        if (decoded.jti) {
          const ttl = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
          if (ttl > 0) {
            await this.redis.set(`blacklist:${decoded.jti}`, 'revoked', ttl);
          }
        }
      } catch (error) {
        console.error('Error blacklisting token on password change:', error);
      }
    }

    // 2. Xóa tất cả Refresh Token của user này trong Redis
    const refreshKeys = await this.redis.keys(`refresh_token:${userId}:*`);
    if (refreshKeys.length > 0) {
      await Promise.all(refreshKeys.map((key) => this.redis.del(key)));
    }

    // 3. Xóa tất cả Grace Period keys (nếu có)
    const graceKeys = await this.redis.keys(`refresh_token_grace:${userId}:*`);
    if (graceKeys.length > 0) {
      await Promise.all(graceKeys.map((key) => this.redis.del(key)));
    }

    // 4. Gửi email thông báo
    await this.notifications.createNotification({
      userId,
      recipient: user.email,
      type: NotificationType.PASSWORD_CHANGED,
      subject: 'Cảnh báo: Mật khẩu của bạn đã được thay đổi',
      template: 'password-changed',
    });

    return {
      status: 'success',
      message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
    };
  }

  async register(registerDto: RegisterDto) {
    const { fullName, email, phone, password, confirmPassword } = registerDto;

    // 1. Kiểm tra mật khẩu khớp nhau
    if (password !== confirmPassword) {
      throw new BadRequestException('Mật khẩu xác nhận không khớp');
    }

    // 2. Kiểm tra Email tồn tại
    const existingEmail = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingEmail) {
      throw new ConflictException('Email đã được sử dụng');
    }

    // 3. Kiểm tra Phone tồn tại
    const existingPhone = await this.prisma.user.findUnique({
      where: { phone },
    });
    if (existingPhone) {
      throw new ConflictException('Số điện thoại đã được sử dụng');
    }

    // 4. Hash mật khẩu (saltRound = 12)
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Tạo User
    const user = await this.prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        password: hashedPassword,
        role: 'CUSTOMER', // Mặc định là khách hàng
        lastLogin: new Date(),
      },
    });

    // 6. Tạo Token
    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.role,
      user.tokenVersion,
    );

    // 8. Gửi email chào mừng (Không dùng await để tránh block luồng đăng ký)
    this.notifications
      .createNotification({
        userId: user.id,
        recipient: user.email,
        type: NotificationType.REGISTER_SUCCESS,
        subject: 'Chào mừng bạn đến với TechBite',
        template: 'welcome',
        metadata: { name: fullName },
      })
      .catch((err) => console.error('Error sending welcome email:', err));

    // 9. Gửi thông báo cho admin
    this.notifications.notifyAdmins({
      title: 'Khách hàng mới',
      content: `Khách hàng mới ${fullName} vừa đăng ký tài khoản.`,
      type: 'INFO',
      link: `/customers/${user.id}`,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;

    return {
      status: 'success',
      message: 'Đăng ký tài khoản thành công',
      data: {
        user: result,
        accessToken,
        refreshToken,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Tìm user theo email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
    }

    // 2. Kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    // Cập nhật lastLogin
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // 3. Tạo Token
    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.role,
      user.tokenVersion,
    );

    // 4. Trả về thông tin user và token
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;

    return {
      status: 'success',
      message: 'Đăng nhập thành công',
      data: {
        user: result,
        accessToken,
        refreshToken,
      },
    };
  }

  async logout(userId: number, accessToken: string) {
    // 1. Đưa JTI của Access Token vào blacklist
    try {
      const decoded: any = verify(accessToken, JWT_CONFIG.ACCESS_SECRET);
      if (decoded.jti) {
        const ttl = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
        if (ttl > 0) {
          await this.redis.set(`blacklist:${decoded.jti}`, 'revoked', ttl);
        }

        // 2. Thu hồi Refresh Token tương ứng
        await this.redis.del(`refresh_token:${userId}:${decoded.jti}`);
      }
    } catch (error) {
      console.error('Logout error:', error);
    }

    return {
      status: 'success',
      message: 'Đăng xuất thành công',
    };
  }

  async refreshTokens(refreshToken: string) {
    try {
      // 1. Verify Refresh Token
      const decoded: any = verify(refreshToken, JWT_CONFIG.REFRESH_SECRET);
      const { sub: userId, role, jti } = decoded;

      // 2. Kiểm tra người dùng tồn tại
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new UnauthorizedException('Người dùng không tồn tại');
      if (!user.isActive) throw new UnauthorizedException('Tài khoản của bạn đã bị khóa');

      // 3. Grace Period Check: Kiểm tra nếu jti này vừa mới được refresh trong 30s qua
      const graceKey = `refresh_token_grace:${userId}:${jti}`;
      const cachedResult = await this.redis.get(graceKey);
      if (cachedResult) {
        console.log(
          `Backend: Grace period hit for jti ${jti}. Returning cached tokens.`,
        );
        return JSON.parse(cachedResult);
      }

      // 4. Kiểm tra jti trong Redis (Trạng thái active)
      const status = await this.redis.get(`refresh_token:${userId}:${jti}`);
      if (!status) {
        // Replay attack detection: Nếu jti không tồn tại và không nằm trong grace period
        // Xóa hết session của user để đảm bảo an toàn
        const keys = await this.redis.keys(`refresh_token:${userId}:*`);
        if (keys.length > 0) {
          await Promise.all(keys.map((key) => this.redis.del(key)));
        }

        // CẢNH BÁO BẢO MẬT: Gửi email cảnh báo Replay Attack
        await this.notifications.createNotification({
          userId,
          recipient: user.email,
          type: NotificationType.SECURITY_ALERT,
          subject: 'CẢNH BÁO: Phát hiện truy cập bất thường',
          template: 'security-alert',
        });

        throw new UnauthorizedException(
          'Phiên đăng nhập không hợp lệ hoặc đã bị thu hồi',
        );
      }

      // 5. Tạo bộ token mới
      const tokens = await this.generateTokens(userId, role, user.tokenVersion);
      const result = {
        status: 'success',
        data: tokens,
      };

      // 5. Lưu vào Grace Period (30 giây) trước khi xóa jti cũ
      // Việc này giúp các request đồng thời khác sử dụng cùng token cũ nhận được cùng kết quả thành công
      await this.redis.set(graceKey, JSON.stringify(result), 30);

      // 6. Xóa jti cũ (Rotation)
      await this.redis.del(`refresh_token:${userId}:${jti}`);

      return result;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException(
        'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại',
      );
    }
  }
}
