const { getRedisClient } = require('../database/redis');
const logger = require('../../utils/logger');

class CacheService {
  async get(key) {
    try {
      const redis = getRedisClient();
      return await redis.get(key);
    } catch (error) {
      logger.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, ttl = 3600) {
    try {
      const redis = getRedisClient();
      await redis.setex(key, ttl, value);
    } catch (error) {
      logger.error('Cache set error:', error);
    }
  }

  async delete(key) {
    try {
      const redis = getRedisClient();
      await redis.del(key);
    } catch (error) {
      logger.error('Cache delete error:', error);
    }
  }

  async exists(key) {
    try {
      const redis = getRedisClient();
      return await redis.exists(key);
    } catch (error) {
      logger.error('Cache exists error:', error);
      return false;
    }
  }
}

module.exports = new CacheService();