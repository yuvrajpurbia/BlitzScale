/**
 * Test Data Setup Script
 *
 * Run this before load tests to:
 * 1. Create an admin user
 * 2. Create a test product with flash sale enabled
 * 3. Output the product ID for use in tests
 *
 * Usage: node setup-test-data.js
 * Output: Sets TEST_PRODUCT_ID environment variable
 */

const http = require('http');

const API_BASE = process.env.API_URL || 'http://localhost:5000';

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

async function setupTestData() {
  console.log('\n' + '='.repeat(50));
  console.log('🚀 BLITZSCALE TEST DATA SETUP');
  console.log('='.repeat(50) + '\n');

  try {
    // Step 1: Check API health
    console.log('1️⃣ Checking API health...');
    const healthCheck = await makeRequest('GET', '/health');
    if (healthCheck.status !== 200) {
      throw new Error('API is not healthy. Make sure Docker containers are running.');
    }
    console.log('   ✅ API is healthy\n');

    // Step 2: Register admin user
    console.log('2️⃣ Creating admin user...');
    const adminEmail = `loadtest_admin_${Date.now()}@test.com`;
    const adminPassword = 'LoadTestAdmin123!';

    const registerResponse = await makeRequest('POST', '/api/auth/register', {
      name: 'Load Test Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });

    if (registerResponse.status !== 200 && registerResponse.status !== 201) {
      throw new Error(`Failed to register admin: ${JSON.stringify(registerResponse.body)}`);
    }

    if (!registerResponse.body.data?.token) {
      throw new Error(`No token in response: ${JSON.stringify(registerResponse.body)}`);
    }

    const adminToken = registerResponse.body.data.token;
    console.log(`   ✅ Admin created: ${adminEmail}\n`);

    // Step 3: Create test product
    console.log('3️⃣ Creating test product with flash sale...');

    const stockAmount = parseInt(process.env.TEST_STOCK || '1000');
    const productName = `Flash Sale Test Product ${Date.now()}`;

    // Set flash sale times (now to 24 hours from now)
    const now = new Date();
    const flashSaleEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const productResponse = await makeRequest('POST', '/api/products', {
      name: productName,
      description: 'Product created for load testing - limited stock flash sale',
      price: 99.99,
      totalStock: stockAmount,
      availableStock: stockAmount,
      flashSaleActive: true,
      flashSaleStart: now.toISOString(),
      flashSaleEnd: flashSaleEnd.toISOString()
    }, adminToken);

    if (productResponse.status !== 201 && productResponse.status !== 200) {
      throw new Error(`Failed to create product: ${JSON.stringify(productResponse.body)}`);
    }

    const productId = productResponse.body.data._id;
    console.log(`   ✅ Product created: ${productName}`);
    console.log(`   📦 Stock: ${stockAmount}`);
    console.log(`   🔥 Flash sale: Active\n`);

    // Step 4: Output results
    console.log('='.repeat(50));
    console.log('✅ SETUP COMPLETE');
    console.log('='.repeat(50) + '\n');

    console.log('📋 Test Configuration:\n');
    console.log(`   Product ID: ${productId}`);
    console.log(`   Stock: ${stockAmount}`);
    console.log(`   Admin Email: ${adminEmail}`);
    console.log(`   Admin Password: ${adminPassword}\n`);

    console.log('🔧 Run tests with:\n');
    console.log(`   SET TEST_PRODUCT_ID=${productId}`);
    console.log('   npm run test:smoke\n');

    console.log('   Or on Unix/Mac:\n');
    console.log(`   export TEST_PRODUCT_ID=${productId}`);
    console.log('   npm run test:smoke\n');

    // Output just the product ID for scripting
    console.log('---');
    console.log(`TEST_PRODUCT_ID=${productId}`);
    console.log(`ADMIN_EMAIL=${adminEmail}`);
    console.log(`ADMIN_PASSWORD=${adminPassword}`);

    return {
      productId,
      adminEmail,
      adminPassword,
      stockAmount
    };

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run setup
setupTestData();
