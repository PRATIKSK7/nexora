# OPSFLOW

Mini ERP + CRM Operations Portal

## 1. Project Overview

OPSFLOW is a full-stack, enterprise-grade Mini ERP and CRM Operations Portal designed for wholesale and distribution businesses. It integrates core operational modules—Authentication, Customer Relationship Management (CRM), Inventory Management, and Sales Challans—into a unified, role-based platform. 

The system enforces strict business logic, robust atomic transactions for inventory adjustments, and provides a polished "dark warehouse" logistics aesthetic tailored for operational command centers.

## 2. Business Context

Wholesale distributors and fast-moving consumer goods (FMCG) suppliers require a seamless bridge between their sales teams and warehouse floors. OPSFLOW solves this by ensuring that when a sales representative drafts an order (Challan), it relies on real-time warehouse data. When the order is confirmed, stock is atomically deducted. This eliminates double-selling, provides historical auditing via stock movements, and maintains a centralized CRM for tracking leads, active customers, and follow-ups.

## 3. Features

- **Role-Based Access Control (RBAC):** Granular permissions for Admin, Sales, Warehouse, and Accounts roles.
- **Customer CRM:** Comprehensive customer directory with follow-up tracking, timelines, and status management.
- **Inventory Management:** Centralized product catalog, real-time stock levels, and low-stock alerts.
- **Stock Movement Auditing:** Immutable ledger for all `IN` and `OUT` stock events (manual adjustments, challan confirmations, cancellations).
- **Sales Challans:** Multi-step order lifecycle (Draft -> Confirmed -> Cancelled) with automatic stock deduction, historical price snapshotting, and strict negative-stock prevention.
- **Global Search:** Fast, unified search across Customers, Products, and Challans.

## 4. Tech Stack

**Backend:**
- **Node.js** (Runtime)
- **TypeScript** (Type safety)
- **Express** (Web framework)
- **PostgreSQL** (Relational Database)
- **Prisma** (ORM for schemas, migrations, and atomic transactions)
- **JWT** (JSON Web Tokens for stateless authentication)

**Frontend:**
- **React** (Component-based UI)
- **TypeScript** (Static typing)
- **Vite** (Next-generation frontend tooling and bundler)
- **Tailwind/CSS** (Utility-first styling with custom glassmorphism and ambient "OPSFLOW" aesthetics)

## 5. Architecture

OPSFLOW utilizes a classic three-tier architecture with a decoupled frontend and RESTful backend API.

```text
       React (Vite Frontend)
               ↓ 
          (HTTP / REST)
               ↓
    Express (Node.js Backend)
               ↓
      Prisma (Object-Relational Mapping)
               ↓
 PostgreSQL (Relational Database)
```

The frontend independently handles state management and routing (via `react-router-dom`). It communicates securely with the Express backend using JWT Bearer tokens. The backend validates requests and relies on Prisma's powerful `$transaction` API to ensure database integrity, especially during complex stock mutations, before returning a standardized JSON response.

## 6. Authentication & RBAC

The platform utilizes a secure JWT-based authentication system. Passwords are computationally hashed (bcrypt) before storage. Every API route is guarded by an authentication middleware, followed by an authorization middleware that checks the decoded token's role against the endpoint's requirements.

**Roles:**
- **ADMIN:** Full unrestricted access to all modules, users, and destructive actions.
- **SALES:** Can create and manage customers, view products (read-only), and draft/confirm/cancel sales challans.
- **WAREHOUSE:** Can manage the product catalog, perform manual stock adjustments, and view stock movements. No access to customer follow-ups or challan creation.
- **ACCOUNTS:** Read-only access to customer data and confirmed challan financial data for reconciliation.

## 7. Customer CRM

The CRM module allows the business to maintain a directory of retail, wholesale, and distributor clients. 
- **Fields:** Name, Mobile, Email, Business Name, GST Number, Customer Type, Address, Status (Lead/Active/Inactive), and Notes.
- **Follow-ups:** Each customer features a dedicated historical follow-up timeline. New follow-up notes are appended to the ledger with timestamps and the author's identity, ensuring no historical context is lost.

## 8. Inventory

The product catalog acts as the single source of truth for the warehouse.
- **Fields:** Product Name, SKU/Code, Category, Unit Price, Current Stock, Minimum Stock Alert, and Location.
- **Features:** Supports real-time search, low-stock threshold filtering, and pagination.

## 9. Stock Movements

Inventory is never manipulated directly without a trace. 
- Any change to `currentStock` (whether manual or automated via Challans) generates a `StockMovement` record.
- Movements capture the `productId`, `quantityChanged`, `movementType` (IN/OUT), `reason`, author, and precise timestamp, ensuring a perfect audit trail.

## 10. Sales Challans

Challans represent the core operational workflow of fulfilling a customer order.
- **Workflow:** Select Customer -> Add Products -> Specify Quantities -> Save as DRAFT -> Review -> CONFIRM.
- Challans can also be conditionally CANCELLED.
- **Fields:** Automatically generated Challan Number (e.g., `CHL-2026-001`), Customer, Items (Products + Qty), Total Quantity, Status, Creator, and Date.

## 11. Business Rules

OPSFLOW enforces critical supply-chain constraints at the database level:
- **Draft does not deduct stock:** A challan in `DRAFT` status acts as a purely theoretical cart. No stock is reserved or deducted.
- **Confirmed deducts stock:** Moving a challan to `CONFIRMED` fires an atomic transaction that creates `OUT` stock movements and decrements product quantities.
- **Insufficient stock rejected:** If a challan requires more stock than is currently available for any product, the entire confirmation transaction is instantly rolled back. A 400 Bad Request is returned, and the challan safely remains in `DRAFT` mode. Stock is never permitted to go negative.
- **Transactions rollback:** Multi-table operations (updating challan status + inserting multiple stock movements + updating multiple product stocks) are wrapped in Prisma `$transaction` blocks. If one step fails, the entire block fails safely.
- **Cancellation restores stock:** Cancelling a `CONFIRMED` challan triggers `IN` stock movements for the exact quantities deducted, restoring the warehouse to its original state.
- **Snapshot data preserved:** When a challan item is saved, a snapshot of the product's `name`, `sku`, and `unitPrice` is taken. If the global product price changes weeks later, historical challans retain the exact price they were sold at.

## 12. API Documentation

The REST API strictly adheres to resource-based routing and conventional HTTP status codes (200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict).

**Core Endpoints:**
- `POST /api/auth/login`: Authenticate and receive JWT.
- `GET|POST|PUT /api/customers`: Manage CRM.
- `POST /api/customers/:id/follow-up`: Append to CRM timeline.
- `GET|POST|PUT /api/products`: Manage Inventory.
- `GET|POST /api/products/:id/movements`: View/Trigger stock movements.
- `GET|POST /api/challans`: Manage orders.
- `PUT /api/challans/:id/confirm`: Trigger atomic confirmation.
- `PUT /api/challans/:id/cancel`: Trigger stock restoration.

## 13. Environment Variables

Create a `.env` file in the `backend/` directory:
```env
# Server
PORT=5001

# Authentication
JWT_SECRET="your-secure-super-secret-jwt-key"

# Database
DATABASE_URL="postgres://user:password@localhost:5432/minierp"
```

Create a `.env` file in the `frontend/` directory (if different from default):
```env
VITE_API_URL="http://localhost:5001/api"
```

## 14. Local Setup

**Prerequisites:** Node.js (v18+) and PostgreSQL.

1. **Clone the repository.**
2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   # Configure your .env file
   npx prisma migrate dev --name init
   npx prisma db seed
   npm run dev
   ```
3. **Setup Frontend:**
   ```bash
   cd frontend
   npm install
   # Configure your .env file
   npm run dev
   ```

## 15. Docker Setup

*(Note: Docker configuration is pending. Standard `Dockerfile` and `docker-compose.yml` implementations will be added in a future release.)*

## 16. Deployment

*(Note: The application is currently designed for local execution and development. Production deployment guides for platforms like Vercel (Frontend) and Render/Heroku (Backend) will be documented once live URLs are established.)*

## 17. Test Credentials

The database seed script provides the following demo credentials (all passwords are `password`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@minierp.com` | `password` |
| **Sales** | `sales@minierp.com` | `password` |
| **Warehouse**| `warehouse@minierp.com` | `password` |
| **Accounts** | `accounts@minierp.com` | `password` |

## 18. Assumptions

- **Currency:** Assumed `INR (₹)` based on the Indian FMCG business context (e.g., Tata Salt, Aashirvaad Atta).
- **Timezones:** All timestamps are processed in UTC by the backend and localized by the user's browser via JavaScript's `Date` API.
- **Deletion:** Soft deletion is not implemented. Records are actively retained for auditing purposes.

## 19. Known Limitations

- **Frontend Typing:** The React frontend currently utilizes `any` for several API response mappings. Strict TypeScript interfaces for API contracts should be introduced in a future refactor.
- **REST Only:** No WebSocket integration. The dashboard and inventory tables require a manual refresh or page transition to fetch the latest stock levels if modified simultaneously by another user.
- **Dead Code:** A legacy `/sales` frontend route maps to `/challans`; the underlying component file `Sales.tsx` is completely unreferenced.

## 20. Testing

A comprehensive end-to-end (E2E) automated business acceptance script (`backend/e2e-acceptance.js`) was developed to trace the exact sequence of events from customer creation to complex challan lifecycles and negative stock constraints.

**Final Test Results (26/26 Steps Passed):**
- Authentication across all 4 roles.
- Customer creation and follow-up appending.
- Product creation and manual `IN` stock movement.
- Challan creation (DRAFT mode).
- Atomic Confirmation (Stock deducted accurately).
- Edit product pricing vs Historical Snapshot integrity (Snapshot pricing preserved).
- Challan Cancellation (Stock restored perfectly).
- **Business Rule Verification:** Attempting to confirm a challan with quantities exceeding available stock successfully throws a 400 Error and aborts the database transaction.

## 21. Project Structure

```text
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema & models
│   │   └── seed.ts             # Realistic Indian FMCG seed data
│   ├── src/
│   │   ├── controllers/        # Business logic & request handling
│   │   ├── middlewares/        # JWT Auth, RBAC & Global Error handling
│   │   ├── routes/             # Express API routing
│   │   ├── server.ts           # Application entry point
│   │   └── db.ts               # Prisma client singleton
│   ├── e2e-acceptance.js       # E2E Business acceptance test script
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios configuration
│   │   ├── components/         # Reusable UI components & Layouts
│   │   ├── context/            # Global React Context (Auth, Toast)
│   │   ├── pages/              # Primary Route Views (Dashboard, Inventory, etc.)
│   │   ├── utils/              # Formatting utilities (currency.ts)
│   │   ├── App.tsx             # React Router definitions
│   │   ├── index.css           # Tailwind + Custom UI variables
│   │   └── main.tsx            # React DOM entry point
│   └── package.json
│
└── README.md                   # Project documentation
```
