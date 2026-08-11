const api = require('http');

const options = {
  hostname: 'localhost',
  port: 5001,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
};

const req = api.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', async () => {
    const { token } = JSON.parse(data);
    if (!token) throw new Error('Login failed');
    console.log('1. Login successful');

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 2. Add product
    const prodReq = api.request({ ...options, path: '/api/products', headers: authHeaders }, (prodRes) => {
      let pData = '';
      prodRes.on('data', d => pData += d);
      prodRes.on('end', () => {
        const product = JSON.parse(pData);
        console.log('2. Add Product successful:', product.sku);

        // 3. Stock IN
        const inReq = api.request({ ...options, path: `/api/products/${product.id}/stock-movements`, headers: authHeaders }, (inRes) => {
          let inData = '';
          inRes.on('data', d => inData += d);
          inRes.on('end', () => {
            console.log('3. Stock IN successful:', JSON.parse(inData).quantityChanged);

            // 4. Stock OUT
            const outReq = api.request({ ...options, path: `/api/products/${product.id}/stock-movements`, headers: authHeaders }, (outRes) => {
              let outData = '';
              outRes.on('data', d => outData += d);
              outRes.on('end', () => {
                console.log('4. Stock OUT successful:', JSON.parse(outData).quantityChanged);

                // 5. Negative Stock Prevented
                const negReq = api.request({ ...options, path: `/api/products/${product.id}/stock-movements`, headers: authHeaders }, (negRes) => {
                  let negData = '';
                  negRes.on('data', d => negData += d);
                  negRes.on('end', () => {
                    console.log('5. Negative stock prevented:', negRes.statusCode === 400, JSON.parse(negData).error);

                    // 6. Movement History Enriched
                    const histReq = api.request({ ...options, method: 'GET', path: `/api/products/${product.id}/movements`, headers: authHeaders }, (histRes) => {
                      let histData = '';
                      histRes.on('data', d => histData += d);
                      histRes.on('end', () => {
                        const history = JSON.parse(histData);
                        console.log('6. Movement history retrieved:', history.length, 'records');
                        console.log('History author included:', !!history[0].user?.name);
                        console.log('TEST COMPLETE');
                      });
                    });
                    histReq.end();
                  });
                });
                negReq.write(JSON.stringify({ quantityChanged: 200, movementType: 'OUT', reason: 'Too much' }));
                negReq.end();
              });
            });
            outReq.write(JSON.stringify({ quantityChanged: 20, movementType: 'OUT', reason: 'Damaged' }));
            outReq.end();
          });
        });
        inReq.write(JSON.stringify({ quantityChanged: 100, movementType: 'IN', reason: 'New stock' }));
        inReq.end();
      });
    });
    prodReq.write(JSON.stringify({ name: 'Test Product', sku: 'TEST-123', category: 'Snacks', unitPrice: 20, minStockAlert: 50, currentStock: 0, location: 'Loc 1' }));
    prodReq.end();
  });
});

req.write(JSON.stringify({ email: 'warehouse@minierp.com', password: 'password' }));
req.end();
