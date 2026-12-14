import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { NotificationType } from '@prisma/client';

export class TestEmailDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsEnum(NotificationType)
  @IsNotEmpty()
  type: NotificationType;
}
