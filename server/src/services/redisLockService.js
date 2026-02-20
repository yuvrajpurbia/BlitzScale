const { getRedisClient } = require('../config/redis');
const { REDIS_KEYS, LOCK_TTL, LOCK_MAX_RETRIES, LOCK_RETRY_DELAY } = require('../config/constants');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('crypto');

/**
 * Generate a unique worker ID for this process
 */
const generateWorkerId = () => {
  return `worker-${process.pid}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Acquire a distributed lock for a product
 * @param {string} productId - The product ID to lock
 * @param {number} ttl - Time to live in seconds (default: 5)
 * @returns {Promise<string|null>} - Returns workerId if lock acquired, null otherwise
 */
const acquireLock = async (productId, ttl = LOCK_TTL) => {
  try {
    const redis = getRedisClient();
    const lockKey = REDIS_KEYS.PRODUCT_LOCK(productId);
    const workerId = generateWorkerId();

    // SET NX EX - Set if not exists with expiry
    const result = await redis.set(lockKey, workerId, 'EX', ttl, 'NX');

    if (result === 'OK') {
      logger.debug(`Lock acquired for product ${productId} by ${workerId}`);
      return workerId;
    }

    return null;
  } catch (error) {
    logger.error(`Acquire lock error: ${error.message}`);
    throw error;
  }
};

/**
 * Release a distributed lock
 * @param {string} productId - The product ID to unlock
 * @param {string} workerId - The worker ID that acquired the lock
 * @returns {Promise<boolean>} - True if lock released, false otherwise
 */
const releaseLock = async (productId, workerId) => {
  try {
    const redis = getRedisClient();
    const lockKey = REDIS_KEYS.PRODUCT_LOCK(productId);

    // Lua script to ensure we only delete the lock if we own it
    const luaScript = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;

    const result = await redis.eval(luaScript, 1, lockKey, workerId);

    if (result === 1) {
      logger.debug(`Lock released for product ${productId} by ${workerId}`);
      return true;
    }

    logger.warn(`Failed to release lock for product ${productId} - lock not owned by ${workerId}`);
    return false;
  } catch (error) {
    logger.error(`Release lock error: ${error.message}`);
    throw error;
  }
};

/**
 * Sleep helper function
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Execute a callback with retry logic for lock acquisition
 * @param {string} productId - The product ID to lock
 * @param {Function} callback - Async function to execute with lock
 * @param {number} maxRetries - Maximum number of retry attempts
 * @returns {Promise<any>} - Result from callback
 */
const executeWithLock = async (productId, callback, maxRetries = LOCK_MAX_RETRIES) => {
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let workerId = null;

    try {
      // Try to acquire lock
      workerId = await acquireLock(productId);

      if (!workerId) {
        logger.debug(`Lock acquisition failed for product ${productId}, attempt ${attempt}/${maxRetries}`);

        if (attempt < maxRetries) {
          await sleep(LOCK_RETRY_DELAY * attempt); // Exponential backoff
          continue;
        } else {
          throw new Error('Unable to acquire lock after maximum retries');
        }
      }

      // Lock acquired - execute callback
      logger.debug(`Executing callback with lock for product ${productId}`);
      const result = await callback();

      // Release lock
      await releaseLock(productId, workerId);

      return result;
    } catch (error) {
      lastError = error;

      // Ensure lock is released even if callback fails
      if (workerId) {
        try {
          await releaseLock(productId, workerId);
        } catch (releaseError) {
          logger.error(`Failed to release lock after error: ${releaseError.message}`);
        }
      }

      // If it's a lock acquisition error and we have retries left, continue
      if (error.message.includes('Unable to acquire lock') && attempt < maxRetries) {
        await sleep(LOCK_RETRY_DELAY * attempt);
        continue;
      }

      // For other errors, throw immediately
      throw error;
    }
  }

  // If we exhausted all retries
  throw lastError || new Error('Lock acquisition failed');
};

/**
 * Check if a lock exists for a product
 * @param {string} productId - The product ID to check
 * @returns {Promise<boolean>} - True if locked, false otherwise
 */
const isLocked = async (productId) => {
  try {
    const redis = getRedisClient();
    const lockKey = REDIS_KEYS.PRODUCT_LOCK(productId);

    const exists = await redis.exists(lockKey);
    return exists === 1;
  } catch (error) {
    logger.error(`Check lock error: ${error.message}`);
    throw error;
  }
};

module.exports = {
  acquireLock,
  releaseLock,
  executeWithLock,
  isLocked,
};
