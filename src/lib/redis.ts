import { Redis } from '@upstash/redis';

// Check if Redis is properly configured
const isRedisConfigured =
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN &&
  !process.env.UPSTASH_REDIS_REST_URL.includes('your-redis-url') &&
  !process.env.UPSTASH_REDIS_REST_TOKEN.includes('your-redis-token');

// Create a mock Redis client for development without Redis
const createMockRedis = () => {
  const cache = new Map<string, string>();
  return {
    get: async (key: string) => cache.get(key) ?? null,
    set: async (key: string, value: string) => {
      cache.set(key, value);
      return 'OK';
    },
    del: async (key: string) => {
      cache.delete(key);
      return 1;
    }
  };
};

export const redis = isRedisConfigured
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN
    })
  : (createMockRedis() as any);
