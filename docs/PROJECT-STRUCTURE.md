# Navexa WMS — Struktur Projek & Arsitektur

## 1. Arsitektur Sistem

```
                    INTERNET
                       |
                    NGINX (reverse proxy)
                       |
            https://iventory.ehastore.group
                       |
          +------------+------------+
          |                         |
    navexa-wms-dashboard       navexa-wms-backend
    (Nginx + React SPA)        (Node.js + Express)
    Container: port 80         Container: port 5000
          |                         |
          |                    +----+----+
          |                    |         |
          |              navexa-wms-db  navexa-wms-ml
          |              (PostgreSQL)   (Python Flask)
          |              port 5432      port 5003
          |                    |         |
          +--------------------+---------+
                    navexa-network
                    (terisolasi)
```

### Koneksi Eksternal

```
navexa-wms-backend ──push──> https://aicc.ehastore.group  (AI Command Center)
                   <──pull── https://aicc.ehastore.group

navexa-wms-backend ──notify─> Telegram Bot API

login.ehastore.group ──proxy-login──> /api/auth/login (Login Portal)
```

---

## 2. Struktur Folder

```
inventory-eha/
├── backend/                    # API Server (Node.js + Express)
│   ├── server.js               # Entry point, mount routes, start services
│   ├── database.js             # PostgreSQL connection pool
│   ├── schema.sql              # Database schema (19 tabel)
│   ├── validate.js             # Input validation helpers
│   ├── paginate.js             # Pagination helper
│   ├── telegram.js             # Telegram bot (OTP + notifications)
│   ├── aicc-push.js            # Push data ke AI Command Center
│   ├── Dockerfile              # Node 20 Alpine
│   ├── middleware/
│   │   ├── auth.js             # JWT generate/verify, authenticate, authorize
│   │   └── apiKeyAuth.js       # API key auth (X-API-Key header)
│   └── routes/
│       ├── auth.js             # Login, OTP, user management
│       ├── products.js         # CRUD produk
│       ├── categories.js       # CRUD kategori
│       ├── movements.js        # Stock inbound/outbound
│       ├── sales.js            # CRUD penjualan + items
│       ├── customers.js        # CRUD customer
│       ├── suppliers.js        # CRUD supplier
│       ├── warehouse.js        # Zona gudang + utilisasi
│       ├── zones.js            # List zona
│       ├── stockOpname.js      # Stock opname sessions
│       ├── receiving.js        # Penerimaan barang dari supplier
│       ├── expenses.js         # CRUD pengeluaran
│       ├── reports.js          # Laporan (internal, JWT auth)
│       ├── stats.js            # Dashboard KPI stats
│       ├── notifications.js    # Notifikasi + Telegram alerts
│       ├── periods.js          # Fiscal period close/reopen
│       ├── apiKeys.js          # API key management (owner only)
│       ├── external.js         # External API + buildFullReport()
│       └── aicc-compat.js      # AI CC compatible endpoints (/api/v1/*)
│
├── frontend/                   # Dashboard UI (React + Vite)
│   ├── src/
│   │   ├── App.jsx             # Main app, routing, auth state
│   │   ├── api.js              # Axios instance + interceptors
│   │   ├── main.jsx            # Entry point
│   │   ├── index.css           # Global styles
│   │   └── components/
│   │       ├── LoginPage.jsx         # Halaman login
│   │       ├── Header.jsx            # Top bar + user menu
│   │       ├── Sidebar.jsx           # Navigation sidebar
│   │       ├── StatCards.jsx          # KPI cards (dashboard)
│   │       ├── RecentActivity.jsx     # Tabel aktivitas terbaru
│   │       ├── CategoryChart.jsx      # Pie chart kategori
│   │       ├── StockMovementChart.jsx # Chart pergerakan stok
│   │       ├── ProductsPage.jsx       # Halaman produk
│   │       ├── ProductForm.jsx        # Form tambah/edit produk
│   │       ├── ProductPicker.jsx      # Component pilih produk
│   │       ├── CatalogPage.jsx        # Katalog produk
│   │       ├── CatalogForm.jsx        # Form katalog
│   │       ├── MovementForm.jsx       # Form inbound/outbound
│   │       ├── SalesPage.jsx          # Halaman penjualan
│   │       ├── SaleForm.jsx           # Form penjualan
│   │       ├── Invoice.jsx            # Generate invoice
│   │       ├── CustomersPage.jsx      # Halaman customer
│   │       ├── CustomerForm.jsx       # Form customer
│   │       ├── SuppliersPage.jsx      # Halaman supplier
│   │       ├── SupplierForm.jsx       # Form supplier
│   │       ├── WarehousePage.jsx      # Halaman gudang
│   │       ├── WarehouseZones.jsx     # Visualisasi zona
│   │       ├── WarehouseProductForm.jsx # Form produk per zona
│   │       ├── StockOpnamePage.jsx    # Halaman stock opname
│   │       ├── StockOpnameForm.jsx    # Form opname session
│   │       ├── StockOpnameCounter.jsx # Counter stok fisik
│   │       ├── ReceivingForm.jsx      # Form penerimaan barang
│   │       ├── ExpenseForm.jsx        # Form pengeluaran
│   │       ├── FinancialReportPage.jsx# Laporan keuangan
│   │       ├── AnalyticsPage.jsx      # Analytics + charts
│   │       ├── MLInsights.jsx         # ML predictions UI
│   │       ├── NotificationDropdown.jsx # Bell notifications
│   │       ├── SettingsPage.jsx       # Settings
│   │       └── UsersPage.jsx          # User management
│   ├── nginx.conf              # Nginx config (proxy /api/ → backend)
│   └── Dockerfile              # Node build + Nginx serve
│
├── ml-service/                 # Machine Learning Service (Python)
│   ├── app.py                  # Flask app, 12 ML endpoints
│   ├── database.py             # DB queries for ML data
│   ├── models.py               # ML models (predictor, anomaly, optimizer)
│   ├── requirements.txt        # Python dependencies
│   └── Dockerfile              # Python 3.11
│
├── scripts/
│   ├── backup-db.sh            # Backup database (daily + weekly)
│   ├── restore-db.sh           # Restore from backup
│   └── health-check.sh         # Container health monitoring
│
├── docs/
│   ├── RUNBOOK-AICC.md         # Runbook koneksi AI Command Center
│   ├── PROJECT-STRUCTURE.md    # Dokumen ini
│   ├── PRODUCT_CATALOG.md      # Katalog produk
│   └── USER_GUIDE.md           # Panduan pengguna
│
├── docker-compose.yml          # Production compose
├── docker-compose.dev.yml      # Development overrides
├── deploy.sh                   # Deploy script
├── .env                        # Environment variables (secret)
└── .env.example                # Template env
```

---

## 3. Database Schema (ERD)

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  categories │     │  suppliers   │     │   customers     │
├─────────────┤     ├──────────────┤     ├─────────────────┤
│ id (PK)     │     │ id (PK)      │     │ id (PK)         │
│ name        │     │ name         │     │ name            │
│ color       │     │ contact_person│    │ contact_person  │
└──────┬──────┘     │ phone, email │     │ phone, email    │
       │            │ address      │     │ address         │
       │            └──────┬───────┘     └────────┬────────┘
       │                   │                      │
       ▼                   ▼                      │
┌──────────────────────────────────────┐          │
│              products                │          │
├──────────────────────────────────────┤          │
│ id (PK)                              │          │
│ sku (UNIQUE)                         │          │
│ name, description                    │          │
│ category_id (FK) ──> categories      │          │
│ supplier_id (FK) ──> suppliers       │          │
│ zone_id (FK) ──> warehouse_zones     │          │
│ quantity, min_stock                   │          │
│ price, cost_price                    │          │
└───────┬──────────┬───────────────────┘          │
        │          │                              │
        ▼          │                              │
┌───────────────┐  │                              │
│warehouse_zones│  │                              │
├───────────────┤  │                              │
│ id (PK)       │  │                              │
│ name          │  │                              │
│ capacity      │  │                              │
│ location      │  │                              │
└───────────────┘  │                              │
                   │                              │
        ┌──────────┴──────────┐                   │
        ▼                     ▼                   ▼
┌────────────────┐   ┌──────────────────────────────────┐
│stock_movements │   │            sales                 │
├────────────────┤   ├──────────────────────────────────┤
│ id (PK)        │   │ id (PK)                          │
│ product_id(FK) │   │ customer_id (FK) ──> customers   │
│ type (in/out)  │   │ customer_name                    │
│ quantity       │   │ sale_date                        │
│ reference      │   │ total_amount                     │
│ supplier_id(FK)│   │ status (pending/completed/cancel)│
│ customer_id(FK)│   │ source (TikTok/Shopee/IG/...)    │
│ created_by     │   │ shop_name, tracking_number       │
└────────────────┘   └──────────┬───────────────────────┘
                                │
                                ▼
                     ┌──────────────────┐
                     │   sales_items    │
                     ├──────────────────┤
                     │ id (PK)          │
                     │ sale_id (FK)     │
                     │ product_id (FK)  │
                     │ quantity         │
                     │ unit_price       │
                     │ subtotal         │
                     └──────────────────┘

┌─────────────────────┐     ┌──────────────────┐
│stock_opname_sessions│     │stock_opname_items │
├─────────────────────┤     ├──────────────────┤
│ id (PK)             │────>│ session_id (FK)  │
│ session_name        │     │ product_id (FK)  │
│ zone_id (FK)        │     │ expected_quantity│
│ status              │     │ actual_quantity  │
│ started_by          │     │ variance         │
│ variance_count      │     │ reconciled       │
└─────────────────────┘     └──────────────────┘

┌─────────────────┐     ┌──────────────────┐
│receiving_orders │     │ receiving_items   │
├─────────────────┤     ├──────────────────┤
│ id (PK)         │────>│ receiving_order_id│
│ supplier_id(FK) │     │ product_id (FK)  │
│ reference       │     │ quantity         │
│ po_number       │     └──────────────────┘
│ surat_jalan     │
└─────────────────┘

┌───────────────────┐     ┌──────────────┐
│expense_categories │     │  expenses    │
├───────────────────┤     ├──────────────┤
│ id (PK)           │────>│ category_id  │
│ name, code        │     │ amount       │
│ category_type     │     │ expense_date │
│ (operating/non)   │     │ description  │
└───────────────────┘     └──────────────┘

┌────────────────┐
│fiscal_periods  │     ┌──────────────┐     ┌──────────────┐
├────────────────┤     │    users     │     │   api_keys   │
│ id (PK)        │     ├──────────────┤     ├──────────────┤
│ period_type    │     │ id (PK)      │     │ id (PK)      │
│ period_code    │     │ username     │     │ key_name     │
│ start/end_date │     │ password_hash│     │ key_hash     │
│ status         │     │ full_name    │     │ key_prefix   │
│ total_revenue  │     │ role         │     │ scopes[]     │
│ net_income     │     │ is_active    │     │ is_active    │
└────────────────┘     │ last_login   │     │ expires_at   │
                       └──────┬───────┘     │ created_by   │
                              │             └──────────────┘
                              ▼
                       ┌──────────────┐     ┌───────────────┐
                       │telegram_otp  │     │notifications  │
                       ├──────────────┤     ├───────────────┤
                       │ user_id (FK) │     │ type          │
                       │ otp_code     │     │ title, message│
                       │ expires_at   │     │ is_read       │
                       └──────────────┘     └───────────────┘
```

---

## 4. Alur Logika Bisnis

### 4.1 Alur Penjualan (Sales Flow)

```
Customer Order
      │
      ▼
┌─────────────┐    ┌──────────────┐    ┌──────────────────┐
│ Buat Sale    │───>│ Tambah Items │───>│ Hitung Total     │
│ (pending)    │    │ (products)   │    │ (qty x price)    │
└─────────────┘    └──────────────┘    └────────┬─────────┘
                                                │
                          ┌─────────────────────┤
                          ▼                     ▼
                   ┌──────────────┐    ┌──────────────────┐
                   │ Completed    │    │ Cancelled        │
                   │ - Kurangi    │    │ - Kembalikan     │
                   │   stok produk│    │   stok produk    │
                   │ - Catat      │    └──────────────────┘
                   │   movement   │
                   │   (outbound) │
                   └──────┬───────┘
                          │
                          ▼
                   ┌──────────────────┐
                   │ Telegram Notif   │
                   │ + Notification DB│
                   └──────────────────┘
```

### 4.2 Alur Penerimaan Barang (Receiving Flow)

```
Supplier Kirim Barang
      │
      ▼
┌─────────────────┐    ┌──────────────────┐    ┌──────────────┐
│ Buat Receiving   │───>│ Input Items      │───>│ Auto:        │
│ Order            │    │ (product + qty)  │    │ - Tambah stok│
│ (ref, PO, SJ)    │    └──────────────────┘    │ - Catat      │
└─────────────────┘                             │   movement   │
                                                │   (inbound)  │
                                                └──────────────┘
```

### 4.3 Alur Stock Opname

```
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Buat Session     │───>│ Hitung Fisik     │───>│ Complete:        │
│ (pilih zona)     │    │ per produk       │    │ - Hitung variance│
│ status: draft    │    │ (actual vs       │    │ - Adjust stok    │
└─────────────────┘    │  expected)       │    │ - Catat movement │
                       └──────────────────┘    └──────────────────┘
```

### 4.4 Alur Keuangan (Financial Flow)

```
┌──────────┐     ┌──────────┐     ┌──────────────────────┐
│  Sales   │     │ Products │     │     Expenses          │
│ (revenue)│     │(cost_price)│   │  (by category)       │
└────┬─────┘     └─────┬────┘     └──────────┬───────────┘
     │                 │                      │
     ▼                 ▼                      ▼
  Revenue    -    COGS (HPP)     =     Gross Profit
                                       -  Expenses
                                       ──────────
                                       Net Income

                       │
                       ▼
              ┌──────────────────┐
              │  Fiscal Period   │
              │  Close           │
              │  (lock numbers)  │
              └──────────────────┘
```

### 4.5 Alur ML Service

```
┌─────────────────┐
│  Database Data   │
│  - products      │
│  - movements     │
│  - sales         │
│  - expenses      │
└────────┬─────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│           ML Service (Python Flask)          │
├─────────────────────────────────────────────┤
│                                              │
│  StockPredictor                              │
│  ├── predict_demand(product_id)              │
│  └── calculate_reorder(product_id)           │
│                                              │
│  AnomalyDetector                             │
│  └── detect_anomalies()                      │
│                                              │
│  StockOptimizer                              │
│  └── optimize_inventory()                    │
│                                              │
│  RevenueForecaster                           │
│  ├── forecast_revenue(days_ahead)            │
│  ├── forecast_profit(days_ahead)             │
│  └── forecast_expenses(days_ahead)           │
│                                              │
│  BusinessStrategyAnalyzer                    │
│  └── analyze_strategy()                      │
│                                              │
└─────────────────────────────────────────────┘
         │
         ▼
┌─────────────────┐
│  Output:         │
│  - Predictions   │
│  - Anomalies     │
│  - Reorder points│
│  - Forecasts     │
│  - Strategy tips │
└─────────────────┘
```

---

## 5. Alur Autentikasi & Otorisasi

```
┌──────────────────────────────────────────────────┐
│                   Auth Flow                       │
├──────────────────────────────────────────────────┤
│                                                   │
│  Login ──> POST /api/auth/login                   │
│            (username/email + password)             │
│                    │                               │
│                    ▼                               │
│            bcrypt.compare(password, hash)           │
│                    │                               │
│              ┌─────┴─────┐                        │
│              │           │                        │
│            Valid      Invalid                     │
│              │        → 401                       │
│              ▼                                    │
│         JWT Token                                 │
│         (user.id, role)                           │
│              │                                    │
│              ▼                                    │
│    ┌─────────────────┐                            │
│    │  Role-Based     │                            │
│    │  Access Control │                            │
│    ├─────────────────┤                            │
│    │ owner: ALL      │  (users, api-keys, delete) │
│    │ admin: MOST     │  (users list, reports)     │
│    │ staff: BASIC    │  (products, sales, stock)  │
│    └─────────────────┘                            │
│                                                   │
│  External API ──> X-API-Key header                │
│                   │                               │
│                   ▼                               │
│           key_prefix lookup → bcrypt verify        │
│           → check scopes → check expiry           │
│                                                   │
│  Login Portal ──> POST /api/auth/login            │
│  (proxy-login)    { email: "owner", password }    │
│                   → same flow as normal login     │
└──────────────────────────────────────────────────┘
```

---

## 6. Halaman Frontend (UI Pages)

```
App.jsx (Router)
├── LoginPage          → /login
└── [Authenticated]
    ├── Dashboard      → / (default)
    │   ├── StatCards (KPI)
    │   ├── CategoryChart
    │   ├── StockMovementChart
    │   └── RecentActivity
    ├── CatalogPage    → /catalog
    ├── ProductsPage   → /products
    ├── SalesPage      → /sales
    ├── CustomersPage  → /customers
    ├── SuppliersPage  → /suppliers
    ├── WarehousePage  → /warehouse
    ├── StockOpnamePage→ /opname
    ├── ReceivingForm  → /receiving
    ├── AnalyticsPage  → /analytics
    │   └── MLInsights
    ├── FinancialReportPage → /reports
    ├── SettingsPage   → /settings
    │   └── ExpenseForm
    └── UsersPage      → /users (owner only)
```

---

## 7. Koneksi Antar Sistem

```
┌─────────────────────────────────────────────────────────┐
│                    EHA Store Group                        │
│                                                          │
│  ┌──────────────┐  pull/push   ┌──────────────────────┐ │
│  │ EHA Inventory │◄───────────►│  AI Command Center   │ │
│  │ (VPS ini)     │  /api/v1/*  │  aicc.ehastore.group │ │
│  └──────┬───────┘              └──────────────────────┘ │
│         │                                                │
│         │ credential                                     │
│         ▼                                                │
│  ┌──────────────────┐                                    │
│  │  Login Portal     │  Stores credentials for:          │
│  │  login.ehastore.  │  - AICC                           │
│  │  group            │  - Analis Wijaya                  │
│  └──────────────────┘  - LLM Studio                     │
│                        - Vision Engine                   │
│                        - EHA Inventory (baru)            │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │Analis Wijaya │  │ LLM Studio   │  │ Vision Engine │  │
│  │aianalis.*    │  │ lm.*         │  │ cam.*         │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

*Dibuat: 2026-03-23 | Navexa WMS v1.0*
