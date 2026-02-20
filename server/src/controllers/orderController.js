const orderService = require('../services/orderService');
const { successResponse, errorResponse } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Create an order (Buy product)
 * POST /api/orders/buy
 * Phase 2: Order is queued for async processing
 */
const createOrder = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const userId = req.user.userId;

    const result = await orderService.createOrder(userId, productId);

    // Return 202 Accepted for async processing
    return successResponse(
      res,
      HTTP_STATUS.CREATED,
      'Order placed successfully. Processing in background.',
      result
    );
  } catch (error) {
    // Handle specific errors
    if (error.message === 'Product not found') {
      return errorResponse(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.PRODUCT.NOT_FOUND
      );
    }

    if (error.message === 'Product out of stock') {
      return errorResponse(
        res,
        HTTP_STATUS.CONFLICT,
        MESSAGES.PRODUCT.OUT_OF_STOCK
      );
    }

    if (error.message === 'Flash sale is not active') {
      return errorResponse(
        res,
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.PRODUCT.FLASH_SALE_INACTIVE
      );
    }

    if (error.message.includes('Unable to acquire lock')) {
      return errorResponse(
        res,
        HTTP_STATUS.SERVICE_UNAVAILABLE,
        MESSAGES.ORDER.HIGH_TRAFFIC
      );
    }

    // Generic error
    next(error);
  }
};

/**
 * Get order status with queue info
 * GET /api/orders/:id/status
 * Phase 2: Returns order status + queue job progress
 */
const getOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const isAdmin = req.user.role === 'admin';

    // First check if order belongs to user (unless admin)
    const order = await orderService.getOrderById(id, isAdmin ? null : userId);

    // Get detailed status with queue info
    const status = await orderService.getOrderStatus(id);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Order status retrieved successfully',
      status
    );
  } catch (error) {
    if (error.message === 'Order not found') {
      return errorResponse(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Order not found'
      );
    }
    next(error);
  }
};

/**
 * Get queue statistics (Admin only)
 * GET /api/orders/queue/stats
 */
const getQueueStats = async (req, res, next) => {
  try {
    const stats = await orderService.getOrderQueueStats();

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Queue statistics retrieved successfully',
      stats
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's orders
 * GET /api/orders/my-orders
 */
const getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const orders = await orderService.getUserOrders(userId, limit, offset);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Orders retrieved successfully',
      orders
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get order by ID
 * GET /api/orders/:id
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const isAdmin = req.user.role === 'admin';

    // Admins can see any order, users can only see their own
    const order = await orderService.getOrderById(id, isAdmin ? null : userId);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Order retrieved successfully',
      order
    );
  } catch (error) {
    if (error.message === 'Order not found') {
      return errorResponse(
        res,
        HTTP_STATUS.NOT_FOUND,
        'Order not found'
      );
    }
    next(error);
  }
};

/**
 * Get all orders (Admin only)
 * GET /api/orders
 */
const getAllOrders = async (req, res, next) => {
  try {
    const filters = {
      status: req.query.status,
      productId: req.query.productId,
    };

    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const result = await orderService.getAllOrders(filters, limit, offset);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Orders retrieved successfully',
      result
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrderStatus,
  getQueueStats,
  getUserOrders,
  getOrderById,
  getAllOrders,
};
