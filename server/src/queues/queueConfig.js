/**
 * Queue Configuration
 * Centralized configuration for all BullMQ queues
 */

module.exports = {
  // Queue names
  QUEUE_NAMES: {
    ORDER_PROCESSING: 'order-processing',
  },

  // Job types
  JOB_TYPES: {
    PROCESS_ORDER: 'process-order',
  },

  // Retry configuration
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 3,
    BACKOFF: {
      TYPE: 'exponential',
      DELAY: 1000, // Initial delay in ms (1 second)
    },
  },

  // Job options
  DEFAULT_JOB_OPTIONS: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: {
      count: 100, // Keep last 100 completed jobs
      age: 3600,  // Remove jobs older than 1 hour
    },
    removeOnFail: {
      count: 500, // Keep last 500 failed jobs
      age: 86400, // Remove failed jobs older than 24 hours
    },
  },

  // Worker configuration
  WORKER_CONFIG: {
    CONCURRENCY: 5, // Process 5 jobs simultaneously per worker
    LOCK_DURATION: 30000, // Job lock duration (30 seconds)
    STALLED_INTERVAL: 30000, // Check for stalled jobs every 30 seconds
    MAX_STALLED_COUNT: 1, // Max times a job can be stalled before failing
  },

  // Queue event types
  QUEUE_EVENTS: {
    COMPLETED: 'completed',
    FAILED: 'failed',
    PROGRESS: 'progress',
    ACTIVE: 'active',
    WAITING: 'waiting',
    STALLED: 'stalled',
    DELAYED: 'delayed',
  },
};
