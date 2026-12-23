// Loads realistic sample data. Run with: npm run seed
// WARNING: this clears the users, batches and stockmovements collections first.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Batch = require('../models/Batch');
const StockMovement = require('../models/StockMovement');

const day = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * day);

// Demo passwords come from .env so they are never in the public repo.
const { SEED_MANAGER_PASSWORD, SEED_CLERK_PASSWORD } = process.env;
if (!SEED_MANAGER_PASSWORD || !SEED_CLERK_PASSWORD) {
  console.error('Set SEED_MANAGER_PASSWORD and SEED_CLERK_PASSWORD in server/.env first.');
  process.exit(1);
}

const users = [
  { name: 'Ananya Rao', email: 'manager@stockshelf.in', password: SEED_MANAGER_PASSWORD, role: 'manager' },
  { name: 'Rahul Kumar', email: 'clerk@stockshelf.in', password: SEED_CLERK_PASSWORD, role: 'clerk' }
];

// [sku, name, category, batchCode, supplier, qty, price, reorder, expiry in days]
const batches = [
  ['MLK-1L', 'Nandini Toned Milk 1L', 'Dairy', 'NM-2612A', 'KMF Nandini Dairy', 48, 54, 20, 2],
  ['CRD-500G', 'Fresh Curd 500g', 'Dairy', 'CD-2612B', 'KMF Nandini Dairy', 12, 35, 15, 4],
  ['PNR-200G', 'Malai Paneer 200g', 'Dairy', 'PN-2612C', 'Milky Mist', 22, 95, 10, 9],
  ['BTR-100G', 'Salted Butter 100g', 'Dairy', 'BT-2611A', 'Amul', 30, 58, 10, 120],
  ['BRD-400G', 'Whole Wheat Bread 400g', 'Bakery', 'WB-2612D', 'Modern Bakers', 18, 45, 12, 3],
  ['BUN-6PK', 'Pav Buns (6 pack)', 'Bakery', 'PB-2612E', 'Modern Bakers', 6, 30, 10, -1],
  ['EGG-12', 'Farm Eggs (12)', 'Poultry', 'EG-2612F', 'Suguna Farms', 40, 84, 15, 14],
  ['TOM-1KG', 'Tomatoes 1kg', 'Vegetables', 'TM-2612G', 'Hopcoms Bengaluru', 25, 32, 10, 5],
  ['ONI-1KG', 'Onions 1kg', 'Vegetables', 'ON-2612H', 'Hopcoms Bengaluru', 60, 38, 20, 30],
  ['SPN-250G', 'Spinach Bunch 250g', 'Vegetables', 'SP-2612I', 'Hopcoms Bengaluru', 8, 20, 10, -2],
  ['BAN-1DZ', 'Robusta Bananas (dozen)', 'Fruits', 'BN-2612J', 'Hopcoms Bengaluru', 15, 60, 8, 6],
  ['APL-1KG', 'Shimla Apples 1kg', 'Fruits', 'AP-2612K', 'Himachal Orchards', 20, 180, 8, 25],
  ['RIC-5KG', 'Sona Masoori Rice 5kg', 'Staples', 'SM-2610A', 'India Gate', 35, 420, 10, 300],
  ['ATA-5KG', 'Whole Wheat Atta 5kg', 'Staples', 'AT-2611B', 'Aashirvaad', 4, 285, 8, 150],
  ['DAL-1KG', 'Toor Dal 1kg', 'Staples', 'TD-2611C', 'Tata Sampann', 26, 165, 10, 200],
  ['OIL-1L', 'Sunflower Oil 1L', 'Staples', 'SO-2611D', 'Fortune', 30, 145, 12, 240],
  ['JCE-1L', 'Mixed Fruit Juice 1L', 'Beverages', 'MJ-2612L', 'Real', 18, 120, 6, 45],
  ['CHK-500G', 'Chicken Breast 500g', 'Poultry', 'CB-2612M', 'Licious', 10, 260, 5, 1]
];

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Batch.deleteMany({}), StockMovement.deleteMany({})]);

  // create() one by one so the password-hashing hook runs for each user.
  const [manager, clerk] = await Promise.all(users.map((u) => User.create(u)));

  const createdBatches = await Batch.insertMany(
    batches.map(([sku, name, category, batchCode, supplier, quantity, unitPrice, reorderLevel, days]) => ({
      sku,
      name,
      category,
      batchCode,
      supplier,
      quantity,
      unitPrice,
      reorderLevel,
      expiryDate: inDays(days),
      createdBy: manager._id
    }))
  );

  // Opening stock entries, plus a few sales and deliveries so the audit log has history.
  const movements = [];
  createdBatches.forEach((b, i) => {
    const sold = i % 3 === 0 ? Math.min(5, b.quantity) : 0;
    movements.push({
      batch: b._id,
      type: 'IN',
      quantity: b.quantity + sold,
      balanceAfter: b.quantity + sold,
      reason: `Opening stock from ${b.supplier}`,
      performedBy: manager._id,
      createdAt: new Date(Date.now() - (3 * day) + i * 60000)
    });
    if (sold) {
      movements.push({
        batch: b._id,
        type: 'OUT',
        quantity: sold,
        balanceAfter: b.quantity,
        reason: 'Counter sales',
        performedBy: clerk._id,
        createdAt: new Date(Date.now() - day + i * 60000)
      });
    }
  });
  await StockMovement.insertMany(movements);

  console.log(`Seeded ${users.length} users, ${createdBatches.length} batches, ${movements.length} movements.`);
  console.log('Manager login: manager@stockshelf.in (password: SEED_MANAGER_PASSWORD in .env)');
  console.log('Clerk login:   clerk@stockshelf.in (password: SEED_CLERK_PASSWORD in .env)');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
