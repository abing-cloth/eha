# Navexa WMS - Machine Learning Service 🤖

ML Service untuk prediksi dan optimasi inventory menggunakan **scikit-learn** dan **Flask**.

## 🎯 Fitur ML

### 1. **Demand Forecasting** (Prediksi Permintaan)
Memprediksi permintaan produk untuk 7-30 hari ke depan menggunakan Random Forest Regression.

### 2. **Reorder Point Calculation** (Titik Pemesanan Ulang)
Menghitung kapan dan berapa banyak produk harus dipesan ulang berdasarkan:
- Average daily demand
- Lead time
- Safety stock buffer (50%)

### 3. **Anomaly Detection** (Deteksi Anomali)
Mendeteksi pola tidak normal dalam stock movements menggunakan Z-score analysis.

### 4. **Inventory Optimization** (Optimasi Inventory)
Memberikan rekomendasi untuk:
- Produk yang perlu reorder urgent
- Produk dengan stock berlebih
- Turnover rate analysis

---

## 📊 API Endpoints

### Health Check
```bash
GET http://localhost:5003/health
```

### 1. Predict Demand
Prediksi permintaan untuk produk tertentu.

```bash
GET /api/ml/predict/{product_id}?days=7&history_days=90
```

**Parameters:**
- `product_id` (required): ID produk
- `days` (optional): Berapa hari ke depan prediksi (default: 7)
- `history_days` (optional): Berapa hari history yang digunakan (default: 90)

**Response:**
```json
{
  "product_id": 1,
  "predictions": [
    {
      "date": "2024-03-15",
      "predicted_demand": 15
    }
  ],
  "average_daily_demand": 12,
  "total_predicted_demand": 84,
  "confidence": "high"
}
```

### 2. Calculate Reorder Point
Hitung reorder point untuk satu produk.

```bash
GET /api/ml/reorder/{product_id}?lead_time=7
```

**Parameters:**
- `product_id` (required): ID produk
- `lead_time` (optional): Lead time dalam hari (default: 7)

**Response:**
```json
{
  "product_id": 1,
  "product_name": "Laptop Dell XPS 13",
  "current_stock": 45,
  "reorder_point": 98,
  "reorder_quantity": 180,
  "average_daily_demand": 12,
  "lead_time_days": 7,
  "safety_stock": 6,
  "should_reorder": false,
  "confidence": "high"
}
```

### 3. Get All Reorder Recommendations
Dapatkan semua produk yang perlu reorder.

```bash
GET /api/ml/reorder-all?lead_time=7
```

**Response:**
```json
{
  "total_products": 50,
  "products_needing_reorder": 12,
  "recommendations": [
    {
      "product_id": 5,
      "product_name": "Wireless Mouse",
      "should_reorder": true,
      "reorder_quantity": 200
    }
  ]
}
```

### 4. Detect Anomalies
Deteksi anomali dalam stock movements.

```bash
GET /api/ml/anomalies?days=30
```

**Response:**
```json
{
  "total_movements": 150,
  "anomalies_detected": 3,
  "anomalies": [
    {
      "movement_id": 123,
      "product_name": "Laptop Dell XPS 13",
      "type": "outbound",
      "quantity": 500,
      "expected_range": "10 - 150",
      "z_score": 3.45,
      "severity": "high",
      "created_at": "2024-03-10"
    }
  ]
}
```

### 5. Optimize Inventory
Dapatkan rekomendasi optimasi inventory.

```bash
GET /api/ml/optimize?days=30
```

**Response:**
```json
{
  "total_products": 50,
  "total_recommendations": 15,
  "high_priority": [
    {
      "product_id": 8,
      "action": "reorder_urgent",
      "priority": "high",
      "current_stock": 5,
      "min_stock": 10
    }
  ],
  "medium_priority": [...],
  "low_priority": [...]
}
```

### 6. Get ML Insights
Dapatkan ringkasan insights ML secara keseluruhan.

```bash
GET /api/ml/insights
```

**Response:**
```json
{
  "summary": {
    "total_products": 50,
    "total_stock_value": 25000,
    "low_stock_products": 8,
    "anomalies_detected": 3,
    "optimization_opportunities": 15
  },
  "recent_anomalies": [...],
  "top_recommendations": [...]
}
```

---

## 🧠 ML Models

### 1. **StockPredictor**
- **Model**: Random Forest Regressor
- **Features**: day_of_week, day_of_month, month, days_since_start
- **Target**: quantity (outbound movements)

### 2. **AnomalyDetector**
- **Method**: Statistical Z-score analysis
- **Threshold**: 2 standard deviations
- **Detection**: Unusual quantity patterns

### 3. **StockOptimizer**
- **Metrics**: Turnover rate, stock levels
- **Recommendations**: Reorder urgent, reduce stock, maintain

---

## 📈 Use Cases

### 1. Automated Reorder Alerts
```bash
# Cek produk yang perlu reorder setiap hari
curl http://localhost:5003/api/ml/reorder-all
```

### 2. Demand Forecasting Dashboard
```bash
# Tampilkan prediksi demand untuk semua produk top
for id in 1 2 3 4 5; do
  curl "http://localhost:5003/api/ml/predict/$id?days=30"
done
```

### 3. Anomaly Monitoring
```bash
# Monitor anomali real-time
curl "http://localhost:5003/api/ml/anomalies?days=7"
```

### 4. Inventory Health Check
```bash
# Daily inventory optimization report
curl http://localhost:5003/api/ml/insights
```

---

## 🔧 Configuration

Environment variables (`.env`):
```
FLASK_PORT=5003
DB_HOST=postgres
DB_PORT=5432
DB_NAME=navexa_wms
DB_USER=postgres
DB_PASSWORD=postgres123
```

---

## 🚀 Running

### With Docker Compose:
```bash
docker compose up -d ml-service
```

### Standalone:
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

---

## 📊 Data Requirements

Untuk prediksi yang akurat, ML service membutuhkan:

1. **Minimum 7 days** of historical data
2. **At least 3 movements** per product
3. Regular **inbound/outbound patterns**

Semakin banyak data historis, semakin akurat prediksi!

---

## 🎓 ML Algorithms

| Feature | Algorithm | Purpose |
|---------|-----------|---------|
| Demand Prediction | Random Forest | Non-linear pattern detection |
| Anomaly Detection | Z-Score | Statistical outlier detection |
| Reorder Calculation | Formula-based | Safety stock + lead time |
| Optimization | Rule-based | Turnover + threshold analysis |

---

## 📝 Notes

- **Confidence Levels**:
  - `low`: < 5 data points
  - `medium`: 5-10 data points
  - `high`: > 10 data points

- **Safety Stock**: 50% of average daily demand
- **Reorder Quantity**: Based on 2-week consumption

---

## 🔮 Future Enhancements

- [ ] LSTM for time series prediction
- [ ] Seasonal pattern detection
- [ ] Multi-warehouse optimization
- [ ] Cost optimization
- [ ] A/B testing for ML models
- [ ] Real-time prediction updates
