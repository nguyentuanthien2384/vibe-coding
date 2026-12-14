import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  Matches,
} from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName?: string;

  @IsOptional()
  @IsString()
  @Matches(/(\+84|0)\d{9}\b/, { message: 'Số điện thoại không đúng định dạng' })
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email không đúng định dạng' })
  email?: string;
}
