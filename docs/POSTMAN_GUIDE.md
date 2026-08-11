# NEXORA Case Study - Postman Guide

This guide explains how to import and test the complete API suite for the NEXORA Operations & Inventory Management Platform backend.

## 1. Prerequisites
1. **Postman**: Install Postman (desktop or web) from [postman.com](https://www.postman.com/).
2. **Backend**: Ensure the backend server is running. 
   - Open a terminal in the `backend/` directory.
   - Run `npm run dev` or `npm start`.
   - The API should be accessible at `http://localhost:5001`.

## 2. Import Files
In this project's `postman/` directory, you will find two files:
- `NEXORA_Case_Study.postman_collection.json`
- `NEXORA_Local.postman_environment.json`

**To Import:**
1. Open Postman.
2. Click **Import** in the top left corner.
3. Select both the `collection.json` and `environment.json` files from the `postman/` folder.

## 3. Environment Setup
1. In Postman, look at the top right corner for the **Environment Setup** dropdown.
2. Select **NEXORA Local**.
3. *Note:* The environment automatically provides `{{baseUrl}}` as `http://localhost:5001` and sets up variables to hold tokens and IDs dynamically during execution.

## 4. Executing APIs
The collection is structured sequentially. We highly recommend running the folders in order to see how the data flows.

1. **Authentication**:
   - Run `Login (Admin)` first.
   - *Token Handling*: This request includes a Postman script that automatically captures the returned JWT and saves it to the `{{token}}` environment variable. 
   - All subsequent protected APIs use `Bearer {{token}}`.
2. **Customers**:
   - Run `Create Customer`. This automatically saves the new customer's ID to `{{customerId}}` for the subsequent GET/PUT requests.
3. **Products**:
   - Run `Create Product`. This automatically saves the new product's ID to `{{productId}}`. Note that the SKU uses `{{$timestamp}}` to prevent unique constraint conflicts across multiple test runs.
4. **Inventory / Stock Movements**:
   - Test the atomic `Manual Stock IN` and `Manual Stock OUT` endpoints.
5. **Sales Challans**:
   - Test creating a draft challan. The script automatically saves the `{{challanId}}`.
   - Run the confirmation endpoint to observe stock deduction.
6. **Business Logic Tests**:
   - Execute the tests in this folder to verify that negative stock throws a `400 Bad Request`, draft challans do not affect inventory, and unauthorized requests are blocked with a `401 Unauthorized`.

## 5. Automated Runner Verification
You can verify the entire suite at once:
1. Click on the **NEXORA Case Study** collection in the left sidebar.
2. Click the **Run** button.
3. Ensure the environment is set to **NEXORA Local**.
4. Click **Run NEXORA Case Study**.
5. All 24 requests and built-in test assertions should pass cleanly.
