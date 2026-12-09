import express from 'express';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';
import { isValidMonthKey, cleanAmount } from '../utils/validate.js';

const router = express.Router();
router.use(requireAuth);

// GET /api/budgets - Get user's category limits and current spending
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { month } = req.query;
    const targetMonth = isValidMonthKey(month)
      ? month
      : new Date().toISOString().slice(0, 7);

    // Single query: budgets left-joined with that month's spend (no N+1)
    const rows = db.prepare(`
      SELECT b.id, b.category, b.monthly_limit,
             COALESCE(SUM(CASE WHEN strftime('%Y-%m', t.date) = ? THEN t.amount ELSE 0 END), 0) as spent
      FROM budgets b
      LEFT JOIN transactions t
        ON t.user_id = b.user_id
        AND t.category = b.category
        AND t.type = 'expense'
      WHERE b.user_id = ?
      GROUP BY b.id, b.category, b.monthly_limit
      ORDER BY b.monthly_limit DESC
    `).all(targetMonth, userId);

    const budgetsWithSpend = rows.map((b) => {
      const spent = b.spent || 0;
      const ratio = b.monthly_limit > 0 ? spent / b.monthly_limit : 0;

      let status = 'under'; // < 70%
      if (ratio >= 1.0) status = 'over'; // over 100%
      else if (ratio >= 0.70) status = 'warning'; // 70-100%

      return {
        id: b.id,
        category: b.category,
        limit: b.monthly_limit,
        spent,
        remaining: Math.max(0, b.monthly_limit - spent),
        overBy: Math.max(0, spent - b.monthly_limit),
        ratio,
        status,
      };
    });

    res.json({ budgets: budgetsWithSpend, month: targetMonth });
  } catch (err) {
    console.error('Fetch budgets error:', err);
    res.status(500).json({ error: 'Failed to retrieve budgets.' });
  }
});

// PUT /api/budgets/:category - Update monthly limit for category
router.put('/:category', (req, res) => {
  try {
    const userId = req.user.id;
    const category = decodeURIComponent(req.params.category || '').trim().slice(0, 60);
    const { limit } = req.body;

    if (!category) {
      return res.status(400).json({ error: 'Category is required.' });
    }
    const cleanLimit = cleanAmount(limit);
    // cleanAmount rejects 0; a zero limit is allowed explicitly ("no spending")
    const finalLimit = Number(limit) === 0 ? 0 : cleanLimit;
    if (finalLimit === null || finalLimit === undefined) {
      return res.status(400).json({ error: 'Limit must be a valid non-negative amount.' });
    }

    db.prepare(`
      INSERT INTO budgets (user_id, category, monthly_limit)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, category) DO UPDATE SET monthly_limit = excluded.monthly_limit
    `).run(userId, category, finalLimit);

    res.json({ success: true, message: `Budget updated for ${category}` });
  } catch (err) {
    console.error('Update budget error:', err);
    res.status(500).json({ error: 'Failed to update budget.' });
  }
});

// GET /api/budgets/analytics - Trend over time and category distribution
router.get('/analytics', (req, res) => {
  try {
    const userId = req.user.id;

    // Monthly trends (inflow vs outflow across distinct months)
    const monthlyData = db.prepare(`
      SELECT
        strftime('%Y-%m', date) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE user_id = ?
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month ASC
    `).all(userId);

    // Format for charting
    const trends = monthlyData.map(m => {
      const d = new Date(`${m.month}-01`);
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      return {
        key: m.month,
        label,
        income: m.income || 0,
        expense: m.expense || 0,
        net: (m.income || 0) - (m.expense || 0),
      };
    });

    res.json({ trends });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to retrieve analytics.' });
  }
});

export default router;
