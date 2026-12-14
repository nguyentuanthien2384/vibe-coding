import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly redisClient: Redis;

  constructor() {
    this.redisClient = new Redis(
      process.env.REDIS_URL || 'redis://localhost:6379',
    );
  }

  async get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<'OK'> {
    if (ttlSeconds) {
      return this.redisClient.set(key, value, 'EX', ttlSeconds);
    }
    return this.redisClient.set(key, value);
  }

  async del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    return this.redisClient.del(...keys);
  }

  async keys(pattern: string): Promise<string[]> {
    const matched: string[] = [];
    const stream = this.redisClient.scanStream({ match: pattern, count: 100 });
    for await (const chunk of stream) {
      if (Array.isArray(chunk) && chunk.length > 0) {
        matched.push(...(chunk as string[]));
      }
    }
    return matched;
  }

  async deleteByPattern(pattern: string): Promise<number> {
    let deleted = 0;
    const stream = this.redisClient.scanStream({ match: pattern, count: 100 });
    for await (const chunk of stream) {
      const keys = chunk as string[];
      if (keys.length > 0) {
        deleted += await this.redisClient.unlink(...keys);
      }
    }
    return deleted;
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    const count = await this.redisClient.incr(key);
    if (count === 1) {
      await this.redisClient.expire(key, ttlSeconds);
    }
    return count;
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
  }
}
