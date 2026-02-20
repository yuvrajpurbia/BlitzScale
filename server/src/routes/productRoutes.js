const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @route   GET /api/products
 * @desc    Get all products (with optional filter)
 * @access  Public
 */
router.get('/', productController.getAllProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Public
 */
router.get('/:id', productController.getProductById);

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Admin only
 */
router.post(
  '/',
  authenticate,
  isAdmin,
  validate(schemas.createProduct),
  productController.createProduct
);

/**
 * @route   PATCH /api/products/:id/flash-sale
 * @desc    Update flash sale status
 * @access  Admin only
 */
router.patch(
  '/:id/flash-sale',
  authenticate,
  isAdmin,
  validate(schemas.updateFlashSale),
  productController.updateFlashSale
);

module.exports = router;
