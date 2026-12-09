import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';
import { generateToken } from '../utils/jwt.js';

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LEN = 8;

function cleanEmail(email) {
  return String(email || '').toLowerCase().trim();
}

function publicUser(row) {
  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    occupation: row.occupation,
  };
}

// Sign up
router.post('/signup', async (req, res) => {
  const { email, password, name, occupation } = req.body;

  const clean = cleanEmail(email);
  if (!clean || !password || !String(name || '').trim()) {
    return res.status(400).json({ error: 'Email, password, and name are required.' });
  }
  if (!EMAIL_RE.test(clean)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (String(password).length < MIN_PASSWORD_LEN) {
    return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LEN} characters long.` });
  }
  if (String(name).trim().length > 80) {
    return res.status(400).json({ error: 'Name is too long (max 80 characters).' });
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(clean);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const insert = db.prepare(`
      INSERT INTO users (email, password_hash, name, occupation)
      VALUES (?, ?, ?, ?)
    `);

    const result = insert.run(clean, passwordHash, String(name).trim(), String(occupation || 'Salaried').slice(0, 80));
    const user = publicUser({
      id: result.lastInsertRowid,
      email: clean,
      name: String(name).trim(),
      occupation: String(occupation || 'Salaried').slice(0, 80),
    });

    // Initialize default starter budgets for new user
    const defaultBudgets = [
      { category: 'Rent & Housing', limit: 25000 },
      { category: 'Groceries & Essentials', limit: 12000 },
      { category: 'Food & Dining', limit: 8000 },
      { category: 'Fuel & Transport', limit: 6000 },
      { category: 'Subscriptions & Bills', limit: 4000 },
    ];
    const insertBudget = db.prepare('INSERT INTO budgets (user_id, category, monthly_limit) VALUES (?, ?, ?)');
    for (const b of defaultBudgets) {
      insertBudget.run(user.id, b.category, b.limit);
    }

    const token = generateToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const clean = cleanEmail(email);
  if (!clean || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(clean);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const userData = publicUser(user);
    const token = generateToken(userData);
    res.json({ user: userData, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// Demo account quick login (seeded local demo data; disable with DEMO_MODE=false)
router.post('/demo', (req, res) => {
  if (process.env.DEMO_MODE === 'false') {
    return res.status(404).json({ error: 'Demo login is disabled.' });
  }
  try {
    const user = db.prepare('SELECT id, email, name, occupation FROM users WHERE email = ?').get('aarav@aarthik.in');
    if (!user) {
      return res.status(404).json({ error: 'Demo user not seeded yet.' });
    }
    const token = generateToken(publicUser(user));
    res.json({ user: publicUser(user), token });
  } catch (err) {
    console.error('Demo login error:', err);
    res.status(500).json({ error: 'Could not log in as demo user.' });
  }
});

// Get current profile
router.get('/me', requireAuth, (req, res) => {
  try {
    const user = db.prepare('SELECT id, email, name, occupation, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// Edit profile
router.put('/profile', requireAuth, (req, res) => {
  const { name, occupation } = req.body;
  const cleanName = String(name || '').trim().slice(0, 80);
  const cleanOccupation = String(occupation || '').trim().slice(0, 80);
  try {
    db.prepare('UPDATE users SET name = COALESCE(?, name), occupation = COALESCE(?, occupation) WHERE id = ?')
      .run(cleanName || null, cleanOccupation || null, req.user.id);

    const user = db.prepare('SELECT id, email, name, occupation FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// Delete account and ALL data
router.delete('/delete-account', requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    // Explicit deletions ensuring full wipe (foreign keys also cascade)
    db.prepare('DELETE FROM transactions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM budgets WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM ai_conversations WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);

    res.json({ success: true, message: 'All your data and account have been permanently erased.' });
  } catch (err) {
    console.error('Account deletion error:', err);
    res.status(500).json({ error: 'Failed to delete account data.' });
  }
});

export default router;
