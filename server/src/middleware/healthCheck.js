const mongoose = require('mongoose');
const { getRedisClient } = require('../config/redis');
const { getQueueStats } = require('../queues/orderQueue');
const logger = require('../utils/logger');

const checkMongoHealth = async () => {
  try {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    return {
      status: state === 1 ? 'healthy' : 'unhealthy',
      state: states[state] || 'unknown',
      latency: null,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
    };
  }
};

const checkRedisHealth = async () => {
  try {
    const redis = getRedisClient();
    const start = Date.now();
    await redis.ping();
    const latency = Date.now() - start;
    return {
      status: 'healthy',
      latency: `${latency}ms`,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
    };
  }
};

const checkQueueHealth = async () => {
  try {
    const stats = await getQueueStats();
    return {
      status: 'healthy',
      ...stats,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
    };
  }
};

const healthCheckHandler = async (req, res) => {
  const startTime = Date.now();

  try {
    const [mongo, redis, queue] = await Promise.all([
      checkMongoHealth(),
      checkRedisHealth(),
      checkQueueHealth(),
    ]);

    const isHealthy = mongo.status === 'healthy' && redis.status === 'healthy';
    const responseTime = Date.now() - startTime;

    const healthData = {
      success: isHealthy,
      status: isHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      services: {
        mongodb: mongo,
        redis: redis,
        queue: queue,
      },
      memory: {
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
      },
    };

    res.status(isHealthy ? 200 : 503).json(healthData);
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
};

const basicHealthHandler = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  healthCheckHandler,
  basicHealthHandler,
  checkMongoHealth,
  checkRedisHealth,
  checkQueueHealth,
};
