import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, Matches, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

const normalizePhone = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.replace(/\s+/g, '');
  return trimmed === '' ? undefined : trimmed;
};

export class CreateCustomerDto {
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  @IsString()
  @MinLength(2, { message: 'Họ và tên phải có ít nhất 2 ký tự' })
  fullName: string;

  @IsNotEmpty({ message: 'Email không được để trống' })
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Transform(normalizePhone)
  @Matches(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, {
    message: 'Số điện thoại Việt Nam không hợp lệ',
  })
  phone: string;

  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  @MinLength(6, { message: 'Mật khẩu phải từ 6 ký tự trở lên' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Mật khẩu phải bao gồm chữ hoa, chữ thường và ít nhất 1 chữ số hoặc ký tự đặc biệt',
  })
  password: string;

  @IsOptional()
  @IsString()
  internalNotes?: string;
}

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  fullName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email?: string;

  @IsOptional()
  @Transform(normalizePhone)
  @IsString()
  @Matches(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, {
    message: 'Số điện thoại Việt Nam không hợp lệ',
  })
  phone?: string;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class AddAddressDto {
  @IsNotEmpty({ message: 'Họ tên người nhận không được để trống' })
  @IsString()
  fullName: string;

  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Transform(normalizePhone)
  @IsString()
  @Matches(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, {
    message: 'Số điện thoại Việt Nam không hợp lệ',
  })
  phone: string;

  @IsNotEmpty({ message: 'Tỉnh/Thành phố không được để trống' })
  @IsString()
  province: string;

  @IsNotEmpty({ message: 'Quận/Huyện không được để trống' })
  @IsString()
  district: string;

  @IsNotEmpty({ message: 'Phường/Xã không được để trống' })
  @IsString()
  ward: string;

  @IsNotEmpty({ message: 'Địa chỉ chi tiết không được để trống' })
  @IsString()
  addressDetail: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class CustomerQueryDto {
  @IsOptional()
  page?: string;

  @IsOptional()
  limit?: string;

  @IsOptional()
  search?: string;

  @IsOptional()
  role?: 'CUSTOMER' | 'GUEST';

  @IsOptional()
  status?: 'active' | 'inactive';
}

export class UpdateCustomerStatusDto {
  @IsNotEmpty()
  isActive: boolean;
}
