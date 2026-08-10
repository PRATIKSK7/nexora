import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Cleaning up existing business data...');
  // Delete all data except Users
  await prisma.customerFollowup.deleteMany();
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();

  console.log('Seeding Users...');
  const hashedPassword = await bcrypt.hash('password', 10);
  
  const usersData = [
    { email: 'admin@minierp.com', name: 'Super Admin', role: 'ADMIN' },
    { email: 'sales@minierp.com', name: 'Sales Rep', role: 'SALES' },
    { email: 'warehouse@minierp.com', name: 'Warehouse Manager', role: 'WAREHOUSE' },
    { email: 'accounts@minierp.com', name: 'Accountant', role: 'ACCOUNTS' },
  ];

  const users: Record<string, any> = {};
  for (const u of usersData) {
    users[u.role] = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: hashedPassword, role: u.role as any },
    });
  }

  const adminId = users['ADMIN'].id;
  const salesId = users['SALES'].id;
  const whId = users['WAREHOUSE'].id;

  console.log('Seeding Customers...');
  const customersData = [
    { name: 'Ramesh Kumar', businessName: 'Sri Lakshmi Stores', mobile: '9876543210', email: 'ramesh@srilakshmistores.in', gstNumber: '29ABCDE1234F1Z5', customerType: 'Retail', status: 'Active', address: 'Rajajinagar, Bengaluru, Karnataka', followUpDate: new Date('2026-08-15'), createdBy: salesId },
    { name: 'Anitha Sharma', businessName: 'Annapoorna Traders', mobile: '9876543215', email: 'anitha@annapoornatraders.in', gstNumber: null, customerType: 'Wholesale', status: 'Inactive', address: 'Malleswaram, Bengaluru', followUpDate: null, createdBy: salesId },
    { name: 'Deepak Singh', businessName: 'Metro Daily Needs', mobile: '9876543216', email: 'deepak@metrodaily.com', gstNumber: '29POIUY1234F1Z5', customerType: 'Retail', status: 'Lead', address: 'Koramangala, Bengaluru', followUpDate: new Date('2026-08-14'), createdBy: salesId },
    { name: 'Kavya Reddy', businessName: 'Shree Ganesh Supermarket', mobile: '9876543212', email: 'kavya@shreeganeshsm.in', gstNumber: '29QWERT1234F1Z5', customerType: 'Retail', status: 'Active', address: 'Indiranagar, Bengaluru', followUpDate: new Date('2026-08-10'), createdBy: salesId },
    { name: 'Ravi Teja', businessName: 'Kaveri Provision Store', mobile: '9876543219', email: 'ravi@kaveriprovisions.in', gstNumber: null, customerType: 'Retail', status: 'Lead', address: 'BTM Layout, Bengaluru', followUpDate: new Date('2026-08-11'), createdBy: salesId },
    { name: 'Balaji V', businessName: 'Balaji Wholesale Mart', mobile: '9876543217', email: 'balaji@sbd.in', gstNumber: '29LKJHG1234F1Z5', customerType: 'Wholesale', status: 'Active', address: 'KR Market, Bengaluru', followUpDate: new Date('2026-08-18'), createdBy: adminId },
    { name: 'Vinayaka Traders', businessName: 'Srinivasa Distributors', mobile: '9876543214', email: 'info@srinivasadistributors.com', gstNumber: '29ZXCVB1234F1Z5', customerType: 'Distributor', status: 'Active', address: 'Peenya Industrial Area, Bengaluru', followUpDate: new Date('2026-08-20'), createdBy: adminId },
    { name: 'Meena K', businessName: 'Mahalakshmi Agencies', mobile: '9876543218', email: 'meena@mahalakshmi.com', gstNumber: '29MNBVC1234F1Z5', customerType: 'Distributor', status: 'Active', address: 'Whitefield, Bengaluru', followUpDate: null, createdBy: salesId },
  ];

  const customers = [];
  for (const c of customersData) {
    const cust = await prisma.customer.create({ data: c });
    customers.push(cust);
  }

  console.log('Seeding Customer Followups...');
  await prisma.customerFollowup.createMany({
    data: [
      { customerId: customers[0].id, notes: 'Customer requested quotation for monthly FMCG supply.', createdBy: salesId, createdAt: new Date('2026-08-01T10:00:00Z') },
      { customerId: customers[1].id, notes: 'Discussed bulk pricing for Tata Salt and Aashirvaad Atta.', createdBy: salesId, createdAt: new Date('2026-08-05T14:30:00Z') },
      { customerId: customers[6].id, notes: 'Follow-up scheduled regarding distributor onboarding.', createdBy: adminId, createdAt: new Date('2026-08-02T16:20:00Z') },
    ]
  });

  console.log('Seeding Products...');
  const productsData = [
    { name: 'Tata Salt 1kg', sku: 'GRC-TATA-SALT-1K', category: 'Groceries', unitPrice: 28, currentStock: 0, minStockAlert: 50, location: 'Bengaluru Central' },
    { name: 'Aashirvaad Atta 5kg', sku: 'FOD-ASH-ATTA-5K', category: 'Groceries', unitPrice: 250, currentStock: 0, minStockAlert: 20, location: 'Bengaluru Central' },
    { name: 'Tata Tea Gold 500g', sku: 'BEV-TATA-TEA-500', category: 'Beverages', unitPrice: 290, currentStock: 0, minStockAlert: 30, location: 'Peenya Warehouse' },
    { name: 'Fortune Sunflower Oil 1L', sku: 'GRC-FORT-OIL-1L', category: 'Cooking Essentials', unitPrice: 165, currentStock: 0, minStockAlert: 40, location: 'Whitefield Distribution Hub' },
    { name: 'Britannia Good Day 200g', sku: 'SNK-BRIT-GD-200', category: 'Snacks', unitPrice: 40, currentStock: 0, minStockAlert: 80, location: 'Peenya Warehouse' },
    { name: 'Parle-G 800g', sku: 'SNK-PARLE-G-800', category: 'Snacks', unitPrice: 80, currentStock: 0, minStockAlert: 60, location: 'Peenya Warehouse' },
    { name: 'Amul Taaza Milk 1L', sku: 'DAI-AMUL-TAA-1L', category: 'Dairy', unitPrice: 70, currentStock: 0, minStockAlert: 100, location: 'Whitefield Distribution Hub' },
    { name: 'Haldiram\'s Aloo Bhujia 400g', sku: 'SNK-HAL-ALOO-400', category: 'Snacks', unitPrice: 100, currentStock: 0, minStockAlert: 50, location: 'Bengaluru Central' },
    { name: 'Surf Excel Matic 2kg', sku: 'HOM-SURF-MAT-2K', category: 'Home Care', unitPrice: 420, currentStock: 0, minStockAlert: 20, location: 'Peenya Warehouse' },
    { name: 'Colgate Strong Teeth 200g', sku: 'PER-COLG-ST-200', category: 'Personal Care', unitPrice: 110, currentStock: 0, minStockAlert: 40, location: 'Whitefield Distribution Hub' }
  ];

  const products = [];
  for (const p of productsData) {
    const prod = await prisma.product.create({ data: p });
    products.push(prod);
  }

  // Helper to process stock movements
  async function applyStockMovement(productSku: string, qty: number, type: 'IN' | 'OUT', reason: string, dateStr: string) {
    const p = products.find(x => x.sku === productSku)!;
    const date = new Date(dateStr);
    
    // Update memory
    if (type === 'IN') p.currentStock += qty;
    else p.currentStock -= qty;

    await prisma.stockMovement.create({
      data: {
        productId: p.id,
        quantityChanged: qty,
        movementType: type,
        reason,
        createdBy: whId,
        timestamp: date
      }
    });

    await prisma.product.update({
      where: { id: p.id },
      data: { currentStock: p.currentStock }
    });
  }

  console.log('Seeding Stock Movements...');
  
  // Apply requested distributions: 15, 25, 40, 60, 80, 125, 150
  await applyStockMovement('GRC-TATA-SALT-1K', 150, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('FOD-ASH-ATTA-5K', 60, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('BEV-TATA-TEA-500', 80, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('GRC-FORT-OIL-1L', 125, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('SNK-BRIT-GD-200', 150, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('SNK-PARLE-G-800', 125, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('DAI-AMUL-TAA-1L', 80, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('SNK-HAL-ALOO-400', 60, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('HOM-SURF-MAT-2K', 40, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');
  await applyStockMovement('PER-COLG-ST-200', 80, 'IN', 'Opening stock', '2026-08-01T08:00:00Z');

  // Add some realistic IN/OUT
  await applyStockMovement('GRC-TATA-SALT-1K', 25, 'OUT', 'Damage/spoilage adjustment', '2026-08-03T10:00:00Z');
  await applyStockMovement('HOM-SURF-MAT-2K', 15, 'IN', 'Replenishment', '2026-08-04T10:00:00Z');
  await applyStockMovement('DAI-AMUL-TAA-1L', 15, 'OUT', 'Expired stock disposal', '2026-08-05T10:00:00Z');
  await applyStockMovement('BEV-TATA-TEA-500', 25, 'OUT', 'Transfer to retail partner', '2026-08-06T10:00:00Z');
  
  console.log('Seeding Challans...');

  const challanData = [
    { num: 'CHL-2026-0001', cust: 'Sri Lakshmi Stores', date: '2026-08-06T10:00:00Z', status: 'CONFIRMED', items: [{ sku: 'GRC-TATA-SALT-1K', qty: 25 }, { sku: 'FOD-ASH-ATTA-5K', qty: 15 }] },
    { num: 'CHL-2026-0002', cust: 'Balaji Wholesale Mart', date: '2026-08-06T11:30:00Z', status: 'CONFIRMED', items: [{ sku: 'SNK-PARLE-G-800', qty: 40 }, { sku: 'SNK-BRIT-GD-200', qty: 60 }] },
    { num: 'CHL-2026-0003', cust: 'Shree Ganesh Supermarket', date: '2026-08-07T09:15:00Z', status: 'CONFIRMED', items: [{ sku: 'HOM-SURF-MAT-2K', qty: 15 }, { sku: 'PER-COLG-ST-200', qty: 25 }] },
    { num: 'CHL-2026-0004', cust: 'Srinivasa Distributors', date: '2026-08-07T14:45:00Z', status: 'CONFIRMED', items: [{ sku: 'GRC-FORT-OIL-1L', qty: 40 }, { sku: 'SNK-HAL-ALOO-400', qty: 15 }] },
    { num: 'CHL-2026-0005', cust: 'Metro Daily Needs', date: '2026-08-08T10:20:00Z', status: 'DRAFT', items: [{ sku: 'DAI-AMUL-TAA-1L', qty: 25 }, { sku: 'BEV-TATA-TEA-500', qty: 15 }] },
    { num: 'CHL-2026-0006', cust: 'Kaveri Provision Store', date: '2026-08-08T12:00:00Z', status: 'CONFIRMED', items: [{ sku: 'GRC-TATA-SALT-1K', qty: 25 }] },
    { num: 'CHL-2026-0007', cust: 'Mahalakshmi Agencies', date: '2026-08-09T11:10:00Z', status: 'CONFIRMED', items: [{ sku: 'GRC-FORT-OIL-1L', qty: 40 }] },
    { num: 'CHL-2026-0008', cust: 'Annapoorna Traders', date: '2026-08-09T16:05:00Z', status: 'CANCELLED', items: [{ sku: 'SNK-BRIT-GD-200', qty: 25 }, { sku: 'FOD-ASH-ATTA-5K', qty: 15 }] }, // Cancelled from confirmed
  ];

  for (const c of challanData) {
    const cust = customers.find(x => x.businessName === c.cust)!;
    
    const itemsData = c.items.map(i => {
      const p = products.find(x => x.sku === i.sku)!;
      return {
        productId: p.id,
        productNameSnapshot: p.name,
        productSkuSnapshot: p.sku,
        unitPriceSnapshot: p.unitPrice,
        quantity: i.qty
      };
    });

    const totalQty = c.items.reduce((sum, item) => sum + item.qty, 0);

    const challan = await prisma.challan.create({
      data: {
        challanNumber: c.num,
        customerId: cust.id,
        totalQuantity: totalQty,
        status: c.status as any,
        createdBy: salesId,
        createdAt: new Date(c.date),
        items: { create: itemsData }
      }
    });

    // Handle stock implications
    if (c.status === 'CONFIRMED') {
      for (const item of c.items) {
        await applyStockMovement(item.sku, item.qty, 'OUT', `Sales challan ${c.num}`, c.date);
      }
    } else if (c.status === 'CANCELLED' && c.num === 'CHL-2026-0008') {
      // Simulate confirmed then cancelled
      // 1. OUT movement (when it was confirmed)
      const confirmDate = new Date(new Date(c.date).getTime() - 3600000).toISOString(); // 1 hour before
      for (const item of c.items) {
        await applyStockMovement(item.sku, item.qty, 'OUT', `Sales challan ${c.num}`, confirmDate);
      }
      // 2. IN movement (when it was cancelled)
      for (const item of c.items) {
        await applyStockMovement(item.sku, item.qty, 'IN', `Challan cancelled ${c.num}`, c.date);
      }
    }
  }

  console.log('Seed data successfully generated.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
