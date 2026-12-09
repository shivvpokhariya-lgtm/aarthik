import express from 'express';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';
import {
  isValidMonthKey,
  isValidDateString,
  cleanAmount,
  cleanText,
  cleanSource,
  cleanConfidence,
} from '../utils/validate.js';

const router = express.Router();

// Enforce auth on all transaction operations
router.use(requireAuth);

const DEFAULT_LIST_LIMIT = 1000;
const MAX_LIST_LIMIT = 5000;

function monthFilter(value) {
  return value && value !== 'all' && isValidMonthKey(value) ? value : null;
}

// GET /api/transactions with optional month, category, search, type filters + pagination
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { month, category, search, type } = req.query;

    const monthKey = monthFilter(month);
    const typeFilter = ['income', 'expense'].includes(type) ? type : null;

    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [userId];

    if (monthKey) {
      query += " AND strftime('%Y-%m', date) = ?";
      params.push(monthKey);
    }

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(String(category).slice(0, 60));
    }

    if (typeFilter) {
      query += ' AND type = ?';
      params.push(typeFilter);
    }

    if (search && search.trim()) {
      query += ' AND (note LIKE ? OR category LIKE ?)';
      const term = `%${search.trim().slice(0, 100)}%`;
      params.push(term, term);
    }

    query += ' ORDER BY date DESC, id DESC';

    // Pagination: ?limit=&offset= (defaults keep old "return everything" clients working
    // for normal ledgers while protecting the server from unbounded reads)
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIST_LIMIT, 1),
      MAX_LIST_LIMIT
    );
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const transactions = db.prepare(query).all(...params);

    // Compute aggregate summary for the current view/filter
    let summaryQuery = 'SELECT type, SUM(amount) as total FROM transactions WHERE user_id = ?';
    const summaryParams = [userId];

    if (monthKey) {
      summaryQuery += " AND strftime('%Y-%m', date) = ?";
      summaryParams.push(monthKey);
    }

    if (category && category !== 'all') {
      summaryQuery += ' AND category = ?';
      summaryParams.push(String(category).slice(0, 60));
    }

    summaryQuery += ' GROUP BY type';
    const totals = db.prepare(summaryQuery).all(...summaryParams);

    let income = 0;
    let expenses = 0;
    for (const t of totals) {
      if (t.type === 'income') income = t.total;
      if (t.type === 'expense') expenses = t.total;
    }

    // Expense breakdown by category for Money Field
    let catQuery = `
      SELECT category as name, SUM(amount) as amount
      FROM transactions
      WHERE user_id = ? AND type = 'expense'
    `;
    const catParams = [userId];

    if (monthKey) {
      catQuery += " AND strftime('%Y-%m', date) = ?";
      catParams.push(monthKey);
    }

    catQuery += ' GROUP BY category ORDER BY amount DESC';
    const categories = db.prepare(catQuery).all(...catParams);

    // List of distinct months available in user data
    const months = db.prepare(`
      SELECT DISTINCT strftime('%Y-%m', date) as month
      FROM transactions
      WHERE user_id = ?
      ORDER BY month DESC
    `).all(userId).map(m => m.month);

    res.json({
      transactions,
      summary: {
        income,
        expenses,
        remaining: income - expenses,
      },
      categories,
      availableMonths: months,
    });
  } catch (err) {
    console.error('Fetch transactions error:', err);
    res.status(500).json({ error: 'Failed to retrieve transactions.' });
  }
});

// POST /api/transactions - Add new transaction
router.post('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, type, category, date, note, source, confidence } = req.body;

    const cleanAmt = cleanAmount(amount);
    const cleanCat = cleanText(category, 60);
    if (!cleanAmt || !type || !cleanCat || !date) {
      return res.status(400).json({ error: 'Amount, type, category, and date are required.' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be either income or expense.' });
    }
    if (!isValidDateString(date)) {
      return res.status(400).json({ error: 'Date must be a valid calendar date (YYYY-MM-DD).' });
    }

    const insert = db.prepare(`
      INSERT INTO transactions (user_id, amount, type, category, date, note, source, confidence)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      userId,
      cleanAmt,
      type,
      cleanCat,
      date,
      cleanText(note, 500) || '',
      cleanSource(source),
      cleanConfidence(confidence)
    );

    const created = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?')
      .get(result.lastInsertRowid, userId);

    res.status(201).json({ transaction: created });
  } catch (err) {
    console.error('Create transaction error:', err);
    res.status(500).json({ error: 'Failed to save transaction.' });
  }
});

// PUT /api/transactions/:id - Edit existing transaction
router.put('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const txId = req.params.id;
    const { amount, type, category, date, note } = req.body;

    const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?').get(txId, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Transaction not found or access denied.' });
    }

    if (type !== undefined && !['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be either income or expense.' });
    }
    if (amount !== undefined && cleanAmount(amount) === null) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }
    if (date !== undefined && !isValidDateString(date)) {
      return res.status(400).json({ error: 'Date must be a valid calendar date (YYYY-MM-DD).' });
    }
    if (category !== undefined && cleanText(category, 60) === null) {
      return res.status(400).json({ error: 'Category must be a non-empty name.' });
    }

    db.prepare(`
      UPDATE transactions
      SET amount = COALESCE(?, amount),
          type = COALESCE(?, type),
          category = COALESCE(?, category),
          date = COALESCE(?, date),
          note = COALESCE(?, note)
      WHERE id = ? AND user_id = ?
    `).run(
      amount !== undefined ? cleanAmount(amount) : null,
      type || null,
      category !== undefined ? cleanText(category, 60) : null,
      date || null,
      note !== undefined ? (cleanText(note, 500) || '') : null,
      txId,
      userId
    );

    const updated = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(txId, userId);
    res.json({ transaction: updated });
  } catch (err) {
    console.error('Update transaction error:', err);
    res.status(500).json({ error: 'Failed to update transaction.' });
  }
});

// DELETE /api/transactions/:id - Delete transaction
router.delete('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const txId = req.params.id;

    const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?').get(txId, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Transaction not found or access denied.' });
    }

    db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(txId, userId);
    res.json({ success: true, message: 'Transaction deleted.' });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ error: 'Failed to delete transaction.' });
  }
});

export default router;
