const Order = require('../models/Order');
const Product = require('../models/Product');
const { addOrderJob, getJobStatus, getQueueStats } = require('../queues/orderQueue');
const { ORDER_STATUS } = require('../config/constants');
const logger = require('../utils/logger');

/**
 * Create an order (Phase 2: Queue-based async processing)
 * Order is created as 'pending' and added to queue for processing
 */
const createOrder = async (userId, productId) => {
  logger.info(`Order creation initiated - User: ${userId}, Product: ${productId}`);

  // 1. Quick validation (no lock needed - just to fail fast)
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error('Product not found');
  }

  // 2. Validate flash sale is active
  if (!product.isFlashSaleActive()) {
    throw new Error('Flash sale is not active');
  }

  // 3. Quick stock check (actual check happens in worker with lock)
  if (!product.hasStock(1)) {
    throw new Error('Product out of stock');
  }

  // 4. Create order with 'pending' status
  const order = await Order.create({
    userId,
    productId,
    quantity: 1,
    price: product.price,
    status: ORDER_STATUS.PENDING, // Pending until worker processes it
  });

  logger.info(`Order created with pending status - Order ID: ${order._id}`);

  // 5. Add job to queue for processing
  await addOrderJob({
    userId: userId.toString(),
    productId: productId.toString(),
    orderId: order._id.toString(),
  });

  logger.info(`Order job added to queue - Order ID: ${order._id}`);

  // 6. Return immediately with pending status
  return {
    orderId: order._id,
    productId: product._id,
    productName: product.name,
    price: order.price,
    status: ORDER_STATUS.PENDING,
    message: 'Order queued for processing. Check status for updates.',
  };
};

/**
 * Get order status with queue job info
 */
const getOrderStatus = async (orderId) => {
  try {
    // Get order from database
    const order = await Order.findById(orderId)
      .populate('productId', 'name price');

    if (!order) {
      throw new Error('Order not found');
    }

    // Get job status from queue (if still in queue)
    let jobInfo = null;
    if (order.status === ORDER_STATUS.PENDING || order.status === ORDER_STATUS.PROCESSING) {
      jobInfo = await getJobStatus(orderId);
    }

    return {
      orderId: order._id,
      status: order.status,
      product: order.productId,
      price: order.price,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      jobInfo: jobInfo ? {
        state: jobInfo.state,
        progress: jobInfo.progress,
        attemptsMade: jobInfo.attemptsMade,
      } : null,
    };
  } catch (error) {
    logger.error(`Get order status error: ${error.message}`);
    throw error;
  }
};

/**
 * Get queue statistics
 */
const getOrderQueueStats = async () => {
  try {
    return await getQueueStats();
  } catch (error) {
    logger.error(`Get queue stats error: ${error.message}`);
    throw error;
  }
};

/**
 * Get orders for a specific user
 */
const getUserOrders = async (userId, limit = 20, offset = 0) => {
  try {
    const orders = await Order.find({ userId })
      .populate('productId', 'name price')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    return orders;
  } catch (error) {
    logger.error(`Get user orders error: ${error.message}`);
    throw error;
  }
};

/**
 * Get order by ID
 */
const getOrderById = async (orderId, userId = null) => {
  try {
    const query = { _id: orderId };

    // If userId provided, ensure order belongs to user
    if (userId) {
      query.userId = userId;
    }

    const order = await Order.findOne(query).populate('productId', 'name price');

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  } catch (error) {
    logger.error(`Get order by ID error: ${error.message}`);
    throw error;
  }
};

/**
 * Get all orders (Admin only)
 */
const getAllOrders = async (filters = {}, limit = 50, offset = 0) => {
  try {
    const query = {};

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.productId) {
      query.productId = filters.productId;
    }

    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .populate('productId', 'name price')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Order.countDocuments(query);

    return {
      orders,
      total,
      limit,
      offset,
    };
  } catch (error) {
    logger.error(`Get all orders error: ${error.message}`);
    throw error;
  }
};

module.exports = {
  createOrder,
  getOrderStatus,
  getOrderQueueStats,
  getUserOrders,
  getOrderById,
  getAllOrders,
};
