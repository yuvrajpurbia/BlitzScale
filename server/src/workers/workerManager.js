/**
 * Worker Manager
 * Orchestrates all workers and queue lifecycle
 */

const { initOrderQueue, closeOrderQueue, getQueueStats } = require('../queues/orderQueue');
const {
  initOrderWorker,
  closeOrderWorker,
  pauseOrderWorker,
  resumeOrderWorker,
} = require('./orderWorker');
const logger = require('../utils/logger');

let isInitialized = false;

/**
 * Initialize all queues and workers
 */
const initializeWorkers = async () => {
  if (isInitialized) {
    logger.warn('Workers already initialized');
    return;
  }

  try {
    logger.info('Initializing queues and workers...');

    // Initialize queues first
    initOrderQueue();
    logger.info('Queues initialized');

    // Initialize workers
    initOrderWorker();
    logger.info('Workers initialized');

    isInitialized = true;
    logger.info('All queues and workers started successfully');
  } catch (error) {
    logger.error(`Failed to initialize workers: ${error.message}`);
    throw error;
  }
};

/**
 * Gracefully shutdown all queues and workers
 */
const shutdownWorkers = async () => {
  if (!isInitialized) {
    logger.warn('Workers not initialized, nothing to shutdown');
    return;
  }

  try {
    logger.info('Shutting down workers gracefully...');

    // Close workers first (let them finish current jobs)
    await closeOrderWorker();

    // Close queues
    await closeOrderQueue();

    isInitialized = false;
    logger.info('All queues and workers shut down successfully');
  } catch (error) {
    logger.error(`Error during worker shutdown: ${error.message}`);
  }
};

/**
 * Pause all workers (stop processing new jobs)
 */
const pauseAllWorkers = async () => {
  try {
    logger.info('Pausing all workers...');
    await pauseOrderWorker();
    logger.info('All workers paused');
  } catch (error) {
    logger.error(`Error pausing workers: ${error.message}`);
  }
};

/**
 * Resume all workers
 */
const resumeAllWorkers = async () => {
  try {
    logger.info('Resuming all workers...');
    await resumeOrderWorker();
    logger.info('All workers resumed');
  } catch (error) {
    logger.error(`Error resuming workers: ${error.message}`);
  }
};

/**
 * Get health status of all queues and workers
 */
const getWorkersHealth = async () => {
  try {
    const orderQueueStats = await getQueueStats();

    return {
      initialized: isInitialized,
      queues: {
        orderProcessing: orderQueueStats,
      },
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    logger.error(`Error getting workers health: ${error.message}`);
    return {
      initialized: isInitialized,
      error: error.message,
      timestamp: new Date().toISOString(),
    };
  }
};

/**
 * Check if workers are initialized
 */
const areWorkersInitialized = () => {
  return isInitialized;
};

module.exports = {
  initializeWorkers,
  shutdownWorkers,
  pauseAllWorkers,
  resumeAllWorkers,
  getWorkersHealth,
  areWorkersInitialized,
};
