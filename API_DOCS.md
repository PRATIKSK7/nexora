# API Documentation

Base URL: `http://localhost:5001/api`

## Authentication
### `POST /auth/login`
Authenticates a user and returns a JWT token.
- **Request Body:** `{ "email": "admin@erp.com", "password": "password123" }`
- **Response (200):** `{ "token": "jwt_string", "user": { "id": 1, "name": "...", "email": "...", "role": "Admin" } }`

---

## Customers
*Note: All endpoints below require the `Authorization: Bearer <token>` header.*

### `GET /customers`
Fetch all customers with pagination and search.
- **Query Params:** `?page=1&limit=10&search=xyz`
- **Response (200):** `{ "data": [Customer], "pagination": {...} }`

### `POST /customers`
Create a new customer.
- **Request Body:** `{ "name": "Acme Corp", "mobile": "9999999999", "type": "Wholesale" }`
- **Response (201):** `Customer` object

### `PUT /customers/:id`
Update customer details.

### `POST /customers/:id/follow-up`
Append a follow-up note.
- **Request Body:** `{ "followUpDate": "2026-09-01", "notes": "Called, needs call back next week" }`

---

## Products & Inventory

### `GET /products`
Fetch all products.
- **Query Params:** `?page=1&limit=10&search=xyz`
- **Response (200):** `{ "data": [Product], "pagination": {...} }`

### `POST /products`
Create a new product. Automatically logs an initial `StockMovement` if stock > 0.
- **Request Body:** `{ "name": "Item A", "sku": "SKU001", "category": "Electronics", "unitPrice": 150, "currentStock": 50 }`
- **Response (201):** `Product` object

### `PUT /products/:id`
Update a product. If `currentStock` is changed manually, logs a `StockMovement` with the diff.
- **Request Body:** Includes product fields and optional `reason` for stock adjustment.

### `GET /products/:id/movements`
Fetch stock movement history for a specific product.

---

## Sales Challans

### `GET /challans`
Fetch all sales challans.
- **Query Params:** `?page=1&limit=10&search=CHL-2026`

### `POST /challans`
Create a new sales challan (Draft or Confirmed).
- **Request Body:** 
  ```json
  {
    "customerId": 1,
    "status": "Draft",
    "items": [
      { "productId": 1, "quantity": 5 }
    ]
  }
  ```
- **Response (201):** `Challan` object including `items`.
- **Note:** If `status: "Confirmed"` is passed directly, the API performs a transaction to deduct stock and log movements.

### `PUT /challans/:id/confirm`
Confirms a Draft challan.
- **Action:** Safely deducts stock for all items inside a database transaction. If stock is insufficient, rolls back and returns 400 Error.
- **Response (200):** Updated `Challan` object.
