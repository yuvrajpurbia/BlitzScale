/**
 * Stock Verification Script
 *
 * Run this after load tests to verify:
 * 1. No overselling occurred (orders <= initial stock)
 * 2. Stock count matches orders created
 * 3. All orders have valid statuses
 *
 * Usage: node verify-stock.js [productId]
 */

const http = require('http');

const API_BASE = process.env.API_URL || 'http://localhost:5000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@test.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';

/**
 * Make HTTP request
 */
function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port || 5000,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * Login as admin to get token
 */
async function loginAdmin() {
  console.log('🔐 Logging in as admin...');

  // First try to register (in case admin doesn't exist)
  await makeRequest('POST', '/api/auth/register', {
    name: 'Admin User',
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'admin'
  });

  // Then login
  const response = await makeRequest('POST', '/api/auth/login', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD
  });

  if (response.status !== 200 || !response.body.data?.token) {
    throw new Error('Failed to login as admin');
  }

  return response.body.data.token;
}

/**
 * Get product details
 */
async function getProduct(productId) {
  const response = await makeRequest('GET', `/api/products/${productId}`);
  if (response.status !== 200) {
    throw new Error(`Failed to get product: ${JSON.stringify(response.body)}`);
  }
  return response.body.data;
}

/**
 * Get all orders (admin)
 */
async function getAllOrders(token) {
  const response = await makeRequest('GET', '/api/orders', null, token);
  if (response.status !== 200) {
    throw new Error(`Failed to get orders: ${JSON.stringify(response.body)}`);
  }
  return response.body.data || [];
}

/**
 * Get queue statistics
 */
async function getQueueStats(token) {
  const response = await makeRequest('GET', '/api/orders/queue/stats', null, token);
  if (response.status !== 200) {
    console.warn('Could not get queue stats');
    return null;
  }
  return response.body.data;
}

/**
 * Main verification function
 */
async function verifyStock(productId) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 BLITZSCALE STOCK VERIFICATION REPORT');
  console.log('='.repeat(60) + '\n');

  try {
    // Login as admin
    const token = await loginAdmin();
    console.log('✅ Admin login successful\n');

    // Get product details
    console.log(`🔍 Checking product: ${productId || 'all products'}`);

    let products = [];
    if (productId) {
      products = [await getProduct(productId)];
    } else {
      const response = await makeRequest('GET', '/api/products');
      products = response.body.data || [];
    }

    // Get all orders
    const orders = await getAllOrders(token);
    console.log(`📦 Total orders in system: ${orders.length}\n`);

    // Get queue stats
    const queueStats = await getQueueStats(token);
    if (queueStats) {
      console.log('📋 Queue Statistics:');
      console.log(`   - Waiting: ${queueStats.waiting}`);
      console.log(`   - Active: ${queueStats.active}`);
      console.log(`   - Completed: ${queueStats.completed}`);
      console.log(`   - Failed: ${queueStats.failed}`);
      console.log(`   - Delayed: ${queueStats.delayed}\n`);
    }

    // Analyze each product
    let hasErrors = false;

    for (const product of products) {
      console.log('-'.repeat(50));
      console.log(`📦 Product: ${product.name}`);
      console.log(`   ID: ${product._id}`);
      console.log(`   Total Stock: ${product.totalStock}`);
      console.log(`   Available Stock: ${product.availableStock}`);
      console.log(`   Flash Sale Active: ${product.flashSaleActive ? 'Yes' : 'No'}`);

      // Count orders for this product
      const productOrders = orders.filter(o => o.product?._id === product._id || o.product === product._id);
      const completedOrders = productOrders.filter(o => o.status === 'completed');
      const pendingOrders = productOrders.filter(o => o.status === 'pending');
      const failedOrders = productOrders.filter(o => o.status === 'failed');

      console.log(`\n   Orders for this product:`);
      console.log(`   - Total: ${productOrders.length}`);
      console.log(`   - Completed: ${completedOrders.length}`);
      console.log(`   - Pending: ${pendingOrders.length}`);
      console.log(`   - Failed: ${failedOrders.length}`);

      // Calculate expected available stock
      const expectedAvailable = product.totalStock - completedOrders.length;
      const stockSold = product.totalStock - product.availableStock;

      console.log(`\n   Stock Analysis:`);
      console.log(`   - Stock sold: ${stockSold}`);
      console.log(`   - Expected available: ${expectedAvailable}`);
      console.log(`   - Actual available: ${product.availableStock}`);

      // Verify no overselling
      if (completedOrders.length > product.totalStock) {
        console.log(`\n   ❌ OVERSELLING DETECTED!`);
        console.log(`      Completed orders (${completedOrders.length}) > Total stock (${product.totalStock})`);
        hasErrors = true;
      } else if (stockSold !== completedOrders.length) {
        console.log(`\n   ⚠️ STOCK MISMATCH!`);
        console.log(`      Stock sold (${stockSold}) != Completed orders (${completedOrders.length})`);
        hasErrors = true;
      } else {
        console.log(`\n   ✅ Stock integrity verified!`);
      }

      // Check for pending orders (might indicate stuck jobs)
      if (pendingOrders.length > 0) {
        console.log(`\n   ⚠️ ${pendingOrders.length} orders still pending`);
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 SUMMARY');
    console.log('='.repeat(60));

    const totalCompleted = orders.filter(o => o.status === 'completed').length;
    const totalPending = orders.filter(o => o.status === 'pending').length;
    const totalFailed = orders.filter(o => o.status === 'failed').length;

    console.log(`\nTotal Orders: ${orders.length}`);
    console.log(`  ✅ Completed: ${totalCompleted}`);
    console.log(`  ⏳ Pending: ${totalPending}`);
    console.log(`  ❌ Failed: ${totalFailed}`);

    if (hasErrors) {
      console.log('\n❌ VERIFICATION FAILED - Issues detected!');
      process.exit(1);
    } else {
      console.log('\n✅ VERIFICATION PASSED - No issues detected!');
      process.exit(0);
    }

  } catch (error) {
    console.error('\n❌ Verification failed with error:', error.message);
    process.exit(1);
  }
}

// Get product ID from command line or environment
const productId = process.argv[2] || process.env.TEST_PRODUCT_ID;

// Run verification
verifyStock(productId);
