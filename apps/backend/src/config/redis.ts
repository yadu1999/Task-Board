import { createClient, RedisClientType } from 'redis';
import { env } from './env';
import { logger } from '../utils/logger';

let redisClient: RedisClientType | null = null;

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    redisClient = createClient({ url: env.REDIS_URL }) as RedisClientType;

    redisClient.on('connect', () => logger.info('✅ Redis connected'));
    redisClient.on('error', (err: Error) => logger.error('❌ Redis error', { error: err.message }));
    redisClient.on('reconnecting', () => logger.warn('⚠️  Redis reconnecting...'));
    redisClient.on('end', () => logger.info('Redis connection closed'));
  }
  return redisClient;
}

export async function connectRedis(): Promise<void> {
  const client = getRedisClient();
  if (!client.isOpen) {
    await client.connect();
  }
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    logger.info('Redis disconnected');
  }
}
