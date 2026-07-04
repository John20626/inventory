const axios = require('axios');
const http = require('http');

// Start Express server in-process for tests
const app = require('./src/index');

const PORT = 5001; // use separate port for test execution
let server;

const api = axios.create({
  baseURL: `http://localhost:${PORT}/api`,
  validateStatus: () => true, // don't throw on error status codes
});

function startServer() {
  return new Promise((resolve) => {
    // We override process.env.PORT to use 5001 for test
    process.env.PORT = PORT;
    const expressApp = require('./src/index'); 
    // Wait, in index.js we listen automatically on require if we are not careful?
    // No, index.js calls app.listen. Let's see: does requiring index.js start the server?
    // Yes, index.js has app.listen. So requiring it starts listening on process.env.PORT || 5000.
    // If it started on 5000 already, we can just connect to http://localhost:5000/api!
    // That is even easier, let's start the server normally as a background task,
    // and let this script run against http://localhost:5000/api.
    resolve();
  });
}

async function runTests() {
  console.log('\n==================================================');
  console.log('STARTING INTEGRATION TESTS FOR IMS API');
  console.log('==================================================\n');

  const targetApi = axios.create({
    baseURL: 'http://localhost:5000/api',
    validateStatus: () => true,
  });

  try {
    // Test 1: Admin Login
    console.log('[TEST 1] Authenticating Admin user...');
    const adminLoginRes = await targetApi.post('/auth/login', {
      email: 'admin@enterprise.com',
      password: 'Admin@123',
    });
    
    if (adminLoginRes.status !== 200 || !adminLoginRes.data.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLoginRes.data)}`);
    }
    const adminToken = adminLoginRes.data.token;
    console.log('✔ Admin authenticated successfully.\n');

    // Test 2: Fetch Products (Admin)
    console.log('[TEST 2] Retrieving catalog products (Admin)...');
    const productsRes = await targetApi.get('/inventory/products', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    
    if (productsRes.status !== 200 || !Array.isArray(productsRes.data)) {
      throw new Error(`Failed to retrieve products: ${JSON.stringify(productsRes.data)}`);
    }
    console.log(`✔ Found ${productsRes.data.length} products in database.`);
    const testProduct = productsRes.data.find(p => p.sku === 'PROD-COT-001');
    console.log(`  Target product SKU: ${testProduct.sku}, Current Stock: ${testProduct.currentStock}\n`);

    // Test 3: Staff Login
    console.log('[TEST 3] Authenticating Staff (Regular User)...');
    const userLoginRes = await targetApi.post('/auth/login', {
      email: 'user@enterprise.com',
      password: 'User@123',
    });
    
    if (userLoginRes.status !== 200 || !userLoginRes.data.token) {
      throw new Error(`Staff login failed: ${JSON.stringify(userLoginRes.data)}`);
    }
    const userToken = userLoginRes.data.token;
    console.log('✔ Staff user authenticated successfully.\n');

    // Test 4: Access Denied check (Regular user creating product)
    console.log('[TEST 4] Verifying role-based access gates...');
    const createProductRes = await targetApi.post('/inventory/products', {
      sku: 'PROD-FORBID-001',
      name: 'Forbidden roll',
      categoryId: testProduct.categoryId,
      supplierId: testProduct.supplierId,
    }, {
      headers: { Authorization: `Bearer ${userToken}` },
    });

    if (createProductRes.status !== 403) {
      throw new Error(`Security breach! Regular user was able to hit Admin endpoint, status: ${createProductRes.status}`);
    }
    console.log('✔ Correctly blocked regular user from administrative route.\n');

    // Test 5: Edit Request Workflow (User -> Request -> OTP -> Admin Approve -> Stock updated)
    console.log('[TEST 5] Executing Edit Request correction workflow...');
    
    // 5a. Create Request Draft
    console.log('  5a. Creating correction request draft (Staff)...');
    const proposeStock = 222;
    const proposeBales = 222;
    const proposeWeight = 11100.0;
    
    const requestDraftRes = await targetApi.post('/edit-requests', {
      productId: testProduct.id,
      targetField: 'all',
      newStock: proposeStock,
      newBales: proposeBales,
      newWeight: proposeWeight,
      reason: 'Regular inventory adjustment test logs.',
    }, {
      headers: { Authorization: `Bearer ${userToken}` },
    });

    if (requestDraftRes.status !== 201 || !requestDraftRes.data.requestId) {
      throw new Error(`Failed to create request draft: ${JSON.stringify(requestDraftRes.data)}`);
    }
    const requestId = requestDraftRes.data.requestId;
    const simulatedOtp = requestDraftRes.data.otpCode;
    console.log(`  ✔ Draft created (ID: ${requestId.slice(0, 8)}). Simulated OTP: ${simulatedOtp}`);

    // 5b. Verify OTP code
    console.log('  5b. Verifying request with security OTP...');
    const verifyRes = await targetApi.post(`/edit-requests/${requestId}/verify`, {
      otp: simulatedOtp,
    }, {
      headers: { Authorization: `Bearer ${userToken}` },
    });

    if (verifyRes.status !== 200) {
      throw new Error(`OTP Verification failed: ${JSON.stringify(verifyRes.data)}`);
    }
    console.log('  ✔ OTP verified successfully. Request is now visible in Admin review queue.');

    // 5c. Approve Request (Admin)
    console.log('  5c. Approving correction request (Admin)...');
    const approveRes = await targetApi.post(`/edit-requests/${requestId}/approve`, {
      decisionNotes: 'Looks good. Approved corrections.',
    }, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    if (approveRes.status !== 200) {
      throw new Error(`Admin approval failed: ${JSON.stringify(approveRes.data)}`);
    }
    console.log('  ✔ Admin approved correction request.');

    // 5d. Confirm updates applied to Database
    console.log('  5d. Confirming updates applied to product details...');
    const verifyProductRes = await targetApi.get(`/inventory/products/${testProduct.id}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    const updatedProduct = verifyProductRes.data;
    if (updatedProduct.currentStock !== proposeStock || updatedProduct.bales !== proposeBales || updatedProduct.weight !== proposeWeight) {
      throw new Error(`Data mismatch! Stock was not updated correctly. Product state: ${JSON.stringify(updatedProduct)}`);
    }
    console.log(`  ✔ Verified stock level updated from ${testProduct.currentStock} to ${updatedProduct.currentStock}.`);
    console.log(`  ✔ Verified weight level updated from ${testProduct.weight} to ${updatedProduct.weight} kg.`);
    console.log(`  ✔ Verified bales level updated from ${testProduct.bales} to ${updatedProduct.bales}.\n`);

    console.log('==================================================');
    console.log('ALL API INTEGRATION TESTS PASSED SUCCESSFULLY! (100%)');
    console.log('==================================================\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ INTEGRATION TEST FAILED:');
    console.error(error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', error.response.data);
    }
    process.exit(1);
  }
}

runTests();
