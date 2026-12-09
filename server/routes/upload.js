import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';
import { parseCSVStatement, parseTextStatement } from '../utils/statementParser.js';
import {
  isValidDateString,
  cleanAmount,
  cleanText,
  cleanSource,
  cleanConfidence,
} from '../utils/validate.js';

const router = express.Router();
router.use(requireAuth);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, '../uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_ROWS_PER_IMPORT = 1000;

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const ok = /\.(csv|txt)$/i.test(file.originalname || '');
    if (!ok) return cb(new Error('Only .csv and .txt statement files are supported.'));
    cb(null, true);
  },
});

// POST /api/upload/parse - Extracts statement rows for review screen (NOT saved yet)
router.post('/parse', upload.single('statementFile'), async (req, res) => {
  try {
    let content = '';

    if (req.file) {
      const filePath = req.file.path;
      try {
        const fileData = fs.readFileSync(filePath, 'utf8');
        content = fileData;
      } finally {
        // Always cleanup temporary upload file
        try { fs.unlinkSync(filePath); } catch (e) { /* already gone */ }
      }
    } else if (req.body.rawText) {
      content = String(req.body.rawText).slice(0, 2_000_000); // 2MB paste cap
    } else {
      return res.status(400).json({ error: 'Please upload a CSV/TXT statement file or paste statement text.' });
    }

    let parsedRows = [];
    const firstLine = content.split(/\r?\n/)[0] || '';
    if (firstLine.includes(',')) {
      parsedRows = parseCSVStatement(content);
    } else {
      parsedRows = parseTextStatement(content);
    }

    if (parsedRows.length === 0) {
      return res.status(422).json({
        error: 'No recognizable transaction rows were found. Please check file format.'
      });
    }

    res.json({
      message: `Parsed ${parsedRows.length} rows for review.`,
      rows: parsedRows.slice(0, MAX_ROWS_PER_IMPORT),
      truncated: parsedRows.length > MAX_ROWS_PER_IMPORT,
    });
  } catch (err) {
    console.error('Statement parse error:', err);
    const msg = err.message && err.message.startsWith('Only .csv')
      ? err.message
      : 'Failed to process statement file.';
    res.status(err.message && err.message.startsWith('Only .csv') ? 400 : 500).json({ error: msg });
  }
});

// POST /api/upload/confirm - Saves reviewed rows to the database
router.post('/confirm', (req, res) => {
  try {
    const userId = req.user.id;
    const { rows } = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'No transactions selected for saving.' });
    }
    if (rows.length > MAX_ROWS_PER_IMPORT) {
      return res.status(400).json({ error: `Too many rows at once (max ${MAX_ROWS_PER_IMPORT}).` });
    }

    const insertTx = db.prepare(`
      INSERT INTO transactions (user_id, amount, type, category, date, note, source, confidence)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let savedCount = 0;
    let skippedCount = 0;
    for (const r of rows) {
      if (!r.included && r.included !== undefined) continue;

      const amount = cleanAmount(r.amount);
      const category = cleanText(r.category, 60);
      const dateOk = isValidDateString(r.date);
      if (!amount || !category || !dateOk) {
        skippedCount += 1;
        continue;
      }

      insertTx.run(
        userId,
        amount,
        r.type === 'income' ? 'income' : 'expense',
        category,
        r.date,
        cleanText(r.note, 500) || 'Uploaded Statement Line',
        cleanSource(r.source || 'statement'),
        cleanConfidence(r.confidence)
      );
      savedCount++;
    }

    res.json({
      success: true,
      message: `Successfully saved ${savedCount} transactions to your ledger.` +
        (skippedCount ? ` ${skippedCount} rows were skipped (invalid amount, date, or category).` : ''),
      count: savedCount,
      skipped: skippedCount,
    });
  } catch (err) {
    console.error('Confirm transactions error:', err);
    res.status(500).json({ error: 'Failed to commit transactions to ledger.' });
  }
});

export default router;
