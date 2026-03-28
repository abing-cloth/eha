# Runbook: Konektivitas AI Command Center (AICC)

> Dokumen ini menjelaskan arsitektur, konfigurasi, dan troubleshooting
> koneksi antara Navexa WMS (inventory-eha) dan AI Command Center.
> WAJIB dibaca sebelum melakukan perubahan pada backend.

---

## 1. Arsitektur Koneksi

```
                         INTERNET
                            |
                         NGINX
                     (reverse proxy)
                            |
              +-------------+-------------+
              |                           |
    iventory.ehastore.group      aicc.ehastore.group
              |                           |
     +--------+--------+                  |
     |  navexa-wms-     |          AI Command Center
     |  dashboard:80    |            (VPS terpisah)
     |       |          |                  |
     |  navexa-wms-     |                  |
     |  backend:5000    |--- PULL data --->|
     |       |          |                  |
     |  navexa-wms-     |<-- PUSH data ---|
     |  ml:5003         |   (tiap 5 menit) |
     |       |          |                  |
     |  navexa-wms-     |                  |
     |  db:5432         |                  |
     +------------------+                  |
       navexa-network              shared-network
       (terisolasi)
```

### Alur Data (2 arah)

**A. AI CC PULL dari Inventory (utama)**
- AI CC memanggil endpoint `/api/v1/*` di `https://iventory.ehastore.group`
- Autentikasi via header `X-API-Key`
- AI CC mengontrol kapan sync (tombol Sync di UI)

**B. Inventory PUSH ke AI CC (pelengkap)**
- Backend push full report ke `https://aicc.ehastore.group/api/ingest` tiap 5 menit
- Menggunakan API key yang sama
- Jika AI CC belum siap terima push, error 404 akan muncul di log (tidak fatal)

---

## 2. File-file Kritis (JANGAN HAPUS/RENAME)

| File | Fungsi |
|------|--------|
| `backend/routes/external.js` | External API + `buildFullReport()` function |
| `backend/routes/aicc-compat.js` | Endpoint `/api/v1/*` yang dipanggil AI CC |
| `backend/aicc-push.js` | Push scheduler ke AI CC tiap 5 menit |
| `backend/middleware/apiKeyAuth.js` | Middleware autentikasi API key |
| `backend/server.js` | Mount routes + start push scheduler |

### Dependency Chain

```
server.js
  ├── import aiccCompatRouter from './routes/aicc-compat.js'
  │     └── import { buildFullReport } from './routes/external.js'
  ├── import externalRouter from './routes/external.js'
  │     └── export buildFullReport()  <-- dipakai oleh aicc-compat & aicc-push
  └── import { startAICCPush } from './aicc-push.js'
        └── import { buildFullReport } from './routes/external.js'
```

> PENTING: Jika rename/pindah `external.js`, update juga import di
> `aicc-compat.js` dan `aicc-push.js`.

---

## 3. Endpoint yang Dipakai AI CC

AI CC memanggil endpoint berikut (semua butuh header `X-API-Key`):

| Endpoint | Method | Fungsi | Dipanggil saat |
|----------|--------|--------|----------------|
| `/api/v1/monitor/stats` | GET | Status service + KPI hari ini | Monitoring berkala |
| `/api/v1/sessions` | GET | User sessions aktif | Monitoring berkala |
| `/api/v1/activity?limit=100` | GET | Stock movements terbaru | Monitoring berkala |
| `/api/v1/sync` | GET | Full report (semua data) | Tombol Sync di UI |
| `/api/external/ai-cc/full-report` | GET | Full report (custom date) | Pull manual |

### Response `/api/v1/sync` & `/api/external/ai-cc/full-report`

```json
{
  "service": "navexa-wms",
  "timestamp": "ISO string",
  "date_range": { "start": "YYYY-MM-DD", "end": "YYYY-MM-DD" },
  "sections": {
    "dashboard": { "kpi": {}, "financials": {}, "recentActivity": [], "warehouse": [] },
    "stats": { "totalProducts": 0, "categoryDistribution": [] },
    "reports": {
      "summary": {},
      "revenue_trend": {},
      "profit_loss": {},
      "revenue_by_source": [],
      "top_products": [],
      "top_customers": [],
      "expense_trend": {}
    },
    "ml": {
      "insights": {},
      "forecasts": {}
    }
  }
}
```

---

## 4. Konfigurasi

### Environment Variables (.env)

```bash
# API key yang digenerate oleh inventory untuk AI CC
AI_CC_API_KEY=nwms_157af0ba974818ca29b403295ea13cef801cb922f460bcf51c9259c397e9be8a

# URL AI Command Center
AI_CC_URL=https://aicc.ehastore.group

# Interval push ke AI CC (ms, default 300000 = 5 menit)
AI_CC_PUSH_INTERVAL_MS=300000
```

### Docker Compose (backend service)

Env vars yang HARUS ada di `docker-compose.yml` backend service:

```yaml
AI_CC_API_KEY: ${AI_CC_API_KEY:-}
AI_CC_URL: ${AI_CC_URL:-}
AI_CC_PUSH_INTERVAL_MS: ${AI_CC_PUSH_INTERVAL_MS:-300000}
```

### Server.js Mount Points

```javascript
// Baris 31: import
import aiccCompatRouter from './routes/aicc-compat.js';
import { startAICCPush } from './aicc-push.js';

// Baris 116: mount route
app.use('/api/v1', externalLimiter, aiccCompatRouter);

// Baris 168: start push (di dalam startServer())
startAICCPush();
```

---

## 5. API Key Management

### Key yang Aktif

| Key Name | Prefix | Scope | Dibuat | Untuk |
|----------|--------|-------|--------|-------|
| AI Command Center | nwms_157 | read | 2026-03-23 | AI CC pull + push |

### Membuat Key Baru (jika key bocor/expired)

```bash
# 1. Login sebagai owner
TOKEN=$(curl -s -X POST https://iventory.ehastore.group/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"owner","password":"<password>"}' | jq -r .token)

# 2. Revoke key lama
curl -X DELETE https://iventory.ehastore.group/api/api-keys/<ID> \
  -H "Authorization: Bearer $TOKEN"

# 3. Buat key baru
curl -s -X POST https://iventory.ehastore.group/api/api-keys \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"key_name":"AI Command Center","scopes":["read"]}' | jq .

# 4. CATAT key yang muncul (hanya ditampilkan sekali!)
# 5. Update .env dengan key baru
# 6. Update key di AI CC UI (Edit)
# 7. Rebuild: docker compose up -d --build backend
```

---

## 6. Troubleshooting

### Cek Status Koneksi

```bash
# Cek apakah backend running
docker ps --filter name=navexa-wms-backend

# Cek logs AI CC
docker logs navexa-wms-backend 2>&1 | grep "\[AI CC\]"

# Test endpoint manual
API_KEY="nwms_157af0ba974818ca29b403295ea13cef801cb922f460bcf51c9259c397e9be8a"
curl -s -H "X-API-Key: $API_KEY" https://iventory.ehastore.group/api/v1/monitor/stats | jq .
```

### Problem: AI CC UI merah / tidak bisa connect

| Gejala | Penyebab | Solusi |
|--------|----------|--------|
| Status merah di AI CC | Domain salah | Pastikan URL di AI CC = `https://iventory.ehastore.group` (tanpa 'n') |
| 401 Unauthorized | API key salah/expired | Cek key di AI CC UI, bandingkan dengan `.env` |
| 404 Not Found | Endpoint tidak ada | Pastikan `aicc-compat.js` ter-import di `server.js` |
| 502 Bad Gateway | Backend container down | `docker compose up -d backend` |
| Connection refused | Nginx/container mati | `systemctl status nginx` + `docker ps` |
| Timeout | Backend hang/overload | `docker restart navexa-wms-backend` |

### Problem: Push ke AI CC gagal

| Log Error | Penyebab | Solusi |
|-----------|----------|--------|
| `Push failed: 404` | AI CC belum punya `/api/ingest` | Normal jika AI CC belum support push. Tidak fatal. |
| `Push error: fetch failed` | AI CC down/unreachable | Cek `curl https://aicc.ehastore.group` |
| `Push error: AbortError` | Timeout >30 detik | AI CC lambat, coba lagi nanti |
| `Push disabled` | Env var kosong | Isi `AI_CC_URL` dan `AI_CC_API_KEY` di `.env` |

### Problem: Data 0 / kosong di AI CC

- Ini NORMAL jika belum ada transaksi (sales, stock movements, expenses)
- Produk (560 SKU) dan warehouse zones akan tetap muncul
- Data financial akan terisi setelah ada penjualan

---

## 7. Checklist Sebelum Deploy / Perubahan Backend

Jalankan checklist ini SETIAP kali melakukan perubahan di backend:

```
[ ] 1. Pastikan file berikut TIDAK dihapus/direname:
       - backend/routes/external.js
       - backend/routes/aicc-compat.js
       - backend/aicc-push.js
       - backend/middleware/apiKeyAuth.js

[ ] 2. Pastikan `buildFullReport` masih di-export dari external.js

[ ] 3. Pastikan import di server.js masih ada:
       - import aiccCompatRouter
       - import { startAICCPush }

[ ] 4. Pastikan mount route di server.js masih ada:
       - app.use('/api/v1', externalLimiter, aiccCompatRouter)

[ ] 5. Pastikan startAICCPush() dipanggil di startServer()

[ ] 6. Pastikan env vars ada di docker-compose.yml:
       - AI_CC_API_KEY, AI_CC_URL, AI_CC_PUSH_INTERVAL_MS

[ ] 7. Setelah rebuild, verifikasi:
       docker logs navexa-wms-backend 2>&1 | grep "AI CC"
       # Harus muncul: [AI CC] Push enabled -> ...

[ ] 8. Test endpoint:
       curl -s -H "X-API-Key: <KEY>" \
         https://iventory.ehastore.group/api/v1/monitor/stats | jq .status
       # Harus return: "online"
```

---

## 8. Rebuild Cepat (Quick Reference)

```bash
cd /home/deploy/inventory-eha

# Rebuild backend saja (perubahan code)
docker compose up -d --build backend

# Restart tanpa rebuild (perubahan .env saja)
docker compose up -d backend

# Cek logs
docker logs navexa-wms-backend --tail 20

# Full restart semua service
docker compose down && docker compose up -d
```

---

## 9. Rate Limiting

| Endpoint Group | Limit | Window |
|----------------|-------|--------|
| `/api/*` (global) | 100 req | 15 menit |
| `/api/external/*` dan `/api/v1/*` | 30 req | 1 menit |
| `/api/external/ai-cc/full-report` | 5 req | 1 menit |
| `/api/auth/login` | 5 req | 15 menit |

AI CC yang sync terlalu sering bisa kena rate limit. Jika ini terjadi,
naikkan `RATE_LIMIT_MAX` di `.env` atau kurangi frekuensi sync di AI CC.

---

## 10. Network & Isolasi

- Semua container Navexa WMS ada di `navexa-network` (terisolasi)
- TIDAK terhubung ke `shared-network` atau container projek lain
- Frontend port 3000 hanya bind ke `127.0.0.1` (diakses via Nginx)
- Perubahan di projek ini TIDAK mempengaruhi projek lain (parental-control, shared-infra)

---

## 11. Kontrak Data untuk AICC (API Contract)

AICC hanya perlu **3 endpoint**. Tidak perlu panggil endpoint lain.

| Endpoint | Fungsi | Frekuensi |
|----------|--------|-----------|
| `GET /api/v1/monitor/stats` | Health + KPI realtime | Tiap 1-5 menit |
| `GET /api/v1/sync` | Full report (semua data dalam 1 call) | Tiap 5-15 menit / tombol Sync |
| `GET /api/v1/activity?limit=100` | Stock movements terbaru | Tiap 1-5 menit |

### Pembagian ML Service

| | Inventory ML (`navexa-wms-ml`) | AICC ML |
|-|-------------------------------|---------|
| Lokasi | Internal container `ml-service:5003` | VPS AICC sendiri |
| Fungsi | Prediksi demand, anomaly stok, reorder point, forecast revenue/profit | Analisis lintas-service, korelasi multi-sumber |
| Akses | AICC **tidak perlu** panggil langsung | AICC pakai ML-nya sendiri |
| Output | Sudah embedded di `sections.ml` pada response `/api/v1/sync` | AICC proses dari data mentah yang diterima |

> AICC tidak perlu koneksi langsung ke ML Inventory.
> Data ML sudah termasuk di response sync.

### Response Structure `/api/v1/sync` (Mapping UI)

```
sections.dashboard.kpi
  ├── totalProducts        → Card "Total Produk"
  ├── inboundToday         → Card "Masuk Hari Ini"
  ├── outboundToday        → Card "Keluar Hari Ini"
  └── lowStockAlerts       → Card "Stok Rendah" (merah jika > 0)

sections.dashboard.financials
  ├── revenue              → Card "Pendapatan" (format Rupiah)
  ├── cogs                 → Cost of Goods Sold
  ├── grossProfit          → Card "Laba Kotor"
  ├── expenses             → Total pengeluaran
  └── netIncome            → Card "Laba Bersih" (hijau positif / merah negatif)

sections.dashboard.warehouse[]
  └── { name, capacity, current_stock, utilization }
                           → Progress bar per zona gudang

sections.dashboard.recentActivity[]
  └── { type, quantity, product_name, created_at }
                           → Tabel aktivitas terakhir

sections.stats.categoryDistribution[]
  └── { name, color, count, total_quantity }
                           → Pie/Donut chart kategori produk

sections.reports.summary
  └── { total_orders, completed_orders, total_revenue, avg_order_value,
        pending_orders, cancelled_orders }
                           → Ringkasan order

sections.reports.revenue_trend
  └── { data: [{ period, revenue, order_count }], group_by }
                           → Line chart tren pendapatan

sections.reports.profit_loss
  └── { revenue, cogs, gross_profit, gross_margin, expenses,
        net_income, net_margin, expense_breakdown[] }
                           → Tabel Laporan Laba Rugi

sections.reports.revenue_by_source[]
  └── { source, revenue, order_count }
                           → Pie chart revenue per channel
                              (TikTok, Shopee, Instagram, Facebook, WhatsApp, Walk-in)

sections.reports.top_products[]
  └── { name, sku, total_revenue, total_quantity, order_count }
                           → Tabel Top 10 Produk Terlaris

sections.reports.top_customers[]
  └── { customer_name, total_revenue, order_count, last_order_date }
                           → Tabel Top 10 Customer

sections.reports.expense_trend
  └── { data: [{ period, total }], group_by }
                           → Line chart tren pengeluaran

sections.ml.insights
  ├── summary              → { total_products, low_stock_products,
  │                            anomalies_detected, optimization_opportunities }
  ├── recent_anomalies[]   → Alert list anomali stok
  └── top_recommendations[]→ Kartu rekomendasi

sections.ml.forecasts
  ├── revenue_forecast     → { predictions[], confidence }
  │                           → Line chart prediksi revenue
  └── profit_forecast      → { predictions[] }
                              → Line chart prediksi profit
```

### Rekomendasi Layout UI di AICC

```
+------------------------------------------------------------------+
| EHA Inventory - Navexa WMS              Last sync: 2 min ago  [G] |
+------------------------------------------------------------------+
| [Total Produk] [Masuk Hari Ini] [Keluar Hari Ini] [Stok Rendah]  |
+------------------------------------------------------------------+
| Keuangan                    | Warehouse Utilization              |
| Revenue:     Rp ...         | Zone A [========--] 80%            |
| Laba Kotor:  Rp ...         | Zone B [====------] 40%            |
| Expenses:    Rp ...         | Zone C [==========] 100%           |
| Laba Bersih: Rp ...         | Zone D [==--------] 20%            |
+-----------------------------+------------------------------------+
| Tren Revenue [line chart]   | Revenue per Channel [pie chart]    |
| (revenue_trend.data)        | (revenue_by_source)                |
+-----------------------------+------------------------------------+
| Top 10 Produk [tabel]       | Top 10 Customer [tabel]           |
+-----------------------------+------------------------------------+
| Laporan Laba Rugi [tabel]   | Tren Pengeluaran [line chart]     |
| (profit_loss)               | (expense_trend.data)              |
+-----------------------------+------------------------------------+
| ML Insights (dari Inventory ML, bukan AICC ML)                   |
| Anomalies: n | Recommendations: n                                |
| Revenue Forecast [line chart] | Profit Forecast [line chart]     |
+------------------------------------------------------------------+
```

### Konteks Bisnis

| Item | Nilai |
|------|-------|
| Bisnis | EHA Store - Hair Extension & Hair Clip |
| Kategori | Hair Clip (392 SKU), Hair Extension (168 SKU) |
| Total SKU | 560 |
| Warehouse | 4 zona (Extensions, Clips 1L, Clips 3L, Premium) |
| Kapasitas total | 15.000 unit |
| Sales channels | TikTok, Shopee, Instagram, Facebook, WhatsApp, Walk-in |
| Mata uang | IDR (Rupiah) |

---

## 12. Login Portal Integration

Inventory terhubung ke Login Portal (Credential Manager) di `https://login.ehastore.group`.

### Credential Inventory di Login Portal

| Field | Nilai |
|-------|-------|
| Name | EHA Inventory |
| URL | `https://iventory.ehastore.group` |
| Email/Username | `owner` |
| Password | *(tersimpan di Login Portal & .env)* |
| Description | Warehouse Management System |

### Login Endpoint Compatibility

Login endpoint (`POST /api/auth/login`) menerima **dua format**:

```json
// Format 1: username (original)
{ "username": "owner", "password": "xxx" }

// Format 2: email (untuk Login Portal proxy-login)
{ "email": "owner", "password": "xxx" }
```

### Menambahkan ke Login Portal

Di UI Login Portal, klik "+ Add Credential":
- **Name**: EHA Inventory
- **URL**: `https://iventory.ehastore.group`
- **Email**: `owner`
- **Password**: *(lihat .env → DEFAULT_OWNER_PASSWORD)*
- **Description**: Warehouse Management System — Hair Extension & Clip

### Jika Password Berubah

1. Update password di database: hash baru via bcrypt
2. Update `DEFAULT_OWNER_PASSWORD` di `.env`
3. Update credential di Login Portal (tombol Edit)
4. Rebuild backend: `docker compose up -d --build backend`

---

## 13. Rate Limiting (Updated)

Rate limit AICC dan dashboard user **terpisah** agar tidak saling ganggu.

| Endpoint Group | Limit | Window | Catatan |
|----------------|-------|--------|---------|
| `/api/*` (dashboard) | 200 req | 15 menit | Skip `/api/v1` dan `/api/external` |
| `/api/v1/*` (AICC) | 30 req | 1 menit | Rate limit sendiri via `externalLimiter` |
| `/api/external/*` | 30 req | 1 menit | Rate limit sendiri via `externalLimiter` |
| `/api/external/ai-cc/full-report` | 5 req | 1 menit | Extra limiter untuk heavy endpoint |
| `/api/auth/login` | 10 req | 15 menit | Anti-bruteforce |

> PENTING: Jika AICC sync terlalu sering dan user dashboard kena "Failed to fetch",
> pastikan `skip` function di globalLimiter masih ada di `server.js`.

---

## 14. Isolasi Container (Verified)

```
navexa-wms-backend    → navexa-network ONLY
navexa-wms-dashboard  → navexa-network ONLY
navexa-wms-ml         → navexa-network ONLY
navexa-wms-db         → navexa-network ONLY

parental-*            → ihc-control networks (TERPISAH)
shared-*              → shared-network (TERPISAH)
```

- Tidak ada container inventory di network lain
- Tidak ada container lain di `navexa-network`
- Frontend port bind ke `127.0.0.1:3000` saja
- Volume database: `navexa-wms-pgdata` (nama unik)

---

## 15. Changelog

| Tanggal | Perubahan |
|---------|-----------|
| 2026-03-23 | Initial: trust proxy, isolasi container, external API, `/api/v1/*`, push scheduler, API key `nwms_157` |
| 2026-03-23 | API Contract (section 11): endpoint mapping, ML separation, UI layout spec |
| 2026-03-23 | Login Portal (section 12): login endpoint terima `email` field, password owner diperbarui |
| 2026-03-23 | Rate limit fix: pisahkan kuota AICC dan dashboard user, naikkan global 200/15min, auth 10/15min |
| 2026-03-23 | Project structure docs: `docs/PROJECT-STRUCTURE.md` dengan ERD, business flows, arsitektur |

---

*Terakhir diperbarui: 2026-03-23*
*Dibuat oleh: Claude Code*
