import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
  Req,
  UnauthorizedException,
  Patch,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthGuard } from './auth.guard';
import { RateLimit, RateLimitGuard } from './guards/rate-limit.guard';
import type { AuthenticatedRequest } from './interfaces/authenticated-request.interface';
import * as express from 'express';

const COOKIE_OPTIONS: express.CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(RateLimitGuard)
  @RateLimit(10, 60)
  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.register(registerDto);

    // Set Tokens vào cookie
    res.cookie('refreshToken', result.data.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.cookie('accessToken', result.data.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { refreshToken, ...responseWithAccessToken } = result.data;

    return {
      ...result,
      data: responseWithAccessToken,
    };
  }

  @UseGuards(RateLimitGuard)
  @RateLimit(10, 60)
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.login(loginDto);

    // Set Tokens vào cookie
    res.cookie('refreshToken', result.data.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', result.data.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { refreshToken, ...responseWithAccessToken } = result.data;

    return {
      ...result,
      data: responseWithAccessToken,
    };
  }

  @Post('refresh')
  async refresh(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const refreshToken = req.cookies?.['refreshToken'] as string | undefined;

    if (!refreshToken) {
      throw new UnauthorizedException('Không tìm thấy Refresh Token');
    }

    const result = await this.authService.refreshTokens(refreshToken);

    // Set Tokens mới vào cookie (Rotation)
    res.cookie('refreshToken', result.data.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', result.data.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { refreshToken: _, ...responseWithAccessToken } = result.data;

    return {
      ...result,
      data: responseWithAccessToken,
    };
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const accessToken =
      req.accessToken ||
      req.headers.authorization?.split(' ')[1] ||
      (req.cookies?.['accessToken'] as string | undefined);
    const refreshToken = req.cookies?.['refreshToken'] as string | undefined;
    const result = await this.authService.logout(
      req.user.sub,
      accessToken,
      refreshToken,
    );

    // Xóa cookie với options đồng nhất
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.clearCookie('accessToken', COOKIE_OPTIONS);

    return result;
  }

  @UseGuards(AuthGuard)
  @Get('me')
  async getMe(@Req() req: AuthenticatedRequest) {
    return this.authService.getProfile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(req.user.sub, updateProfileDto);
  }

  @UseGuards(AuthGuard)
  @Post('change-password')
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() changePasswordDto: ChangePasswordDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const accessToken =
      req.accessToken ||
      req.headers.authorization?.split(' ')[1] ||
      (req.cookies?.['accessToken'] as string | undefined);
    const result = await this.authService.changePassword(
      req.user.sub,
      changePasswordDto,
      accessToken,
    );

    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.clearCookie('accessToken', COOKIE_OPTIONS);

    return result;
  }
}
