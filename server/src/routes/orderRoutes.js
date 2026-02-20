const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @route   POST /api/orders/buy
 * @desc    Create an order (purchase product) - Queued for async processing
 * @access  Authenticated users
 */
router.post(
  '/buy',
  authenticate,
  validate(schemas.createOrder),
  orderController.createOrder
);

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get current user's orders
 * @access  Authenticated users
 */
router.get('/my-orders', authenticate, orderController.getUserOrders);

/**
 * @route   GET /api/orders/queue/stats
 * @desc    Get queue statistics (waiting, active, completed, failed jobs)
 * @access  Admin only
 */
router.get('/queue/stats', authenticate, isAdmin, orderController.getQueueStats);

/**
 * @route   GET /api/orders/:id/status
 * @desc    Get order status with queue job progress
 * @access  Authenticated users (own orders) or Admin (any order)
 */
router.get('/:id/status', authenticate, orderController.getOrderStatus);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  Authenticated users (own orders) or Admin (any order)
 */
router.get('/:id', authenticate, orderController.getOrderById);

/**
 * @route   GET /api/orders
 * @desc    Get all orders with filters
 * @access  Admin only
 */
router.get('/', authenticate, isAdmin, orderController.getAllOrders);

module.exports = router;
