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
import * as express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.register(registerDto);
    console.log('Register result:', JSON.stringify(result, null, 2));

    // Set Tokens vào cookie
    res.cookie('refreshToken', result.data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.cookie('accessToken', result.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    // Trả về response (ẩn refreshToken khỏi body nếu muốn, nhưng ở đây tôi giữ nguyên hoặc ẩn tùy ý)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { refreshToken, ...responseWithAccessToken } = result.data;

    return {
      ...result,
      data: responseWithAccessToken,
    };
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.login(loginDto);

    // Set Tokens vào cookie
    res.cookie('refreshToken', result.data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie('accessToken', result.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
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
    const refreshToken = req.cookies['refreshToken'];
    console.log(
      'Backend: Received refresh request. Cookie refreshToken present:',
      !!refreshToken,
    );

    if (!refreshToken) {
      console.log('Backend: Refresh token missing in cookies');
      throw new UnauthorizedException('Không tìm thấy Refresh Token');
    }

    try {
      const result = await this.authService.refreshTokens(refreshToken);
      console.log('Backend: Refresh successful for user');

      // Set Tokens mới vào cookie (Rotation)
      res.cookie('refreshToken', result.data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.cookie('accessToken', result.data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
      });

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { refreshToken: _, ...responseWithAccessToken } = result.data;

      return {
        ...result,
        data: responseWithAccessToken,
      };
    } catch (error) {
      console.error('Backend: Refresh failed:', error.message);
      throw error;
    }
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(
    @Req() req: any,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const accessToken = req.headers.authorization?.split(' ')[1];
    const result = await this.authService.logout(req.user.sub, accessToken);

    // Xóa cookie
    res.clearCookie('refreshToken');
    res.clearCookie('accessToken');

    return result;
  }

  @UseGuards(AuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    return this.authService.getProfile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  async updateProfile(
    @Req() req: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(req.user.sub, updateProfileDto);
  }

  @UseGuards(AuthGuard)
  @Post('change-password')
  async changePassword(
    @Req() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const accessToken = req.headers.authorization?.split(' ')[1];
    return this.authService.changePassword(
      req.user.sub,
      changePasswordDto,
      accessToken,
    );
  }
}
