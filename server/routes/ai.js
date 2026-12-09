import express from 'express';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';
import { askAI } from '../ai/index.js';
import { isValidMonthKey } from '../utils/validate.js';

const router = express.Router();
router.use(requireAuth);

const MAX_QUESTION_LEN = 1000;

// GET /api/ai/status - Which AI mode is active (lets the UI label itself honestly)
router.get('/status', (req, res) => {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const hasKey = Boolean(process.env.AI_API_KEY);
  const live = hasKey && (provider === 'gemini' || provider === 'openai');
  res.json({
    mode: live ? 'live' : 'mock',
    provider: live ? provider : 'local-mock',
    figuresComputedLocally: true,
  });
});

/**
 * Computes deterministic financial metrics from SQL for the user
 */
function buildComputedContext(userId, selectedMonth = null) {
  // Determine current active month
  const targetMonth = selectedMonth || new Date().toISOString().slice(0, 7); // '2026-10'

  // Current Month summary
  const currentIncomeRow = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM transactions 
    WHERE user_id = ? AND type = 'income' AND strftime('%Y-%m', date) = ?
  `).get(userId, targetMonth);

  const currentExpenseRow = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM transactions 
    WHERE user_id = ? AND type = 'expense' AND strftime('%Y-%m', date) = ?
  `).get(userId, targetMonth);

  const currentCategories = db.prepare(`
    SELECT category as name, SUM(amount) as amount 
    FROM transactions 
    WHERE user_id = ? AND type = 'expense' AND strftime('%Y-%m', date) = ?
    GROUP BY category 
    ORDER BY amount DESC
  `).all(userId, targetMonth);

  // Previous month summary
  const prevDate = new Date(`${targetMonth}-01`);
  prevDate.setMonth(prevDate.getMonth() - 1);
  const prevMonth = prevDate.toISOString().slice(0, 7);

  const prevIncomeRow = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM transactions 
    WHERE user_id = ? AND type = 'income' AND strftime('%Y-%m', date) = ?
  `).get(userId, prevMonth);

  const prevExpenseRow = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM transactions 
    WHERE user_id = ? AND type = 'expense' AND strftime('%Y-%m', date) = ?
  `).get(userId, prevMonth);

  const prevCategories = db.prepare(`
    SELECT category as name, SUM(amount) as amount 
    FROM transactions 
    WHERE user_id = ? AND type = 'expense' AND strftime('%Y-%m', date) = ?
    GROUP BY category 
    ORDER BY amount DESC
  `).all(userId, prevMonth);

  // Budgets vs Actuals for target month
  const budgets = db.prepare('SELECT category, monthly_limit as "limit" FROM budgets WHERE user_id = ?').all(userId);
  const budgetStatus = budgets.map(b => {
    const spentRow = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as spent 
      FROM transactions 
      WHERE user_id = ? AND type = 'expense' AND category = ? AND strftime('%Y-%m', date) = ?
    `).get(userId, b.category, targetMonth);
    const spent = spentRow.spent || 0;
    const ratio = b.limit > 0 ? (spent / b.limit) : 0;
    let status = 'under';
    if (ratio >= 1.0) status = 'over';
    else if (ratio >= 0.70) status = 'warning';

    return {
      category: b.category,
      limit: b.limit,
      spent,
      ratio,
      status,
      diff: spent - b.limit,
    };
  });

  // Top spends for context
  const topSpends = db.prepare(`
    SELECT amount, category, date, note 
    FROM transactions 
    WHERE user_id = ? AND type = 'expense' AND strftime('%Y-%m', date) = ?
    ORDER BY amount DESC 
    LIMIT 5
  `).all(userId, targetMonth);

  return {
    currentMonth: {
      name: targetMonth,
      income: currentIncomeRow.total,
      expenses: currentExpenseRow.total,
      categories: currentCategories,
    },
    previousMonth: {
      name: prevMonth,
      income: prevIncomeRow.total,
      expenses: prevExpenseRow.total,
      categories: prevCategories,
    },
    budgets: budgetStatus,
    topSpends,
  };
}

// POST /api/ai/chat - Ask question about user's own data
router.post('/chat', async (req, res) => {
  try {
    const userId = req.user.id;
    const { question, month } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Question is required.' });
    }
    if (question.trim().length > MAX_QUESTION_LEN) {
      return res.status(400).json({ error: `Question is too long (max ${MAX_QUESTION_LEN} characters).` });
    }
    const monthKey = isValidMonthKey(month) ? month : null;

    // Save user question to history
    db.prepare('INSERT INTO ai_conversations (user_id, role, content) VALUES (?, ?, ?)')
      .run(userId, 'user', question.trim());

    // Fetch computed facts strictly from SQL
    const context = buildComputedContext(userId, monthKey);

    // Call askAI entry point
    const aiResponse = await askAI([{ role: 'user', content: question.trim() }], context);

    // Save assistant reply to history
    db.prepare('INSERT INTO ai_conversations (user_id, role, content) VALUES (?, ?, ?)')
      .run(userId, 'assistant', aiResponse.content);

    res.json({
      answer: aiResponse.content,
      mode: aiResponse.mode, // 'mock' or 'live'
    });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({ error: 'Failed to generate response.' });
  }
});

// GET /api/ai/history - Retrieve conversation history
router.get('/history', (req, res) => {
  try {
    const userId = req.user.id;
    const history = db.prepare(`
      SELECT id, role, content, created_at 
      FROM ai_conversations 
      WHERE user_id = ? 
      ORDER BY id ASC 
      LIMIT 50
    `).all(userId);
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve conversation history.' });
  }
});

// DELETE /api/ai/history - Clear conversation history
router.delete('/history', (req, res) => {
  try {
    const userId = req.user.id;
    db.prepare('DELETE FROM ai_conversations WHERE user_id = ?').run(userId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear conversation history.' });
  }
});

// GET /api/ai/budget-warnings - Generates sentence-based budget explanations
router.get('/budget-warnings', (req, res) => {
  try {
    const userId = req.user.id;
    const { month } = req.query;
    const context = buildComputedContext(userId, isValidMonthKey(month) ? month : null);

    const warnings = [];
    for (const b of context.budgets) {
      if (b.status === 'over') {
        const overAmt = b.diff.toLocaleString('en-IN');
        warnings.push({
          category: b.category,
          level: 'critical',
          sentence: `${b.category} is ₹${overAmt} over the ₹${b.limit.toLocaleString('en-IN')} limit, driven by recorded transactions this period.`
        });
      } else if (b.status === 'warning') {
        warnings.push({
          category: b.category,
          level: 'caution',
          sentence: `${b.category} has reached ${(b.ratio * 100).toFixed(0)}% of its ₹${b.limit.toLocaleString('en-IN')} threshold.`
        });
      }
    }

    res.json({ warnings });
  } catch (err) {
    console.error('Budget warnings error:', err);
    res.status(500).json({ error: 'Failed to compute warnings.' });
  }
});

export default router;
