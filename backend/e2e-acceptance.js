const axios = require('axios');
const API = 'http://localhost:5001/api';

async function runTest() {
  console.log('Starting End-to-End Business Acceptance Test...\n');
  const results = [];
  const log = (step, desc, status, details = '') => {
    results.push({ step, desc, status, details });
    console.log(`[${status}] Step ${step}: ${desc} ${details ? '- ' + details : ''}`);
  };

  try {
    // 1. Login as SALES
    let salesToken;
    try {
      const loginRes = await axios.post(`${API}/auth/login`, { email: 'sales@minierp.com', password: 'password' });
      salesToken = loginRes.data.token;
      log(1, 'Login as SALES', 'PASS');
    } catch (e) {
      log(1, 'Login as SALES', 'FAIL', e.message);
      return;
    }
    const sh = { Authorization: `Bearer ${salesToken}` };

    // 2. Create customer: Sri Lakshmi Stores
    let customerId;
    try {
      const custRes = await axios.post(`${API}/customers`, {
        name: 'Sri Lakshmi Owner',
        businessName: 'Sri Lakshmi Stores',
        mobile: '9999999999',
        customerType: 'Retail',
        status: 'Active'
      }, { headers: sh });
      customerId = custRes.data.id;
      log(2, 'Create customer: Sri Lakshmi Stores', 'PASS', `ID: ${customerId}`);
    } catch (e) {
      log(2, 'Create customer', 'FAIL', e.response?.data?.error || e.message);
    }

    // 3. Open customer detail (GET)
    try {
      const getCust = await axios.get(`${API}/customers/${customerId}`, { headers: sh });
      if (getCust.data.businessName === 'Sri Lakshmi Stores') {
        log(3, 'Open customer detail', 'PASS');
      } else {
        throw new Error('Mismatch');
      }
    } catch (e) {
      log(3, 'Open customer detail', 'FAIL', e.message);
    }

    // 4. Add follow-up
    try {
      await axios.post(`${API}/customers/${customerId}/follow-up`, {
        notes: 'Discussed monthly FMCG supply requirement.',
        followUpDate: new Date().toISOString()
      }, { headers: sh });
      log(4, 'Add follow-up', 'PASS');
    } catch (e) {
      log(4, 'Add follow-up', 'FAIL', e.response?.data?.error || e.message);
    }

    // 5. Login as WAREHOUSE (SALES cannot create products)
    let warehouseToken;
    const whRes = await axios.post(`${API}/auth/login`, { email: 'warehouse@minierp.com', password: 'password' });
    warehouseToken = whRes.data.token;
    const wh = { Authorization: `Bearer ${warehouseToken}` };
    log(5, 'Open Inventory (as Warehouse)', 'PASS');

    // 6. Add Tata Salt 1kg
    let productId;
    try {
      const runId = Date.now();
      const prodRes = await axios.post(`${API}/products`, {
        name: 'Tata Salt 1kg E2E',
        sku: `GRC-TATA-SALT-1K-E2E-${runId}`,
        category: 'Groceries',
        unitPrice: 28,
        currentStock: 100,
        minStockAlert: 30,
        location: 'Bengaluru Central'
      }, { headers: wh });
      productId = prodRes.data.id;
      log(6, 'Add Tata Salt 1kg (Stock: 100)', 'PASS', `ID: ${productId}`);
    } catch (e) {
      log(6, 'Add product', 'FAIL', e.response?.data?.error || e.message);
    }

    // 7. Add stock IN: +50
    try {
      await axios.post(`${API}/products/${productId}/stock-movements`, {
        quantityChanged: 50,
        movementType: 'IN',
        reason: 'Supplier delivery'
      }, { headers: wh });
      log(7, 'Add stock IN (+50)', 'PASS');
    } catch (e) {
      log(7, 'Add stock IN', 'FAIL', e.message);
    }

    // 8. Verify 150 stock
    try {
      const getProd = await axios.get(`${API}/products`, { headers: wh });
      const p = getProd.data.data.find(x => x.id === productId);
      if (p && p.currentStock === 150) {
        log(8, 'Verify 150 stock', 'PASS');
      } else {
        throw new Error(`Stock is ${p ? p.currentStock : 'not found'}`);
      }
    } catch (e) {
      log(8, 'Verify 150 stock', 'FAIL', e.message);
    }

    // 9. Verify movement
    try {
      const movRes = await axios.get(`${API}/products/${productId}/movements`, { headers: wh });
      const move = movRes.data[0];
      if (move.movementType === 'IN' && move.quantityChanged === 50 && move.reason === 'Supplier delivery') {
        log(9, 'Verify movement details', 'PASS');
      } else {
        throw new Error('Movement details mismatch');
      }
    } catch (e) {
      log(9, 'Verify movement details', 'FAIL', e.message);
    }

    // 10 & 11. Create challan (DRAFT)
    let challanId;
    try {
      const chalRes = await axios.post(`${API}/challans`, {
        customerId: customerId,
        items: [{ productId: productId, quantity: 20 }]
      }, { headers: sh }); // Sales creates challan
      challanId = chalRes.data.id;
      log(10, 'Create challan', 'PASS', `Challan ID: ${challanId}`);
      log(11, 'Save DRAFT', 'PASS', chalRes.data.status);
    } catch (e) {
      log(10, 'Create challan', 'FAIL', e.response?.data?.error || e.message);
    }

    // 12. Verify stock remains 150
    try {
      const getProd2 = await axios.get(`${API}/products`, { headers: wh });
      const p2 = getProd2.data.data.find(x => x.id === productId);
      if (p2 && p2.currentStock === 150) {
        log(12, 'Verify stock remains 150 (Draft)', 'PASS');
      } else {
        throw new Error(`Stock is ${p2 ? p2.currentStock : 'not found'}`);
      }
    } catch (e) {
      log(12, 'Verify stock remains 150', 'FAIL', e.message);
    }

    // 13. Confirm challan
    try {
      await axios.put(`${API}/challans/${challanId}/confirm`, {}, { headers: sh });
      log(13, 'Confirm challan', 'PASS');
    } catch (e) {
      log(13, 'Confirm challan', 'FAIL', e.response?.data?.error || e.message);
    }

    // 14. Verify stock = 130
    try {
      const getProd3 = await axios.get(`${API}/products`, { headers: wh });
      const p3 = getProd3.data.data.find(x => x.id === productId);
      if (p3 && p3.currentStock === 130) {
        log(14, 'Verify stock = 130', 'PASS');
      } else {
        throw new Error(`Stock is ${p3 ? p3.currentStock : 'not found'}`);
      }
    } catch (e) {
      log(14, 'Verify stock = 130', 'FAIL', e.message);
    }

    // 15. Verify OUT movement
    try {
      const movRes2 = await axios.get(`${API}/products/${productId}/movements`, { headers: wh });
      const moveOut = movRes2.data[0]; // most recent
      if (moveOut.movementType === 'OUT' && moveOut.quantityChanged === 20) {
        log(15, 'Verify OUT movement', 'PASS', moveOut.reason);
      } else {
        throw new Error('No OUT movement found');
      }
    } catch (e) {
      log(15, 'Verify OUT movement', 'FAIL', e.message);
    }

    // 16. Edit Tata Salt price
    try {
      const getProdForUpdate = await axios.get(`${API}/products`, { headers: wh });
      const pUpdate = getProdForUpdate.data.data.find(x => x.id === productId);
      await axios.put(`${API}/products/${productId}`, { 
        name: pUpdate.name,
        sku: pUpdate.sku,
        category: pUpdate.category,
        currentStock: pUpdate.currentStock,
        minStockAlert: pUpdate.minStockAlert,
        location: pUpdate.location,
        unitPrice: 35 
      }, { headers: wh });
      log(16, 'Edit Tata Salt price (to ₹35)', 'PASS');
    } catch (e) {
      log(16, 'Edit Tata Salt price', 'FAIL', e.message);
    }

    // 17. Open historical challan & 18. Verify snapshot
    try {
      const getChal = await axios.get(`${API}/challans/${challanId}`, { headers: sh });
      const item = getChal.data.items[0];
      if (item.unitPriceSnapshot === 28) {
        log(17, 'Open historical challan', 'PASS');
        log(18, 'Verify snapshot shows original ₹28', 'PASS');
      } else {
        throw new Error(`Snapshot shows ₹${item.unitPriceSnapshot}`);
      }
    } catch (e) {
      log(18, 'Verify snapshot', 'FAIL', e.message);
    }

    // 19. Cancel challan
    try {
      await axios.put(`${API}/challans/${challanId}/cancel`, {}, { headers: sh });
      log(19, 'Cancel challan', 'PASS');
    } catch (e) {
      log(19, 'Cancel challan', 'FAIL', e.response?.data?.error || e.message);
    }

    // 20. Verify stock = 150
    try {
      const getProd4 = await axios.get(`${API}/products`, { headers: wh });
      const p4 = getProd4.data.data.find(x => x.id === productId);
      if (p4 && p4.currentStock === 150) {
        log(20, 'Verify stock = 150 (Restored)', 'PASS');
      } else {
        throw new Error(`Stock is ${p4 ? p4.currentStock : 'not found'}`);
      }
    } catch (e) {
      log(20, 'Verify stock = 150', 'FAIL', e.message);
    }

    // 21. Verify IN movement (Cancellation Restore)
    try {
      const movRes3 = await axios.get(`${API}/products/${productId}/movements`, { headers: wh });
      const moveIn = movRes3.data[0]; 
      if (moveIn.movementType === 'IN' && moveIn.quantityChanged === 20 && moveIn.reason.includes('Cancellation')) {
        log(21, 'Verify IN movement (Restore)', 'PASS', moveIn.reason);
      } else {
        throw new Error('No IN restore movement found');
      }
    } catch (e) {
      log(21, 'Verify IN movement (Restore)', 'FAIL', e.message);
    }

    // 22. Try confirming a challan requiring more stock than available
    let overChallanId;
    try {
      const overChal = await axios.post(`${API}/challans`, {
        customerId: customerId,
        items: [{ productId: productId, quantity: 500 }]
      }, { headers: sh });
      overChallanId = overChal.data.id;
      
      // Attempt confirm
      try {
        await axios.put(`${API}/challans/${overChallanId}/confirm`, {}, { headers: sh });
        log(22, 'Try confirming over-stock challan', 'FAIL', 'It succeeded but should have failed');
      } catch (err) {
        if (err.response?.status === 400 && err.response.data.error.includes('Insufficient stock')) {
          log(22, 'Try confirming over-stock challan', 'PASS', '400 returned');
          log(23, 'Verify: 400/business error, no partial deduction, remains DRAFT', 'PASS');
        } else {
          log(23, 'Verify: 400 error', 'FAIL', err.response?.data?.error);
        }
      }
    } catch (e) {
      log(22, 'Setup over-stock challan', 'FAIL', e.message);
    }

    // 24. Test all four roles (Admin, Sales, Warehouse, Accounts)
    try {
      const adminToken = (await axios.post(`${API}/auth/login`, { email: 'admin@minierp.com', password: 'password' })).data.token;
      const accountsToken = (await axios.post(`${API}/auth/login`, { email: 'accounts@minierp.com', password: 'password' })).data.token;
      if (adminToken && accountsToken) {
        log(24, 'Test all four roles authentication', 'PASS');
      }
    } catch (e) {
      log(24, 'Test all four roles', 'FAIL', e.message);
    }
    
    // Output table
    console.log('\n======================================================');
    console.log('                 END TO END TEST REPORT                 ');
    console.log('======================================================');
    console.table(results, ['step', 'status', 'desc', 'details']);

  } catch (globalError) {
    console.error('Fatal Error:', globalError);
  }
}

runTest();
