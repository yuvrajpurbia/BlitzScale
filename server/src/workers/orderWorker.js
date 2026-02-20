/**
 * Order Worker
 * Processes order jobs from the queue
 */

const { Worker } = require('bullmq');
const { getRedisClient } = require('../config/redis');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { executeWithLock } = require('../services/redisLockService');
const { updateProductStockCache } = require('../services/productService');
const { QUEUE_NAMES, WORKER_CONFIG } = require('../queues/queueConfig');
const { ORDER_STATUS } = require('../config/constants');
const logger = require('../utils/logger');

let orderWorker = null;

/**
 * Process a single order job
 * This is the main processing logic
 */
const processOrderJob = async (job) => {
  const { userId, productId, orderId } = job.data;

  logger.info(`Processing order job`, {
    jobId: job.id,
    orderId,
    userId,
    productId,
    attempt: job.attemptsMade + 1,
  });

  try {
    // Update order status to processing
    await Order.findByIdAndUpdate(orderId, {
      status: ORDER_STATUS.PROCESSING,
      updatedAt: new Date(),
    });

    // Update job progress
    await job.updateProgress(10);

    // Execute order processing with distributed lock
    const result = await executeWithLock(productId, async () => {
      // 1. Get product from database
      const product = await Product.findById(productId);

      if (!product) {
        throw new Error('Product not found');
      }

      await job.updateProgress(30);

      // 2. Validate flash sale is active
      if (!product.isFlashSaleActive()) {
        throw new Error('Flash sale is not active');
      }

      // 3. Check stock availability
      if (!product.hasStock(1)) {
        throw new Error('Product out of stock');
      }

      await job.updateProgress(50);

      // 4. Atomically decrement stock
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          availableStock: { $gte: 1 },
        },
        {
          $inc: { availableStock: -1 },
          $set: { updatedAt: new Date() },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      // 5. Verify update was successful
      if (!updatedProduct) {
        throw new Error('Product out of stock');
      }

      await job.updateProgress(70);

      // 6. Update order status to completed
      const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        {
          status: ORDER_STATUS.COMPLETED,
          updatedAt: new Date(),
        },
        { new: true }
      );

      await job.updateProgress(90);

      // 7. Update Redis stock cache
      await updateProductStockCache(productId, updatedProduct.availableStock);

      await job.updateProgress(100);

      logger.info(`Order completed successfully`, {
        orderId,
        productId,
        remainingStock: updatedProduct.availableStock,
      });

      return {
        success: true,
        orderId: updatedOrder._id,
        productId,
        remainingStock: updatedProduct.availableStock,
      };
    });

    return result;
  } catch (error) {
    logger.error(`Order processing failed`, {
      orderId,
      error: error.message,
      attempt: job.attemptsMade + 1,
      maxAttempts: job.opts.attempts,
    });

    // If this is the last attempt, mark order as failed
    if (job.attemptsMade + 1 >= job.opts.attempts) {
      await Order.findByIdAndUpdate(orderId, {
        status: ORDER_STATUS.FAILED,
        updatedAt: new Date(),
      });

      logger.error(`Order permanently failed after ${job.opts.attempts} attempts`, {
        orderId,
        error: error.message,
      });
    }

    // Re-throw to trigger retry or mark as failed
    throw error;
  }
};

/**
 * Initialize the order worker
 */
const initOrderWorker = () => {
  try {
    const connection = getRedisClient();

    orderWorker = new Worker(
      QUEUE_NAMES.ORDER_PROCESSING,
      processOrderJob,
      {
        connection,
        concurrency: WORKER_CONFIG.CONCURRENCY,
        lockDuration: WORKER_CONFIG.LOCK_DURATION,
        stalledInterval: WORKER_CONFIG.STALLED_INTERVAL,
        maxStalledCount: WORKER_CONFIG.MAX_STALLED_COUNT,
      }
    );

    // Worker event handlers
    orderWorker.on('completed', (job, result) => {
      logger.info(`Worker: Job ${job.id} completed`, { result });
    });

    orderWorker.on('failed', (job, error) => {
      logger.error(`Worker: Job ${job.id} failed`, {
        error: error.message,
        attemptsMade: job.attemptsMade,
      });
    });

    orderWorker.on('progress', (job, progress) => {
      logger.debug(`Worker: Job ${job.id} progress: ${progress}%`);
    });

    orderWorker.on('stalled', (jobId) => {
      logger.warn(`Worker: Job ${jobId} stalled`);
    });

    orderWorker.on('error', (error) => {
      logger.error(`Worker error: ${error.message}`);
    });

    orderWorker.on('ready', () => {
      logger.info('Order worker is ready and listening for jobs');
    });

    logger.info(`Order worker initialized with concurrency: ${WORKER_CONFIG.CONCURRENCY}`);

    return orderWorker;
  } catch (error) {
    logger.error(`Failed to initialize order worker: ${error.message}`);
    throw error;
  }
};

/**
 * Get the worker instance
 */
const getOrderWorker = () => {
  if (!orderWorker) {
    throw new Error('Order worker not initialized. Call initOrderWorker() first.');
  }
  return orderWorker;
};

/**
 * Close the worker gracefully
 */
const closeOrderWorker = async () => {
  try {
    if (orderWorker) {
      await orderWorker.close();
      logger.info('Order worker closed gracefully');
    }
  } catch (error) {
    logger.error(`Error closing order worker: ${error.message}`);
  }
};

/**
 * Pause the worker (stop processing new jobs)
 */
const pauseOrderWorker = async () => {
  try {
    if (orderWorker) {
      await orderWorker.pause();
      logger.info('Order worker paused');
    }
  } catch (error) {
    logger.error(`Error pausing order worker: ${error.message}`);
  }
};

/**
 * Resume the worker
 */
const resumeOrderWorker = async () => {
  try {
    if (orderWorker) {
      await orderWorker.resume();
      logger.info('Order worker resumed');
    }
  } catch (error) {
    logger.error(`Error resuming order worker: ${error.message}`);
  }
};

module.exports = {
  initOrderWorker,
  getOrderWorker,
  closeOrderWorker,
  pauseOrderWorker,
  resumeOrderWorker,
};
