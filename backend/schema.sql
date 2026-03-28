-- Navexa WMS Database Schema

-- Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  color VARCHAR(20) DEFAULT '#6C5CE7',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Warehouse Zones Table
CREATE TABLE IF NOT EXISTS warehouse_zones (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  capacity INTEGER NOT NULL,
  current_stock INTEGER DEFAULT 0,
  location VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INTEGER REFERENCES categories(id),
  quantity INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 10,
  zone_id INTEGER REFERENCES warehouse_zones(id),
  price DECIMAL(10, 2) DEFAULT 0,
  supplier_id INTEGER REFERENCES suppliers(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock Movements Table
CREATE TABLE IF NOT EXISTS stock_movements (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('inbound', 'outbound')),
  quantity INTEGER NOT NULL,
  reference VARCHAR(100),
  notes TEXT,
  supplier_id INTEGER REFERENCES suppliers(id),
  customer_id INTEGER REFERENCES customers(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(100) DEFAULT 'System'
);

-- Sales Table
CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  customer_name VARCHAR(255),
  sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_amount DECIMAL(12, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  source VARCHAR(50) CHECK (source IN ('TikTok', 'Shopee', 'Instagram', 'Facebook', 'WhatsApp', 'Walk-in', 'Other')),
  shop_name VARCHAR(255),
  tracking_number VARCHAR(100),
  notes TEXT,
  created_by VARCHAR(100) DEFAULT 'System',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales Items Table (detail penjualan)
CREATE TABLE IF NOT EXISTS sales_items (
  id SERIAL PRIMARY KEY,
  sale_id INTEGER REFERENCES sales(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock Opname Sessions Table
CREATE TABLE IF NOT EXISTS stock_opname_sessions (
  id SERIAL PRIMARY KEY,
  session_name VARCHAR(255) NOT NULL,
  zone_id INTEGER REFERENCES warehouse_zones(id),
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed', 'cancelled')),
  started_by VARCHAR(100) NOT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  notes TEXT,
  total_items_counted INTEGER DEFAULT 0,
  variance_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock Opname Items Table
CREATE TABLE IF NOT EXISTS stock_opname_items (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES stock_opname_sessions(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE RESTRICT,
  expected_quantity INTEGER NOT NULL DEFAULT 0,
  actual_quantity INTEGER DEFAULT NULL,
  variance INTEGER DEFAULT 0,
  counted_by VARCHAR(100),
  counted_at TIMESTAMP,
  notes TEXT,
  reconciled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Receiving Orders Table (Penerimaan Stok)
CREATE TABLE IF NOT EXISTS receiving_orders (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER REFERENCES suppliers(id),
  reference VARCHAR(100) NOT NULL,
  po_number VARCHAR(100),
  surat_jalan VARCHAR(100),
  notes TEXT,
  received_by VARCHAR(100) DEFAULT 'System',
  total_items INTEGER DEFAULT 0,
  total_quantity INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Receiving Items Table
CREATE TABLE IF NOT EXISTS receiving_items (
  id SERIAL PRIMARY KEY,
  receiving_order_id INTEGER REFERENCES receiving_orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Expense Categories Table
CREATE TABLE IF NOT EXISTS expense_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) UNIQUE,
  category_type VARCHAR(50) DEFAULT 'operating' CHECK (category_type IN ('operating', 'non_operating')),
  color VARCHAR(20) DEFAULT '#6C5CE7',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed default expense categories
INSERT INTO expense_categories (name, code, category_type, color) VALUES
  ('Gaji Karyawan', 'SALARY', 'operating', '#FF6B6B'),
  ('Sewa Gudang', 'RENT', 'operating', '#54A0FF'),
  ('Listrik & Air', 'UTILITY', 'operating', '#FDCB6E'),
  ('Internet & Telekomunikasi', 'INTERNET', 'operating', '#00CECE'),
  ('Packaging', 'PACKAGING', 'operating', '#6C5CE7'),
  ('Ongkos Kirim', 'SHIPPING', 'operating', '#00D68F'),
  ('Fee Marketplace', 'MARKETPLACE_FEE', 'operating', '#EE4D2D'),
  ('Transportasi', 'TRANSPORT', 'operating', '#1877F2'),
  ('Perlengkapan Kantor', 'SUPPLIES', 'operating', '#9370DB'),
  ('Lainnya', 'OTHER', 'non_operating', '#8492A6')
ON CONFLICT (code) DO NOTHING;

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES expense_categories(id),
  amount DECIMAL(12, 2) NOT NULL,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  reference VARCHAR(100),
  created_by VARCHAR(100) DEFAULT 'System',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id);

-- Fiscal Periods Table (Tutup Buku)
CREATE TABLE IF NOT EXISTS fiscal_periods (
  id SERIAL PRIMARY KEY,
  period_type VARCHAR(20) NOT NULL CHECK (period_type IN ('daily', 'monthly', 'yearly')),
  period_code VARCHAR(20) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'locked')),
  total_revenue DECIMAL(14, 2) DEFAULT 0,
  total_cogs DECIMAL(14, 2) DEFAULT 0,
  gross_profit DECIMAL(14, 2) DEFAULT 0,
  total_expenses DECIMAL(14, 2) DEFAULT 0,
  net_income DECIMAL(14, 2) DEFAULT 0,
  expense_breakdown JSONB,
  closed_by VARCHAR(100),
  closed_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fiscal_periods_code ON fiscal_periods(period_code);
CREATE INDEX IF NOT EXISTS idx_fiscal_periods_status ON fiscal_periods(status);

-- Add cost_price to products (HPP default)
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_price DECIMAL(10, 2) DEFAULT 0;

-- Add unit_cost to receiving_items
ALTER TABLE receiving_items ADD COLUMN IF NOT EXISTS unit_cost DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE receiving_items ADD COLUMN IF NOT EXISTS total_cost DECIMAL(12, 2) DEFAULT 0;

-- Users Table (RBAC)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'admin', 'staff')),
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Telegram fields on users
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_notif BOOLEAN DEFAULT FALSE;

-- Telegram OTP Table
CREATE TABLE IF NOT EXISTS telegram_otp (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  otp_code VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL CHECK (type IN ('low_stock', 'stock_in', 'stock_out', 'sale', 'opname')),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  reference_id INTEGER,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_date ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- ─── FK ON DELETE actions (safe to re-run) ─────────────────────
-- Products FK
DO $$ BEGIN
  ALTER TABLE products DROP CONSTRAINT IF EXISTS products_category_id_fkey;
  ALTER TABLE products ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
  ALTER TABLE products DROP CONSTRAINT IF EXISTS products_zone_id_fkey;
  ALTER TABLE products ADD CONSTRAINT products_zone_id_fkey FOREIGN KEY (zone_id) REFERENCES warehouse_zones(id) ON DELETE SET NULL;
  ALTER TABLE products DROP CONSTRAINT IF EXISTS products_supplier_id_fkey;
  ALTER TABLE products ADD CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Stock movements FK
DO $$ BEGIN
  ALTER TABLE stock_movements DROP CONSTRAINT IF EXISTS stock_movements_supplier_id_fkey;
  ALTER TABLE stock_movements ADD CONSTRAINT stock_movements_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL;
  ALTER TABLE stock_movements DROP CONSTRAINT IF EXISTS stock_movements_customer_id_fkey;
  ALTER TABLE stock_movements ADD CONSTRAINT stock_movements_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Sales FK
DO $$ BEGIN
  ALTER TABLE sales DROP CONSTRAINT IF EXISTS sales_customer_id_fkey;
  ALTER TABLE sales ADD CONSTRAINT sales_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL;
  ALTER TABLE sales_items DROP CONSTRAINT IF EXISTS sales_items_product_id_fkey;
  ALTER TABLE sales_items ADD CONSTRAINT sales_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Receiving FK
DO $$ BEGIN
  ALTER TABLE receiving_orders DROP CONSTRAINT IF EXISTS receiving_orders_supplier_id_fkey;
  ALTER TABLE receiving_orders ADD CONSTRAINT receiving_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL;
  ALTER TABLE receiving_items DROP CONSTRAINT IF EXISTS receiving_items_product_id_fkey;
  ALTER TABLE receiving_items ADD CONSTRAINT receiving_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Opname FK
DO $$ BEGIN
  ALTER TABLE stock_opname_sessions DROP CONSTRAINT IF EXISTS stock_opname_sessions_zone_id_fkey;
  ALTER TABLE stock_opname_sessions ADD CONSTRAINT stock_opname_sessions_zone_id_fkey FOREIGN KEY (zone_id) REFERENCES warehouse_zones(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Expenses FK
DO $$ BEGIN
  ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_category_id_fkey;
  ALTER TABLE expenses ADD CONSTRAINT expenses_category_id_fkey FOREIGN KEY (category_id) REFERENCES expense_categories(id) ON DELETE RESTRICT;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- ─── CHECK constraints (safe to re-run) ────────────────────────
-- Allow negative quantity (pending produksi)
DO $$ BEGIN
  ALTER TABLE products DROP CONSTRAINT IF EXISTS chk_products_quantity;
END $$;

DO $$ BEGIN
  ALTER TABLE products ADD CONSTRAINT chk_products_price CHECK (price >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE products ADD CONSTRAINT chk_products_min_stock CHECK (min_stock >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE stock_movements ADD CONSTRAINT chk_movements_quantity CHECK (quantity > 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ─── UNIQUE constraints ────────────────────────────────────────
DO $$ BEGIN
  ALTER TABLE warehouse_zones ADD CONSTRAINT uq_warehouse_zones_name UNIQUE (name);
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE expense_categories ADD CONSTRAINT uq_expense_categories_name UNIQUE (name);
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- No dummy seed data here — real product data is loaded from real-products-complete.sql

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_zone ON products(zone_id);
CREATE INDEX IF NOT EXISTS idx_products_supplier ON products(supplier_id);
CREATE INDEX IF NOT EXISTS idx_movements_product ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_movements_type ON stock_movements(type);
CREATE INDEX IF NOT EXISTS idx_movements_date ON stock_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_movements_supplier ON stock_movements(supplier_id);
CREATE INDEX IF NOT EXISTS idx_movements_customer ON stock_movements(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_status ON sales(status);
CREATE INDEX IF NOT EXISTS idx_sales_items_sale ON sales_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_sales_items_product ON sales_items(product_id);
CREATE INDEX IF NOT EXISTS idx_opname_session_status ON stock_opname_sessions(status);
CREATE INDEX IF NOT EXISTS idx_opname_session_zone ON stock_opname_sessions(zone_id);
CREATE INDEX IF NOT EXISTS idx_opname_items_session ON stock_opname_items(session_id);
CREATE INDEX IF NOT EXISTS idx_opname_items_product ON stock_opname_items(product_id);

CREATE INDEX IF NOT EXISTS idx_receiving_supplier ON receiving_orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_receiving_date ON receiving_orders(created_at);
CREATE INDEX IF NOT EXISTS idx_receiving_items_order ON receiving_items(receiving_order_id);
CREATE INDEX IF NOT EXISTS idx_receiving_items_product ON receiving_items(product_id);

-- Full-text search indexes for scalability (GIN trigram)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_sku_trgm ON products USING GIN (sku gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_customers_name_trgm ON customers USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_sales_source ON sales(source);
CREATE INDEX IF NOT EXISTS idx_sales_shop_name ON sales(shop_name);

-- API Keys Table (external integrations)
CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  key_name VARCHAR(100) NOT NULL,
  key_hash VARCHAR(255) NOT NULL,
  key_prefix VARCHAR(8) NOT NULL,
  scopes TEXT[] DEFAULT '{"read"}',
  is_active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMP,
  last_used_at TIMESTAMP,
  last_used_ip VARCHAR(45),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(key_prefix);
CREATE INDEX IF NOT EXISTS idx_api_keys_active ON api_keys(is_active);
