import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GeneralSettingsDto } from './general-settings.dto';
import { MenuItemSettingDto } from './menu-settings.dto';
import { SeoSocialSettingsDto } from './seo-settings.dto';
import { EmailSettingsDto } from './email-settings.dto';

// Re-export for backward compatibility
export { GeneralSettingsDto } from './general-settings.dto';
export { MenuItemSettingDto } from './menu-settings.dto';
export { SeoSocialSettingsDto } from './seo-settings.dto';
export { EmailSettingsDto } from './email-settings.dto';

export class PaymentSettingsDto {
  @IsOptional()
  @IsString()
  bankId?: string;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankAccountNo?: string;

  @IsOptional()
  @IsString()
  bankAccountHolder?: string;

  @IsOptional()
  @IsString()
  vietQrTemplate?: string;

  @IsOptional()
  @IsBoolean()
  enableCod?: boolean;

  @IsOptional()
  @IsString()
  paymentNote?: string;
}

export class ShippingSettingsDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  defaultShippingFee?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  freeShippingThreshold?: number;

  @IsOptional()
  @IsString()
  estimatedDeliveryTime?: string;
}

export class UpdateSystemSettingsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => GeneralSettingsDto)
  general?: GeneralSettingsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => PaymentSettingsDto)
  payment?: PaymentSettingsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ShippingSettingsDto)
  shipping?: ShippingSettingsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenuItemSettingDto)
  menus?: MenuItemSettingDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => SeoSocialSettingsDto)
  seo?: SeoSocialSettingsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EmailSettingsDto)
  email?: EmailSettingsDto;
}
