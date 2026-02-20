const productService = require('../services/productService');
const { successResponse, errorResponse } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Get all products
 * GET /api/products?flashSaleActive=true
 */
const getAllProducts = async (req, res, next) => {
  try {
    const flashSaleActiveOnly = req.query.flashSaleActive === 'true';

    const products = await productService.getAllProducts(flashSaleActiveOnly);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Products retrieved successfully',
      products
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get product by ID
 * GET /api/products/:id
 */
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await productService.getProductById(id);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      'Product retrieved successfully',
      product
    );
  } catch (error) {
    if (error.message === 'Product not found') {
      return errorResponse(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.PRODUCT.NOT_FOUND
      );
    }
    next(error);
  }
};

/**
 * Create a new product (Admin only)
 * POST /api/products
 */
const createProduct = async (req, res, next) => {
  try {
    const productData = req.body;

    const product = await productService.createProduct(productData);

    return successResponse(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.PRODUCT.CREATED,
      product
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update flash sale (Admin only)
 * PATCH /api/products/:id/flash-sale
 */
const updateFlashSale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const flashSaleData = req.body;

    const product = await productService.updateFlashSale(id, flashSaleData);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      MESSAGES.PRODUCT.FLASH_SALE_ACTIVATED,
      product
    );
  } catch (error) {
    if (error.message === 'Product not found') {
      return errorResponse(
        res,
        HTTP_STATUS.NOT_FOUND,
        MESSAGES.PRODUCT.NOT_FOUND
      );
    }
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateFlashSale,
};
