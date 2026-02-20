export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
};

export const STATUS_COLORS = {
  pending: 'yellow',
  processing: 'blue',
  completed: 'green',
  failed: 'red',
  cancelled: 'gray',
};

export const POLLING_INTERVALS = {
  ORDER_STATUS: 2000,    // 2 seconds
  QUEUE_STATS: 3000,     // 3 seconds
  STOCK_UPDATE: 5000,    // 5 seconds
};
