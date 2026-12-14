import {
  IsEmail,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  MinLength,
  IsArray,
  IsBoolean,
  IsIn,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { UserRole } from '@prisma/client';

export class CreateStaffDto {
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @IsNotEmpty({ message: 'Email không được để trống' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.replace(/\s+/g, '');
    return trimmed === '' ? undefined : trimmed;
  })
  @IsString()
  @Matches(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, {
    message: 'Số điện thoại không đúng định dạng',
  })
  phone?: string;

  @IsString()
  @MinLength(8, { message: 'Mật khẩu phải từ 8 ký tự' })
  password: string;

  @IsIn([UserRole.ADMIN, UserRole.STAFF], {
    message: 'Vai trò nhân viên chỉ có thể là ADMIN hoặc STAFF',
  })
  role: UserRole;

  @IsString()
  @IsOptional()
  roleId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateStaffDto {
  @IsString()
  @IsOptional()
  fullName?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.replace(/\s+/g, '');
    return trimmed === '' ? undefined : trimmed;
  })
  @IsString()
  @Matches(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, {
    message: 'Số điện thoại không đúng định dạng',
  })
  phone?: string;

  @IsIn([UserRole.ADMIN, UserRole.STAFF], {
    message: 'Vai trò nhân viên chỉ có thể là ADMIN hoặc STAFF',
  })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsString()
  @IsOptional()
  roleId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  internalNotes?: string;
}

export class UpdateOverridesDto {
  @IsArray()
  @IsString({ each: true })
  permissions: string[];
}
