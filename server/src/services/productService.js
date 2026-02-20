const Product = require('../models/Product');
const { getRedisClient } = require('../config/redis');
const { REDIS_KEYS } = require('../config/constants');
const logger = require('../utils/logger');

/**
 * Get all products (with optional filter for active flash sales)
 */
const getAllProducts = async (flashSaleActiveOnly = false) => {
  try {
    const filter = {};

    if (flashSaleActiveOnly) {
      filter.flashSaleActive = true;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return products;
  } catch (error) {
    logger.error(`Get all products error: ${error.message}`);
    throw error;
  }
};

/**
 * Get product by ID
 */
const getProductById = async (productId) => {
  try {
    const product = await Product.findById(productId);

    if (!product) {
      throw new Error('Product not found');
    }

    return product;
  } catch (error) {
    logger.error(`Get product by ID error: ${error.message}`);
    throw error;
  }
};

/**
 * Create a new product
 */
const createProduct = async (productData) => {
  try {
    const product = await Product.create(productData);

    // Cache initial stock in Redis
    const redis = getRedisClient();
    await redis.setex(
      REDIS_KEYS.PRODUCT_STOCK(product._id.toString()),
      60,
      product.availableStock
    );

    logger.info(`Product created: ${product.name} (ID: ${product._id})`);
    return product;
  } catch (error) {
    logger.error(`Create product error: ${error.message}`);
    throw error;
  }
};

/**
 * Update flash sale status
 */
const updateFlashSale = async (productId, flashSaleData) => {
  try {
    const { flashSaleActive, flashSaleStart, flashSaleEnd } = flashSaleData;

    const product = await Product.findById(productId);

    if (!product) {
      throw new Error('Product not found');
    }

    // Update flash sale fields
    product.flashSaleActive = flashSaleActive;
    product.flashSaleStart = flashSaleStart || product.flashSaleStart;
    product.flashSaleEnd = flashSaleEnd || product.flashSaleEnd;

    await product.save();

    logger.info(`Flash sale updated for product: ${product.name} (Active: ${flashSaleActive})`);
    return product;
  } catch (error) {
    logger.error(`Update flash sale error: ${error.message}`);
    throw error;
  }
};

/**
 * Get product stock from Redis cache (with fallback to MongoDB)
 */
const getProductStock = async (productId) => {
  try {
    const redis = getRedisClient();
    const cacheKey = REDIS_KEYS.PRODUCT_STOCK(productId);

    // Try to get from cache
    const cachedStock = await redis.get(cacheKey);

    if (cachedStock !== null) {
      return parseInt(cachedStock, 10);
    }

    // Cache miss - get from database
    const product = await Product.findById(productId);

    if (!product) {
      throw new Error('Product not found');
    }

    // Update cache
    await redis.setex(cacheKey, 60, product.availableStock);

    return product.availableStock;
  } catch (error) {
    logger.error(`Get product stock error: ${error.message}`);
    throw error;
  }
};

/**
 * Update product stock cache in Redis
 */
const updateProductStockCache = async (productId, newStock) => {
  try {
    const redis = getRedisClient();
    const cacheKey = REDIS_KEYS.PRODUCT_STOCK(productId);

    await redis.setex(cacheKey, 60, newStock);

    logger.debug(`Stock cache updated for product ${productId}: ${newStock}`);
  } catch (error) {
    logger.error(`Update stock cache error: ${error.message}`);
    // Don't throw - cache update failure shouldn't break the flow
  }
};

/**
 * Invalidate product stock cache
 */
const invalidateProductStockCache = async (productId) => {
  try {
    const redis = getRedisClient();
    await redis.del(REDIS_KEYS.PRODUCT_STOCK(productId));

    logger.debug(`Stock cache invalidated for product ${productId}`);
  } catch (error) {
    logger.error(`Invalidate stock cache error: ${error.message}`);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateFlashSale,
  getProductStock,
  updateProductStockCache,
  invalidateProductStockCache,
};
