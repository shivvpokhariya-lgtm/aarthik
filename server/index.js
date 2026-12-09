import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load server/.env first so JWT_SECRET and friends are available everywhere
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config(); // also respect process env / parent .env

const app = express();
const PORT = process.env.PORT || 5001;
const isProd = process.env.NODE_ENV === 'production';

import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import uploadRoutes from './routes/upload.js';
import aiRoutes from './routes/ai.js';
import budgetRoutes from './routes/budgets.js';
import taxRoutes from './routes/tax.js';
import { initDB } from './db/index.js';
import { getJwtSecret } from './utils/jwt.js';
import { rateLimit } from './middleware/rateLimit.js';
import { securityHeaders } from './middleware/securityHeaders.js';

// Initialize SQLite database and seed demo data if needed
initDB();
// Ensure a real JWT secret exists (auto-generates + persists on first run)
getJwtSecret();

app.use(securityHeaders);

// CORS: same-origin in production (server serves the frontend itself).
// In dev, only allow the Vite dev server origin.
if (isProd) {
  app.use(cors({ origin: false }));
} else {
  app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
}

app.use(express.json({ limit: '1mb' }));

// Abuse protection on sensitive endpoints (in-memory, per IP)
const authLimiter = rateLimit({ windowMs: 60_000, max: 30 });
const aiLimiter = rateLimit({ windowMs: 60_000, max: 40 });
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
app.use('/api/auth/demo', authLimiter);
app.use('/api/ai/chat', aiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/tax', taxRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Aarthik Core',
    timestamp: new Date().toISOString(),
    tagline: 'Money, made visible.'
  });
});

// Serve frontend in production if built
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback for SPA routing in production
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  console.log(`[Aarthik Server] running on http://localhost:${PORT}`);
});
