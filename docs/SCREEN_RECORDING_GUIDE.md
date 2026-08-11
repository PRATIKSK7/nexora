# OPSFLOW - Screen Recording Guide

**Target Duration:** 10–15 Minutes  
**Goal:** Demonstrate complete end-to-end functionality of the Full Stack Developer Case Study (Non-Deployment Submission). Focus purely on business workflows, role-based access, and transactional integrity rather than deep code explanations.

---

## Section 1: Login & Role-Based Access (1–2 mins)
**Objective:** Prove that the application supports multiple roles from a single entry point.
- Open the application login screen.
- Show the 4 role-selection cards: Admin, Sales, Warehouse, Accounts.
- Briefly log in as **Admin** to prove successful authentication.
- Point out that the sidebar successfully loads role-specific navigation (e.g., Dashboard, Customers, Inventory).

## Section 2: Customer CRM (2 mins)
**Objective:** Demonstrate that the customer lifecycle matches case study requirements.
- Navigate to the **Customers** tab.
- Click **Add Customer** and fill out a new customer profile.
- Explicitly point out the mandatory fields: Name, Mobile, Email, Business Name, Customer Type, Address, Status, Follow-up Date, and Notes.
- Save the customer and verify they appear in the paginated Customer List.
- Demonstrate the **Search** functionality by searching for the new customer.
- Click into the **Customer Detail** view to show the complete profile.
- Click **Edit** and update the "Notes" and "Follow-up Date" to prove editing functionality works.

## Section 3: Inventory & Product Management (2 mins)
**Objective:** Prove products can be created and managed with minimum stock thresholds.
- Navigate to the **Inventory** tab.
- Show the complete product catalog.
- Click **Add Product** and fill out the details: Name, SKU, Category, Unit Price, Current Stock, Minimum Stock, and Location.
- Save the product and show it in the list.
- Click **Edit Product** to change a detail (e.g., Location) and save.
- Point out the visual **Low-Stock Status** badge on any products that are currently below their minimum threshold.

## Section 4: Stock Movement Log (1.5 mins)
**Objective:** Prove that inventory is tracked via an immutable ledger.
- While in Inventory, navigate to the **Stock Movements** log for a specific product.
- Demonstrate a manual **Stock IN** operation.
- Demonstrate a manual **Stock OUT** operation.
- Show the resulting Movement Log table, explicitly pointing out: Product, Quantity, IN/OUT, Reason, Created By (User Role), and Timestamp.

## Section 5: Business Rules & Constraints (1.5 mins)
**Objective:** Prove the backend handles invalid inventory operations gracefully.
- Try to perform a manual **Stock OUT** for a quantity greater than the current stock.
- Show the application returning a clear error (e.g., "Insufficient stock").
- Show the inventory dashboard to prove that the **stock remains unchanged** after the failed transaction.
- Explicitly state: *"The backend prevents stock from ever going negative."*

## Section 6: Sales Challan Workflow (3 mins)
**Objective:** Prove the atomic relationship between dispatching orders and physical stock.
- Navigate to the **Challans** tab and click **Create Challan**.
- Select the previously created customer.
- Add multiple products to the challan and specify quantities.
- Note that the **Challan Number** is generated automatically.
- Click **Save Draft**.
- Show the Draft Challan in the list and check the Inventory tab to prove that **Stock remains unchanged** while in Draft status.
- Return to the Challan, and click **Confirm Challan**.
- Show that the stock has now been **reduced** in the Inventory tab.
- Check the Stock Movement Log to show that a corresponding **OUT movement was automatically created**.
- **Negative Test:** Try to confirm a new draft challan that requests more stock than available. Show the API rejecting the confirmation.

## Section 7: Product Snapshot Integrity (1.5 mins)
**Objective:** Prove historical immutability.
- Go to Inventory and **Edit** one of the products used in the confirmed challan (Change its Unit Price or Name).
- Navigate back to **Challans** and open the previously confirmed challan.
- Demonstrate that the challan still shows the **original, historical product information** (Snapshot), proving financial integrity regardless of future product updates.

## Section 8: PDF Generation Bonus (1 min)
**Objective:** Show the premium export feature.
- While viewing the Confirmed Challan detail page, click **Export PDF**.
- Open the downloaded PDF file.
- Show the generated logistics report, pointing out the dynamic totals, watermarks, colored status badges, and professional logistics design.

---

## Final Pre-Recording Checklist
- [ ] Backend is running locally (`npm run dev`).
- [ ] Frontend is running locally (`npm run dev`).
- [ ] Database is seeded with a few example products and customers so the dashboards aren't completely empty.
- [ ] Postman is closed or moved off-screen (keep the focus on the UI).
- [ ] Screen recording software is set to capture the browser window clearly.
- [ ] Microphone audio is enabled and clear.
