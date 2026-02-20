/**
 * Artillery Helper Functions for BlitzScale Load Testing
 * Artillery v2 compatible
 */

const crypto = require('crypto');

/**
 * Generate a unique user for each virtual user
 * beforeRequest hook
 */
function generateUser(requestParams, context, ee, next) {
  const uniqueId = crypto.randomBytes(8).toString('hex');
  const timestamp = Date.now();

  context.vars = context.vars || {};
  context.vars.userEmail = `loadtest_${uniqueId}_${timestamp}@test.com`;
  context.vars.userPassword = 'LoadTest123!';
  context.vars.userName = `LoadUser_${uniqueId}`;

  return next();
}

/**
 * Extract and store JWT token from response
 * afterResponse hook
 */
function extractToken(requestParams, response, context, ee, next) {
  try {
    const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
    if (body && body.data && body.data.token) {
      context.vars.authToken = body.data.token;
      context.vars.userId = body.data.userId;
      ee.emit('counter', 'users.authenticated', 1);
    }
  } catch (e) {
    ee.emit('counter', 'users.auth_parse_error', 1);
  }
  return next();
}

/**
 * Set authorization header with JWT token
 * beforeRequest hook
 */
function setAuthHeader(requestParams, context, ee, next) {
  if (context.vars && context.vars.authToken) {
    requestParams.headers = requestParams.headers || {};
    requestParams.headers['Authorization'] = `Bearer ${context.vars.authToken}`;
  }
  return next();
}

/**
 * Prepare purchase request with product ID
 * beforeRequest hook
 */
function preparePurchase(requestParams, context, ee, next) {
  const productId = context.vars.targetProductId || process.env.TEST_PRODUCT_ID;

  if (!productId) {
    ee.emit('counter', 'orders.no_product_id', 1);
    return next(new Error('Missing product ID'));
  }

  requestParams.json = { productId: productId };

  if (context.vars && context.vars.authToken) {
    requestParams.headers = requestParams.headers || {};
    requestParams.headers['Authorization'] = `Bearer ${context.vars.authToken}`;
  }

  return next();
}

/**
 * Handle purchase response and track metrics
 * afterResponse hook
 */
function handlePurchaseResponse(requestParams, response, context, ee, next) {
  try {
    const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;

    if (response.statusCode === 200 && body.success) {
      ee.emit('counter', 'orders.success', 1);
      context.vars.orderId = body.data.orderId;
    } else if (body.message === 'Out of stock') {
      ee.emit('counter', 'orders.out_of_stock', 1);
    } else if (body.message === 'Flash sale is not active') {
      ee.emit('counter', 'orders.sale_not_active', 1);
    } else {
      ee.emit('counter', 'orders.failed', 1);
    }
  } catch (e) {
    ee.emit('counter', 'orders.parse_error', 1);
  }
  return next();
}

/**
 * Extract product ID from products list response
 * afterResponse hook
 */
function extractProductId(requestParams, response, context, ee, next) {
  try {
    const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;

    if (body && body.data && body.data.length > 0) {
      const flashSaleProduct = body.data.find(p => p.flashSaleActive);
      if (flashSaleProduct) {
        context.vars.targetProductId = flashSaleProduct._id;
        ee.emit('counter', 'products.flash_sale_found', 1);
      } else {
        context.vars.targetProductId = body.data[0]._id;
        ee.emit('counter', 'products.using_first', 1);
      }
    } else {
      ee.emit('counter', 'products.none_found', 1);
    }
  } catch (e) {
    ee.emit('counter', 'products.parse_error', 1);
  }
  return next();
}

/**
 * Check order status response
 * afterResponse hook
 */
function checkOrderStatus(requestParams, response, context, ee, next) {
  try {
    const body = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;

    if (body && body.data) {
      const status = body.data.status;
      ee.emit('counter', `orders.status.${status}`, 1);
      if (status === 'completed') {
        context.vars.orderCompleted = true;
      }
    }
  } catch (e) {
    // Ignore parse errors
  }
  return next();
}

/**
 * Log response for debugging
 * afterResponse hook
 */
function logResponse(requestParams, response, context, ee, next) {
  console.log(`[${response.statusCode}] ${JSON.stringify(response.body).substring(0, 200)}`);
  return next();
}

module.exports = {
  generateUser,
  extractToken,
  setAuthHeader,
  preparePurchase,
  handlePurchaseResponse,
  extractProductId,
  checkOrderStatus,
  logResponse
};
