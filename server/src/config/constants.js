module.exports = {
  // User roles
  USER_ROLES: {
    CUSTOMER: 'customer',
    ADMIN: 'admin',
  },

  // Order status
  ORDER_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
  },

  // Redis keys
  REDIS_KEYS: {
    PRODUCT_LOCK: (productId) => `lock:product:${productId}`,
    PRODUCT_STOCK: (productId) => `stock:product:${productId}`,
  },

  // Lock settings
  LOCK_TTL: 5, // seconds
  LOCK_MAX_RETRIES: 3,
  LOCK_RETRY_DELAY: 50, // milliseconds

  // HTTP status codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    SERVICE_UNAVAILABLE: 503,
    INTERNAL_SERVER_ERROR: 500,
  },

  // Response messages
  MESSAGES: {
    AUTH: {
      REGISTER_SUCCESS: 'User registered successfully',
      LOGIN_SUCCESS: 'Login successful',
      INVALID_CREDENTIALS: 'Invalid email or password',
      EMAIL_EXISTS: 'Email already registered',
      UNAUTHORIZED: 'Unauthorized access',
      FORBIDDEN: 'Insufficient permissions',
    },
    PRODUCT: {
      CREATED: 'Product created successfully',
      UPDATED: 'Product updated successfully',
      NOT_FOUND: 'Product not found',
      OUT_OF_STOCK: 'Product out of stock',
      FLASH_SALE_INACTIVE: 'Flash sale is not active',
      FLASH_SALE_ACTIVATED: 'Flash sale activated',
    },
    ORDER: {
      SUCCESS: 'Order placed successfully',
      FAILED: 'Order processing failed',
      HIGH_TRAFFIC: 'High traffic detected. Please retry',
      LOCK_TIMEOUT: 'Unable to acquire lock. Please try again',
    },
  },
};
