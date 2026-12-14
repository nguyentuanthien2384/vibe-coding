import { IsArray, IsString, IsNotEmpty, ValidateNested, IsOptional, Allow } from 'class-validator';
import { Type } from 'class-transformer';

class SettingItemDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @Allow()
  value: any;

  @IsString()
  @IsOptional()
  group?: string;
}

export class UpdateSettingsDto {
  @IsString()
  @IsNotEmpty()
  group: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SettingItemDto)
  settings: SettingItemDto[];
}
