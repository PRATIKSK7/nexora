![NEXORA](docs/screenshots/hero/nexora-banner.png)

# NEXORA
### Operations & Inventory Management Platform

![ChatGPT Feedback](docs/screenshots/chatgpt-feedback.png)

## 🌐 Live Deployment

### Frontend
https://nexora-pied-nu.vercel.app

### Backend API
https://nexora-backend-zr8q.onrender.com

### Backend Health Check
https://nexora-backend-zr8q.onrender.com/health

### Deployment Architecture

```text
User
   ↓
Vercel — React/Vite Frontend
   ↓
Render — Express/Node Backend
   ↓
Neon — PostgreSQL Database
```

---

**NEXORA** is a full-stack business operations platform designed for enterprises that need to unify their operations, inventory, and dispatches. It eliminates fragmented spreadsheets by tightly integrating Customer CRM, Inventory Management, and Stock Movements through transaction-safe Sales Challans, governed by strict Role-Based Access Control (RBAC).

**Powered by:** React, TypeScript, Node.js, Express, Prisma, and PostgreSQL.

---

## 🔐 Test Credentials

You can use the following demonstration accounts to evaluate the application's Role-Based Access Control (RBAC).

- **Admin Account (Full Access)**
  - **Email:** `admin@minierp.com`
  - **Password:** `password`
- **Sales Rep (CRM & Dispatches)**
  - **Email:** `sales@minierp.com`
  - **Password:** `password`
- **Warehouse Manager (Inventory Only)**
  - **Email:** `warehouse@minierp.com`
  - **Password:** `password`
- **Accountant (Read-Only)**
  - **Email:** `accounts@minierp.com`
  - **Password:** `password`

*Note: These are seeded test credentials for evaluation purposes only.*

---

## 📊 Project At A Glance

| Area | Implementation |
|------|----------------|
| **Authentication** | JWT-based authentication |
| **Authorization** | Strict Role-Based Access Control (RBAC) |
| **CRM** | Customer lifecycle management and follow-ups |
| **Inventory** | Product, warehouse location, and stock management |
| **Stock Control** | Immutable IN/OUT movement tracking |
| **Sales** | Multi-state Sales Challan workflow |
| **Business Logic** | Transaction-safe, atomic stock deduction |
| **API** | REST APIs with payload validation |
| **Documentation** | Extensive README + Postman Collection |

---

## ✨ Feature Showcase

### 🔐 Authentication & Role-Based Access

![System Users](docs/screenshots/authentication/role-selection.png)

NEXORA operates on a secure, JWT-authenticated backend that strictly partitions data and capabilities across four distinct roles.

---

### 👥 Customer CRM

![Customer CRM](docs/screenshots/crm/customers.png)

Manage your B2B and B2C client relationships in one place.
- **Unified List:** Searchable, paginated table of all business contacts.
- **Detailed Profiles:** Store GST information, addresses, and customer types (Retail/Wholesale).
- **Lifecycle Tracking:** Categorize customers as Leads, Active, or Inactive.

---

### 📦 Product & Inventory Management

![Inventory Dashboard](docs/screenshots/inventory/inventory-dashboard.png)

The master product catalog acts as the single source of truth for the warehouse.
- **Live Metrics:** Instantly view Total Products, Total Stock, and critical Low Stock warnings.
- **Detailed Items:** Track SKUs, categories, unit prices, and precise physical warehouse locations.
- **Threshold Alerts:** Products falling below their configured minimum stock trigger automatic alerts.

---

### 🔄 Stock Movement

![Record Movement](docs/screenshots/stock-movement/movement-log.png)

An immutable ledger ensuring zero silent inventory loss.
- **Action Auditing:** Every time stock enters (IN) or leaves (OUT), a permanent record is created.
- **Granular Details:** Captures the exact quantity changed, the reason (e.g., "DAMAGED PRODUCT"), the user who authorized it, and the precise timestamp.

---

### 🧾 Sales Challans

**Challan Dashboard**
![Challan List](docs/screenshots/challans/challan-draft.png)

**Confirmed Dispatch**
![Confirmed Challan](docs/screenshots/challans/challan-confirmed.png)

The dispatch engine seamlessly connects the CRM to the Warehouse.
- **Drafting:** Sales reps can select a customer, add multiple products with quantities, and save as a `DRAFT`—planning the dispatch without affecting physical stock.
- **Execution:** Once ready, the challan is `CONFIRMED`.
- **Product Snapshots:** Upon confirmation, the exact product details (Name, SKU, Unit Price) are permanently locked into the Challan record, preserving historical pricing even if the master product is later modified.

---

### 📄 Professional Sales Challan PDF

![Generated PDF](docs/screenshots/pdf/sales-challan-pdf.png)

- **Client-Side Generation:** Generates high-resolution, multi-page dispatch documents using `jsPDF`.
- **Premium Design:** Features dynamic color-coded badges, embedded background imagery, and watermarks.
- **Accurate Mathematics:** Totals and summaries are calculated based entirely on the historical, immutable snapshots captured during confirmation.

---

## ⚙️ Complete Business Workflow

```text
Customer
   ↓
Product Selection
   ↓
Create Challan
   ↓
Draft (No stock affected)
   ↓
Confirm Request
   ↓
Validate Stock (Are there enough units?)
   ↓
Deduct Stock (Atomic Transaction)
   ↓
Record Stock Movement (Immutable Audit)
   ↓
Generate Challan PDF
```

---

## 🏗️ Technical Architecture

```text
Frontend (React 19 / Vite / TailwindCSS / TypeScript)
   ↓
REST API (Node.js / Express.js)
   ↓
Security Layer (JWT Authentication / RBAC Middleware)
   ↓
Business Logic (Services / Controllers)
   ↓
Database Engine (PostgreSQL / Prisma ORM)
```

---

## 🔌 Core API Endpoints

The backend exposes a structured, validated REST API. Key endpoints include:

**Authentication:** `POST /api/auth/login`  
**Customers:** `GET /api/customers`, `POST /api/customers`  
**Inventory & Products:** `GET /api/products`, `POST /api/products`  
**Stock Movements:** `POST /api/stock-movements`  
**Sales Challans:** `POST /api/challans` (Creates draft), `PUT /api/challans/:id/confirm` (Executes atomic stock deduction)

---

## 🗄️ Database Model

Designed with a highly relational PostgreSQL schema using Prisma ORM:
- **User:** Authentication credentials and role mapping.
- **Customer:** CRM profiles and business details.
- **Product:** Master inventory catalog and pricing.
- **StockMovement:** The immutable ledger of stock changes tied to users and products.
- **Challan:** The parent dispatch record tied to a customer.
- **ChallanItem:** The child records holding **snapshot data** (locked pricing/names) and quantities.

---

## 🚀 API Testing with Postman

A comprehensive Postman collection is included in the repository for technical evaluators to quickly interact with the API.

**Location:** `postman/NEXORA_Case_Study.postman_collection.json`

Please refer to `docs/POSTMAN_GUIDE.md` for instructions on loading the environment variables and triggering the automated auth flows.

---

## 💻 Local Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Running locally)

### 1. Database & Backend Setup
```bash
git clone https://github.com/PRATIKSK7/nexora.git
cd nexora/backend
npm install
# Set up your .env file
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
# Server will start on port 5001
```

### 2. Frontend Setup
```bash
cd ../frontend
npm install
# Set up your .env file
npm run dev
# Application will launch on port 5173
```

---

## 🔐 Environment Variables

Reference the provided example files to configure your environment safely:
- `backend/.env.example`
- `frontend/.env.example`

*Note: All secret keys, JWT secrets, and database passwords are omitted from version control.*

---

## ☁️ Deployment

**Frontend:** Vercel (Static Site with SPA rewrite configured in `vercel.json`)  
**Backend:** Render (Node.js Web Service)  
**Database:** Neon (Serverless PostgreSQL)  

The repository includes a `backend/render.yaml` configuration file for zero-downtime deployment of the API to Render, and the frontend is fully optimized for edge-delivery platforms like Vercel or Netlify.

---

## ⚠️ Known Limitations

- **Search:** The current global search uses simple SQL `ILIKE` clauses. A more robust implementation would use full-text search (e.g., PostgreSQL `tsvector` or Elasticsearch).
- **Pagination:** Client-side routing is used in some tables instead of deep server-side cursor pagination for extreme datasets.
- **Stock Deductions:** Multi-warehouse location routing is currently abstract; stock is deducted from a global pool rather than specific bins.

---

## 💡 What This Project Demonstrates

For technical recruiters and engineering managers, this project highlights:
- **Full-Stack Competency:** Seamless integration between a React frontend and a Node.js API.
- **Relational Data Modeling:** Designing schemas that support complex business relationships.
- **Security-First Mindset:** Implementing robust JWT authentication and strict RBAC.
- **Transaction Safety:** Handling critical database operations (like stock deduction) using atomic transactions.
- **Clean Code Architecture:** Separating concerns across routes, controllers, and services.
- **Professional Documentation:** Delivering a product that is easy to understand, test, and deploy.

---

## 🧠 Engineering Highlights

### Preventing Negative Inventory
The backend uses a strict validation check during the Challan confirmation phase. If a user attempts to confirm a dispatch for 10 items when only 8 are available, the transaction is immediately rolled back and an `Insufficient Stock` error is returned, preventing the database from ever recording a negative value.

### Historical Product Snapshots
Prices change. If a product costs ₹100 today and ₹120 tomorrow, old invoices must not update dynamically. NEXORA solves this by copying the product's Name, SKU, and Unit Price into the `ChallanItem` record at the exact moment of confirmation, creating an immutable historical snapshot.

---

## 👨‍💻 About the Developer

**Pratik S Kanoj**

B.Tech — Artificial Intelligence & Machine Learning  
Dayananda Sagar University

I am an AI/ML-focused engineering student deeply interested in building practical, full-stack software systems that solve real-world problems. NEXORA represents my dedication to clean architecture, reliable business logic, and exceptional user experiences.

**GitHub:** [PRATIKSK7](https://github.com/PRATIKSK7)
