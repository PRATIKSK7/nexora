# OPSFLOW
### Full-Stack Operations, Inventory & Sales Management System

> A role-based business operations platform for managing customers, products, inventory, stock movements and sales challans with transaction-safe stock control.

[Architecture] [Features] [Business Logic] [API] [Setup]

*(If screenshots are available, place a high-resolution dashboard screenshot here)*

---

## 📊 PROJECT AT A GLANCE

| Area | Implementation |
|------|----------------|
| **Application Type** | Full-Stack Business Management System |
| **Authentication** | JWT-based authentication |
| **Authorization** | Role-Based Access Control |
| **Roles** | Admin, Sales, Warehouse, Accounts |
| **CRM** | Customer lifecycle & follow-ups |
| **Inventory** | Product & stock management |
| **Stock Control** | IN / OUT movement tracking |
| **Sales** | Sales Challan workflow |
| **Database** | PostgreSQL (Prisma ORM) |
| **API** | REST (Express.js) |
| **Frontend** | React 19, Vite, Tailwind CSS |
| **PDF** | Sales Challan PDF export (jsPDF) |
| **Deployment** | Not deployed — local submission path |

---

## 🎯 WHY THIS PROJECT

Many small and medium-sized enterprises (SMEs) struggle with fragmented operations. They often use isolated spreadsheets or disjointed tools to manage their customers, warehouse inventory, stock ledger, and sales dispatches. 

This leads to critical operational failures: stock going into negative balances, sales teams selling products that aren't available, warehouse teams losing track of inbound shipments, and finance losing historical pricing data.

**OPSFLOW** solves this by unifying the entire business pipeline into a single, transactional platform. By connecting the Customer CRM directly to Inventory through atomic Sales Challans, and enforcing strict Role-Based Access Control, the platform ensures that the Sales team can only draft what the Warehouse can fulfill, and historical pricing is mathematically preserved forever.

---

## 🚀 WHAT I BUILT

### 🔐 Role-Based Access
Four strictly segregated operational roles with authenticated JWT access:
- **Admin**: Full access across the entire platform.
- **Sales**: Customer management and Challan creation.
- **Warehouse**: Product catalog and physical stock movements.
- **Accounts**: Read-only oversight of customers, inventory, and completed challans.

### 👥 Customer CRM
- Customer profiles with business names
- GST information and address tracking
- Customer type categorization (Retail/Wholesale)
- Lead / Active / Inactive lifecycle status
- Actionable follow-up dates and notes
- Backend-driven search and pagination

### 📦 Product & Inventory
- Unified product creation
- SKU and Category management
- Dynamic pricing logic
- Current stock visibility
- Minimum-stock threshold alerts
- Warehouse location mapping

### 🔄 Stock Movement Ledger
- Dedicated IN / OUT stock tracking
- Absolute quantity tracking with manual reasoning
- Immutable created-by and timestamp auditing
- Real-time low-stock visibility
- **Atomic negative-stock prevention**

### 🧾 Sales Challan Workflow
- Rapid customer selection
- Multi-product line items with quantities
- Automatic sequential challan numbering
- **Draft mode**: Plan dispatch without affecting physical stock
- **Confirmed mode**: Atomic database transaction deducting live stock
- **Insufficient Stock Handling**: Prevents confirming impossible orders
- **Product Snapshots**: Permanently locks the product name, SKU, and unit price at the exact moment of confirmation.

### 📄 PDF Export
A completely custom, **Premium Logistics Business Report** PDF engine using `jsPDF`. It generates high-resolution, multi-page dispatch documents featuring dynamic color-coded badges, embedded warehouse logistics background imagery, watermarks, and accurate mathematical totals based purely on historical snapshots.

---

## 📸 SCREENSHOT SHOWCASE & REQUIRED CAPTURES

*(For the case study evaluation, the following screens should be captured and placed in a `docs/screenshots` folder)*

### 1. Login / Role Selection
`![Role-Based Login](docs/screenshots/login.png)`
*Four operational roles are clearly presented from the login interface, while authentication and authorization remain strictly backend-controlled via JWT.*

### 2. Admin Dashboard
`![Admin Dashboard](docs/screenshots/admin-dashboard.png)`
*The central hub providing a high-level overview of total customers, stock health, and recent challan activity.*

### 3. Sales Dashboard
`![Sales Dashboard](docs/screenshots/sales-dashboard.png)`
*A tailored view restricting access strictly to CRM and dispatch metrics.*

### 4. Warehouse Dashboard
`![Warehouse Dashboard](docs/screenshots/warehouse-dashboard.png)`
*Focused entirely on physical inventory, highlighting low-stock alerts and recent movements.*

### 5. Customer CRM
`![Customer CRM](docs/screenshots/customer-crm.png)`
*Paginated table view of all business contacts, sortable and searchable via the backend.*

### 6. Customer Detail
`![Customer Detail](docs/screenshots/customer-detail.png)`
*In-depth CRM profile highlighting GST numbers, follow-up dates, and active notes.*

### 7. Inventory Dashboard
`![Inventory Dashboard](docs/screenshots/inventory-dashboard.png)`
*The master product catalog showing live stock vs. minimum thresholds.*

### 8. Stock Movement Log
`![Stock Movement Log](docs/screenshots/stock-movement.png)`
*An immutable ledger of every IN/OUT transaction, preventing silent inventory loss.*

### 9. Sales Challan Builder
`![Sales Challan Builder](docs/screenshots/challan-builder.png)`
*Drafting a new dispatch by combining active customers with available inventory.*

### 10. Confirmed Challan
`![Confirmed Challan](docs/screenshots/confirmed-challan.png)`
*An executed challan showing locked product snapshots and successful stock deduction.*

### 11. Generated PDF Export
`![Generated PDF](docs/screenshots/generated-pdf.png)`
*The premium, stylized logistics document generated entirely client-side via jsPDF.*

---

## ⚙️ COMPLETE BUSINESS FLOW

The following diagram illustrates the transactional flow of a Sales Challan and how atomic stock control is enforced.

```mermaid
flowchart TD
    A[User Login] --> B{Role}
    B --> C[Admin]
    B --> D[Sales]
    B --> E[Warehouse]
    B --> F[Accounts]

    D --> G[Customer CRM]
    G --> H[Select Customer]

    H --> I[Create Sales Challan]
    I --> J[Add Multiple Products]
    J --> K[Save Draft]

    K --> L{Confirm Challan?}

    L -->|No| M[Stock Unchanged]
    L -->|Yes| N[Validate Stock]

    N -->|Insufficient| O[Reject Transaction]
    N -->|Available| P[Atomic Stock Deduction]

    P --> Q[Create OUT Movement]
    Q --> R[Confirmed Challan]
    R --> S[Product Snapshot Preserved]
    S --> T[Export PDF]
```

---

## 🛠️ LOCAL SETUP INSTRUCTIONS

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Running locally)

### 1. Database Setup
```bash
cd backend
npm install
# Set up your .env file with your local DATABASE_URL
npx prisma generate
npx prisma db push
```

### 2. Start the Backend
```bash
cd backend
npm run dev
# Server will start on http://localhost:5001
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
# Application will launch on http://localhost:5173
```

### 4. Postman API Testing
A complete API collection is located in `postman/OPSFLOW_Case_Study.postman_collection.json`. Import this along with the environment file into Postman to run automated tests against the business logic. See `docs/POSTMAN_GUIDE.md` for details.

---

## 👨‍💻 About the Developer

**Pratik S Kanoj**

B.Tech — Artificial Intelligence & Machine Learning  
Dayananda Sagar University

AI/ML-focused engineering student passionate about building practical software systems that solve real-world problems. My work combines Artificial Intelligence, backend engineering, full-stack development, and data-driven applications, with a strong focus on turning ideas into working products.

### Engineering Approach

OPSFLOW reflects my approach to full-stack engineering: combining a clean user experience with reliable backend business logic, structured APIs, database relationships, authentication, authorization, and transaction-safe inventory operations.

**GitHub**: [Add GitHub Profile]  
**LinkedIn**: [Add LinkedIn Profile]  
**Email**: [Add Professional Email]  

---

### Built by Pratik S Kanoj

B.Tech — Artificial Intelligence & Machine Learning  
Dayananda Sagar University

*Designed and developed as a Full Stack Developer Case Study.*
