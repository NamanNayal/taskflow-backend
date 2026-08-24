import Redis from 'ioredis';

// FIXED: Fallback port updated to 6380 to match our Docker setup!
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6380';

export const redisConnection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false
});

redisConnection.on('ready', () => {
  console.log('✅ Redis connected successfully for BullMQ');
});

redisConnection.on('error', (err) => {
  console.error('❌ [Redis Error]', err.message);
});