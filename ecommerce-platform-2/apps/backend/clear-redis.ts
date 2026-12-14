import Redis from 'ioredis';

async function clear() {
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  const keys = await redis.keys('blog:*');
  if (keys.length > 0) {
    await redis.del(...keys);
    console.log('Cleared Redis keys:', keys);
  } else {
    console.log('No keys to clear.');
  }
  redis.disconnect();
}
clear();
