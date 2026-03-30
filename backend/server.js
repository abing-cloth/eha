import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import pool from './database.js';
import productsRouter from './routes/products.js';
import movementsRouter from './routes/movements.js';
import statsRouter from './routes/stats.js';
import categoriesRouter from './routes/categories.js';
import zonesRouter from './routes/zones.js';
import suppliersRouter from './routes/suppliers.js';
import customersRouter from './routes/customers.js';
import salesRouter from './routes/sales.js';
import warehouseRouter from './routes/warehouse.js';
import stockOpnameRouter from './routes/stockOpname.js';
import receivingRouter from './routes/receiving.js';
import notificationsRouter from './routes/notifications.js';
import authRouter from './routes/auth.js';
import reportsRouter from './routes/reports.js';
import expensesRouter from './routes/expenses.js';
import periodsRouter from './routes/periods.js';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { authenticate, authorize } from './middleware/auth.js';
import { initTelegramBot } from './telegram.js';
import apiKeysRouter from './routes/apiKeys.js';
import aiChatRouter from './routes/aiChat.js';
import externalRouter from './routes/external.js';
import aiccCompatRouter from './routes/aicc-compat.js';
import { startAICCPush } from './aicc-push.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy (Nginx)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error('CORS blocked'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));

// Global rate limit (for dashboard users, excludes /api/v1 and /api/external)
const globalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'development' || req.path.startsWith('/api/v1') || req.path.startsWith('/api/external'),
  message: { error: 'Terlalu banyak request, coba lagi nanti' },
});
app.use('/api/', globalLimiter);

// Strict rate limit for auth endpoints (anti-bruteforce)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'development',
  message: { error: 'Terlalu banyak percobaan login, coba lagi dalam 15 menit' },
});

// Health check (public)
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Navexa WMS Backend is running' });
});

// Public routes (no auth required)
app.use('/api/auth/login', authLimiter);
app.use('/api/auth', authRouter);

// Protected routes (require JWT)
app.use('/api/products', authenticate, productsRouter);
app.use('/api/movements', authenticate, movementsRouter);
app.use('/api/stats', authenticate, statsRouter);
app.use('/api/categories', authenticate, categoriesRouter);
app.use('/api/zones', authenticate, zonesRouter);
app.use('/api/suppliers', authenticate, suppliersRouter);
app.use('/api/customers', authenticate, customersRouter);
app.use('/api/sales', authenticate, salesRouter);
app.use('/api/warehouse', authenticate, warehouseRouter);
app.use('/api/stock-opname', authenticate, stockOpnameRouter);
app.use('/api/receiving', authenticate, receivingRouter);
app.use('/api/notifications', authenticate, notificationsRouter);
app.use('/api/reports', authenticate, reportsRouter);
app.use('/api/expenses', authenticate, expensesRouter);
app.use('/api/periods', authenticate, periodsRouter);
app.use('/api/ai-chat', authenticate, aiChatRouter);

// API key management (owner only)
app.use('/api/api-keys', authenticate, authorize('owner'), apiKeysRouter);

// External API (API key auth, separate rate limit)
const externalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded' },
});
app.use('/api/external', externalLimiter, externalRouter);

// AI CC compatible endpoints (/api/v1/*)
app.use('/api/v1', externalLimiter, aiccCompatRouter);

// Initialize database
async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database...');
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
    await pool.query(schema);

    // Load real product data if products table is empty
    const { rows } = await pool.query('SELECT COUNT(*) FROM products');
    if (Number.parseInt(rows[0].count) === 0) {
      console.log('🔄 Loading product catalog...');
      const productData = readFileSync(join(__dirname, 'real-products-complete.sql'), 'utf-8');
      await pool.query(productData);
      console.log('✅ Product catalog loaded (560 SKUs)');
    }

    // Seed default owner if no users exist
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    if (Number.parseInt(userCount.rows[0].count) === 0) {
      const defaultPassword = process.env.DEFAULT_OWNER_PASSWORD || 'eha2026';
      const hash = await bcrypt.hash(defaultPassword, 10);
      await pool.query(
        `INSERT INTO users (username, password_hash, full_name, role)
         VALUES ('owner', $1, 'Indah Cika', 'owner')`,
        [hash]
      );
      console.log('✅ Default owner created (username: owner)');
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
}

// Start server
async function startServer() {
  try {
    // Wait for database connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connection established');

    // Initialize database schema
    await initializeDatabase();

    // Start Telegram bot
    initTelegramBot();

    // Start AI Command Center push
    startAICCPush();

    app.listen(PORT, () => {
      console.log(`🚀 Navexa WMS Backend running on port ${PORT}`);
      console.log(`📊 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
