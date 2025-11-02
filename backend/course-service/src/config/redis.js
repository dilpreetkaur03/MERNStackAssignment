const redis = require('redis');

/**
 * Redis client configuration for caching
 */
let redisClient = null;
let isRedisConnected = false;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.log('❌ Redis max reconnection attempts reached');
            return new Error('Max reconnection attempts reached');
          }
          return retries * 100;
        },
      },
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis Client Error:', err.message);
      isRedisConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('🔄 Redis connecting...');
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis connected and ready');
      isRedisConnected = true;
    });

    redisClient.on('end', () => {
      console.log('⚠️  Redis connection closed');
      isRedisConnected = false;
    });

    await redisClient.connect();
  } catch (error) {
    console.error('❌ Failed to connect to Redis:', error.message);
    console.log('⚠️  Continuing without Redis - caching will be disabled');
    isRedisConnected = false;
  }
};

/**
 * Get data from Redis cache
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} - Cached data or null
 */
const getCache = async (key) => {
  if (!isRedisConnected || !redisClient) return null;

  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error.message);
    return null;
  }
};

/**
 * Set data in Redis cache
 * @param {string} key - Cache key
 * @param {any} value - Data to cache
 * @param {number} expireSeconds - Expiration time in seconds (default: 3600 = 1 hour)
 */
const setCache = async (key, value, expireSeconds = 3600) => {
  if (!isRedisConnected || !redisClient) return;

  try {
    await redisClient.setEx(key, expireSeconds, JSON.stringify(value));
  } catch (error) {
    console.error('Redis SET error:', error.message);
  }
};

/**
 * Delete data from Redis cache
 * @param {string} key - Cache key
 */
const deleteCache = async (key) => {
  if (!isRedisConnected || !redisClient) return;

  try {
    await redisClient.del(key);
  } catch (error) {
    console.error('Redis DELETE error:', error.message);
  }
};

/**
 * Delete all cache entries matching a pattern
 * @param {string} pattern - Pattern to match (e.g., 'courses:*')
 */
const deleteCachePattern = async (pattern) => {
  if (!isRedisConnected || !redisClient) return;

  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (error) {
    console.error('Redis DELETE PATTERN error:', error.message);
  }
};

module.exports = {
  connectRedis,
  getCache,
  setCache,
  deleteCache,
  deleteCachePattern,
  getRedisClient: () => redisClient,
  isRedisConnected: () => isRedisConnected,
};

