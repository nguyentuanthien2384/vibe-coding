import { Module } from '@nestjs/common';
import { StaffService } from './staff.service';
import { StaffController } from './staff.controller';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Module({
  controllers: [StaffController],
  providers: [StaffService, PrismaService, RedisService],
})
export class StaffModule {}
