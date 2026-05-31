import { getRedisClient } from '../../config/redis';
import { logger } from '../../utils/logger';

export class RedisService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const client = getRedisClient();
      const data = await client.get(key);
      if (data !== null) {
        logger.info(`[CACHE HIT] key="${key}"`);
        return JSON.parse(data) as T;
      }
      logger.info(`[CACHE MISS] key="${key}"`);
      return null;
    } catch (error) {
      logger.error(`[CACHE ERROR] get key="${key}"`, { error });
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds = 60): Promise<void> {
    try {
      const client = getRedisClient();
      await client.setEx(key, ttlSeconds, JSON.stringify(value));
      logger.info(`[CACHE SET] key="${key}" ttl=${ttlSeconds}s`);
    } catch (error) {
      logger.error(`[CACHE ERROR] set key="${key}"`, { error });
    }
  }

  async del(key: string): Promise<void> {
    try {
      const client = getRedisClient();
      await client.del(key);
      logger.info(`[CACHE INVALIDATED] key="${key}"`);
    } catch (error) {
      logger.error(`[CACHE ERROR] del key="${key}"`, { error });
    }
  }

  async delPattern(pattern: string): Promise<void> {
    try {
      const client = getRedisClient();
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(keys);
        logger.info(`[CACHE INVALIDATED] pattern="${pattern}" (${keys.length} keys)`);
      }
    } catch (error) {
      logger.error(`[CACHE ERROR] delPattern="${pattern}"`, { error });
    }
  }
}

export const redisService = new RedisService();
