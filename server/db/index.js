import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'aarthik.db');
const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON;');

export function initDB() {
  // Schema creation
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      occupation TEXT DEFAULT 'Salaried',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      note TEXT DEFAULT '',
      source TEXT DEFAULT 'manual',
      confidence REAL DEFAULT 1.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      monthly_limit REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, category),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedDemoUserIfEmpty();
}

function seedDemoUserIfEmpty() {
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('aarav@aarthik.in');
  if (existingUser) return;

  const passwordHash = bcrypt.hashSync('password123', 10);
  const insertUser = db.prepare(`
    INSERT INTO users (email, password_hash, name, occupation)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = insertUser.run('aarav@aarthik.in', passwordHash, 'Aarav Sharma', 'Senior UX Engineer & Freelancer');
  const userId = result.lastInsertRowid;

  // Insert Default Budgets
  const insertBudget = db.prepare(`
    INSERT INTO budgets (user_id, category, monthly_limit)
    VALUES (?, ?, ?)
  `);

  const budgets = [
    { category: 'Rent & Housing', limit: 35000 },
    { category: 'Groceries & Essentials', limit: 16000 },
    { category: 'Food & Dining', limit: 10000 },
    { category: 'Fuel & Transport', limit: 9000 },
    { category: 'Subscriptions & Bills', limit: 6500 },
    { category: 'Health & Wellness', limit: 8000 },
    { category: 'Electronics & Work', limit: 25000 },
    { category: 'Personal & Leisure', limit: 12000 },
  ];

  for (const b of budgets) {
    insertBudget.run(userId, b.category, b.limit);
  }

  // Realistic 3-Month Indian Dataset (August 2026, September 2026, October 2026)
  const insertTx = db.prepare(`
    INSERT INTO transactions (user_id, amount, type, category, date, note, source, confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transactions = [
    // === OCTOBER 2026 ===
    { amount: 145000, type: 'income', category: 'Salary', date: '2026-10-01', note: 'Monthly Salary - Razorpay Tech Bengaluru', source: 'manual', confidence: 1.0 },
    { amount: 42000, type: 'income', category: 'Freelance', date: '2026-10-03', note: 'Fintech Mobile Design Sprint Retainer', source: 'manual', confidence: 1.0 },
    { amount: 32000, type: 'expense', category: 'Rent & Housing', date: '2026-10-02', note: 'Apartment Rent via UPI Indiranagar', source: 'manual', confidence: 1.0 },
    { amount: 7450, type: 'expense', category: 'Groceries & Essentials', date: '2026-10-02', note: 'Nature Basket Organic Monthly Supplies', source: 'manual', confidence: 1.0 },
    { amount: 2890, type: 'expense', category: 'Groceries & Essentials', date: '2026-10-04', note: 'Blinkit Instant Delivery 15m', source: 'manual', confidence: 1.0 },
    { amount: 1680, type: 'expense', category: 'Food & Dining', date: '2026-10-03', note: 'Swiggy Gourmet - Copper Chimney Dinner', source: 'manual', confidence: 1.0 },
    { amount: 840, type: 'expense', category: 'Food & Dining', date: '2026-10-05', note: 'Blue Tokai Roasters Specialty Coffee', source: 'manual', confidence: 1.0 },
    { amount: 3200, type: 'expense', category: 'Fuel & Transport', date: '2026-10-04', note: 'Shell V-Power Fuel Station Varthur', source: 'manual', confidence: 1.0 },
    { amount: 890, type: 'expense', category: 'Fuel & Transport', date: '2026-10-06', note: 'Uber Premier Kempegowda Intl Airport', source: 'manual', confidence: 1.0 },
    { amount: 2450, type: 'expense', category: 'Subscriptions & Bills', date: '2026-10-05', note: 'BESCOM Electricity Bill online pay', source: 'manual', confidence: 1.0 },
    { amount: 1299, type: 'expense', category: 'Subscriptions & Bills', date: '2026-10-05', note: 'ACT Fibernet Gigabit Fiber Broadband', source: 'manual', confidence: 1.0 },
    { amount: 699, type: 'expense', category: 'Subscriptions & Bills', date: '2026-10-06', note: 'Netflix India 4K Family UHD', source: 'manual', confidence: 1.0 },
    { amount: 179, type: 'expense', category: 'Subscriptions & Bills', date: '2026-10-07', note: 'Spotify Premium Individual Subscription', source: 'manual', confidence: 1.0 },
    { amount: 2500, type: 'expense', category: 'Health & Wellness', date: '2026-10-06', note: 'Cult.fit Fitness Center Elite Pass', source: 'manual', confidence: 1.0 },
    { amount: 1420, type: 'expense', category: 'Health & Wellness', date: '2026-10-07', note: 'Apollo Pharmacy Multivitamins & First Aid', source: 'manual', confidence: 1.0 },
    { amount: 480, type: 'expense', category: 'Personal & Leisure', date: '2026-10-08', note: 'UPI Chai Point Afternoon refreshments', source: 'manual', confidence: 1.0 },

    // === SEPTEMBER 2026 ===
    { amount: 145000, type: 'income', category: 'Salary', date: '2026-09-01', note: 'Monthly Salary - Razorpay Tech Bengaluru', source: 'manual', confidence: 1.0 },
    { amount: 38000, type: 'income', category: 'Freelance', date: '2026-09-12', note: 'Brand Guidelines Figma deliverables payout', source: 'manual', confidence: 1.0 },
    { amount: 32000, type: 'expense', category: 'Rent & Housing', date: '2026-09-02', note: 'Apartment Rent via UPI Indiranagar', source: 'manual', confidence: 1.0 },
    { amount: 54999, type: 'expense', category: 'Electronics & Work', date: '2026-09-15', note: 'Apple Studio Display Refurbished - Croma Indiranagar', source: 'receipt', confidence: 1.0 }, // Irregular large expense!
    { amount: 8200, type: 'expense', category: 'Groceries & Essentials', date: '2026-09-03', note: 'BigBasket Monthly Pantry Ration', source: 'manual', confidence: 1.0 },
    { amount: 3450, type: 'expense', category: 'Groceries & Essentials', date: '2026-09-18', note: 'Zepto Quick Essentials & Snacks', source: 'manual', confidence: 1.0 },
    { amount: 2450, type: 'expense', category: 'Food & Dining', date: '2026-09-07', note: 'Zomato Dining - Toit Brewpub Indiranagar', source: 'manual', confidence: 1.0 },
    { amount: 1890, type: 'expense', category: 'Food & Dining', date: '2026-09-14', note: 'Swiggy Asian Box Delivery', source: 'manual', confidence: 1.0 },
    { amount: 1250, type: 'expense', category: 'Food & Dining', date: '2026-09-22', note: 'Third Wave Coffee Roasters Meetup', source: 'manual', confidence: 1.0 },
    { amount: 3500, type: 'expense', category: 'Fuel & Transport', date: '2026-09-08', note: 'Indian Oil XP95 Petrol Full Tank', source: 'manual', confidence: 1.0 },
    { amount: 1450, type: 'expense', category: 'Fuel & Transport', date: '2026-09-25', note: 'Fastag Automatic Toll Recharge', source: 'manual', confidence: 1.0 },
    { amount: 2310, type: 'expense', category: 'Subscriptions & Bills', date: '2026-09-05', note: 'BESCOM Electricity Bill online pay', source: 'manual', confidence: 1.0 },
    { amount: 1299, type: 'expense', category: 'Subscriptions & Bills', date: '2026-09-05', note: 'ACT Fibernet Gigabit Fiber Broadband', source: 'manual', confidence: 1.0 },
    { amount: 1990, type: 'expense', category: 'Personal & Leisure', date: '2026-09-20', note: 'PVR IMAX Movie Tickets & Snacks', source: 'manual', confidence: 1.0 },

    // === AUGUST 2026 ===
    { amount: 145000, type: 'income', category: 'Salary', date: '2026-08-01', note: 'Monthly Salary - Razorpay Tech Bengaluru', source: 'manual', confidence: 1.0 },
    { amount: 35000, type: 'income', category: 'Freelance', date: '2026-08-10', note: 'Design Audit for Early Stage SaaS', source: 'manual', confidence: 1.0 },
    { amount: 32000, type: 'expense', category: 'Rent & Housing', date: '2026-08-02', note: 'Apartment Rent via UPI Indiranagar', source: 'manual', confidence: 1.0 },
    { amount: 38000, type: 'expense', category: 'Health & Wellness', date: '2026-08-14', note: 'Annual Health Insurance Premium - HDFC ERGO My:Health', source: 'pdf', confidence: 1.0 }, // Large annual expense
    { amount: 6800, type: 'expense', category: 'Groceries & Essentials', date: '2026-08-04', note: 'Supermarket Grocery Haul', source: 'manual', confidence: 1.0 },
    { amount: 2400, type: 'expense', category: 'Groceries & Essentials', date: '2026-08-19', note: 'Blinkit Instant Groceries', source: 'manual', confidence: 1.0 },
    { amount: 2150, type: 'expense', category: 'Food & Dining', date: '2026-08-08', note: 'Swiggy North Indian Dinner', source: 'manual', confidence: 1.0 },
    { amount: 1400, type: 'expense', category: 'Food & Dining', date: '2026-08-23', note: 'Socials Cafe Lunch meeting', source: 'manual', confidence: 1.0 },
    { amount: 3100, type: 'expense', category: 'Fuel & Transport', date: '2026-08-09', note: 'HP Petrol Pump Bangalore', source: 'manual', confidence: 1.0 },
    { amount: 1100, type: 'expense', category: 'Fuel & Transport', date: '2026-08-28', note: 'Namma Metro Smart Card Recharge', source: 'manual', confidence: 1.0 },
    { amount: 2100, type: 'expense', category: 'Subscriptions & Bills', date: '2026-08-05', note: 'BESCOM Electricity Bill online pay', source: 'manual', confidence: 1.0 },
    { amount: 1299, type: 'expense', category: 'Subscriptions & Bills', date: '2026-08-05', note: 'ACT Fibernet Gigabit Fiber Broadband', source: 'manual', confidence: 1.0 },
  ];

  for (const tx of transactions) {
    insertTx.run(userId, tx.amount, tx.type, tx.category, tx.date, tx.note, tx.source, tx.confidence);
  }

  console.log(`[Aarthik DB] Initialized SQLite and seeded demo user ${userId} with 3 months of data.`);
}

export default db;
