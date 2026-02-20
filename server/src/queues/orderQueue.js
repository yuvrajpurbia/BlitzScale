/**
 * Order Processing Queue
 * Handles async order processing using BullMQ
 */

const { Queue, QueueEvents } = require('bullmq');
const { getRedisClient } = require('../config/redis');
const { QUEUE_NAMES, DEFAULT_JOB_OPTIONS } = require('./queueConfig');
const logger = require('../utils/logger');

let orderQueue = null;
let queueEvents = null;

/**
 * Initialize the order processing queue
 */
const initOrderQueue = () => {
  try {
    const connection = getRedisClient();

    // Create the queue
    orderQueue = new Queue(QUEUE_NAMES.ORDER_PROCESSING, {
      connection,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    });

    // Create queue events listener for monitoring
    queueEvents = new QueueEvents(QUEUE_NAMES.ORDER_PROCESSING, {
      connection,
    });

    // Queue event handlers
    queueEvents.on('completed', ({ jobId, returnvalue }) => {
      logger.info(`Job ${jobId} completed successfully`, { returnvalue });
    });

    queueEvents.on('failed', ({ jobId, failedReason }) => {
      logger.error(`Job ${jobId} failed: ${failedReason}`);
    });

    queueEvents.on('progress', ({ jobId, data }) => {
      logger.debug(`Job ${jobId} progress: ${data}%`);
    });

    queueEvents.on('stalled', ({ jobId }) => {
      logger.warn(`Job ${jobId} stalled - will be re-processed`);
    });

    queueEvents.on('delayed', ({ jobId, delay }) => {
      logger.info(`Job ${jobId} delayed for ${delay}ms`);
    });

    logger.info(`Order queue initialized: ${QUEUE_NAMES.ORDER_PROCESSING}`);

    return orderQueue;
  } catch (error) {
    logger.error(`Failed to initialize order queue: ${error.message}`);
    throw error;
  }
};

/**
 * Get the order queue instance
 */
const getOrderQueue = () => {
  if (!orderQueue) {
    throw new Error('Order queue not initialized. Call initOrderQueue() first.');
  }
  return orderQueue;
};

/**
 * Add an order job to the queue
 * @param {Object} orderData - { userId, productId, orderId }
 * @param {Object} options - Optional job options
 */
const addOrderJob = async (orderData, options = {}) => {
  try {
    const queue = getOrderQueue();

    const job = await queue.add('process-order', orderData, {
      ...DEFAULT_JOB_OPTIONS,
      ...options,
      jobId: orderData.orderId.toString(), // Use orderId as job ID for easy lookup
    });

    logger.info(`Order job added to queue`, {
      jobId: job.id,
      orderId: orderData.orderId,
      userId: orderData.userId,
      productId: orderData.productId,
    });

    return job;
  } catch (error) {
    logger.error(`Failed to add order job to queue: ${error.message}`);
    throw error;
  }
};

/**
 * Get job status by order ID
 * @param {string} orderId - The order ID
 */
const getJobStatus = async (orderId) => {
  try {
    const queue = getOrderQueue();
    const job = await queue.getJob(orderId.toString());

    if (!job) {
      return null;
    }

    const state = await job.getState();

    return {
      jobId: job.id,
      state,
      progress: job.progress,
      attemptsMade: job.attemptsMade,
      data: job.data,
      failedReason: job.failedReason,
      finishedOn: job.finishedOn,
      processedOn: job.processedOn,
    };
  } catch (error) {
    logger.error(`Failed to get job status: ${error.message}`);
    throw error;
  }
};

/**
 * Get queue statistics
 */
const getQueueStats = async () => {
  try {
    const queue = getOrderQueue();

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
      queue.getDelayedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + delayed,
    };
  } catch (error) {
    logger.error(`Failed to get queue stats: ${error.message}`);
    throw error;
  }
};

/**
 * Close the queue gracefully
 */
const closeOrderQueue = async () => {
  try {
    if (queueEvents) {
      await queueEvents.close();
    }
    if (orderQueue) {
      await orderQueue.close();
    }
    logger.info('Order queue closed');
  } catch (error) {
    logger.error(`Error closing order queue: ${error.message}`);
  }
};

module.exports = {
  initOrderQueue,
  getOrderQueue,
  addOrderJob,
  getJobStatus,
  getQueueStats,
  closeOrderQueue,
};
