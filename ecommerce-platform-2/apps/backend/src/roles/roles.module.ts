import { Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Module({
  controllers: [RolesController],
  providers: [RolesService, PrismaService, RedisService],
  exports: [RolesService],
})
export class RolesModule {}
