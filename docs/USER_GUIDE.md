# Navexa WMS - User Guide 📖

**Complete Warehouse Management System with AI/ML Capabilities**

---

## 🚀 Quick Start

### Access the System
- **Dashboard:** http://localhost:3000
- **Backend API:** http://localhost:5002/api
- **ML Service:** http://localhost:5003/api/ml

### Default Login (Future Feature)
- Username: `admin`
- Password: `admin123`

---

## 📊 Dashboard Overview

The main dashboard provides real-time insights into your warehouse operations:

### 1. **Statistics Cards**
- **Total Products** - Total number of products in inventory
- **Inbound Today** - Items received today
- **Outbound Today** - Items shipped today
- **Low Stock Alerts** - Products below minimum stock level

### 2. **Charts**
- **Stock Movement Chart** - Weekly inbound vs outbound trends
- **Category Distribution** - Product distribution by category

### 3. **Recent Activity**
- Latest stock movements (inbound/outbound)
- Real-time updates

### 4. **Warehouse Zones**
- Zone capacity utilization
- Current stock levels per zone

### 5. **ML Insights** (NEW!)
- AI-powered recommendations
- Anomaly detection
- Optimization opportunities

---

## 📦 Products Management

**Access:** Click "Products" in the sidebar

### Add New Product
1. Click **"+ Add Product"** button
2. Fill in the form:
   - **SKU** (unique identifier, e.g., PROD-001)
   - **Product Name**
   - **Description** (optional)
   - **Category** (select from dropdown)
   - **Warehouse Zone** (select location)
   - **Initial Quantity**
   - **Min Stock Level** (for alerts)
   - **Price**
3. Click **"Save Product"**

### Edit Product
1. Find the product in the table
2. Click the **Edit (pencil)** icon
3. Modify the details
4. Click **"Save Product"**

### Delete Product
1. Find the product in the table
2. Click the **Delete (trash)** icon
3. Confirm deletion

### Search Products
- Use the search box to filter by name or SKU
- Real-time filtering

---

## 📥📤 Stock Movements

Record incoming (inbound) and outgoing (outbound) stock.

### Record Movement
1. Click **"Record Movement"** button on dashboard
2. Select **Movement Type**:
   - **Inbound (Receive)** - Receiving new stock
   - **Outbound (Ship)** - Shipping/selling stock
3. Select **Product** from dropdown
   - Shows current stock level
4. Enter **Quantity**
5. Add **Reference Number** (e.g., PO-2024-001, SO-2024-001)
6. Add **Notes** (optional)
7. Enter **Created By** (your name)
8. Click **"Record Inbound"** or **"Record Outbound"**

### Movement Types Explained

#### Inbound (Receiving)
Use when:
- Receiving stock from suppliers
- Returning items to inventory
- Transferring from another warehouse
- Initial stock entry

#### Outbound (Shipping)
Use when:
- Shipping to customers
- Transferring to another warehouse
- Removing damaged goods
- Sales fulfillment

---

## 🤖 ML Features (AI-Powered)

### 1. **Demand Forecasting**
Predicts future demand for products based on historical data.

**How to use:**
```bash
curl "http://localhost:5003/api/ml/predict/1?days=7"
```

**Features:**
- 7-30 day predictions
- Confidence levels (low/medium/high)
- Average daily demand calculation

### 2. **Reorder Recommendations**
AI calculates optimal reorder points and quantities.

**How to use:**
```bash
curl "http://localhost:5003/api/ml/reorder-all"
```

**What it does:**
- Analyzes historical demand
- Calculates safety stock (50% buffer)
- Considers lead time (default: 7 days)
- Recommends reorder quantity

### 3. **Anomaly Detection**
Detects unusual patterns in stock movements.

**How to use:**
```bash
curl "http://localhost:5003/api/ml/anomalies?days=30"
```

**Features:**
- Z-score statistical analysis
- Severity levels (medium/high)
- Flags unusual quantities

### 4. **Inventory Optimization**
Provides actionable recommendations.

**Dashboard shows:**
- 🔴 **High Priority** - Reorder urgent
- 🟡 **Medium Priority** - Reorder soon
- 🟢 **Low Priority** - Reduce stock

---

## 💡 Best Practices

### 1. **Regular Stock Updates**
- Record all movements immediately
- Use accurate quantities
- Include reference numbers (PO, SO)

### 2. **Set Minimum Stock Levels**
- Based on average daily demand
- Consider lead time
- Add safety buffer (20-50%)

### 3. **Monitor ML Insights**
- Check dashboard daily
- Act on high-priority recommendations
- Review anomalies

### 4. **Categorize Products**
- Use consistent categories
- Makes reporting easier
- Better inventory organization

### 5. **Use Warehouse Zones**
- Organize by product type
- Track capacity utilization
- Optimize picking routes

---

## 🎯 Common Workflows

### New Product Arrival
1. Click "Record Movement"
2. Select "Inbound"
3. Choose product
4. Enter quantity
5. Add PO reference (e.g., PO-2024-001)
6. Submit

### Customer Order Fulfillment
1. Click "Record Movement"
2. Select "Outbound"
3. Choose product(s)
4. Enter quantity
5. Add SO reference (e.g., SO-2024-001)
6. Submit

### Stock Take / Audit
1. Go to "Products" page
2. Review current quantities
3. Compare with physical count
4. Adjust using movements if needed

### Low Stock Alert Response
1. Check ML Insights widget
2. Review reorder recommendations
3. Create purchase order
4. Record inbound when received

---

## 🔧 Troubleshooting

### "Failed to fetch data"
- Check if all Docker containers are running:
  ```bash
  docker compose ps
  ```
- Restart services:
  ```bash
  docker compose restart
  ```

### "Product not found"
- Ensure product exists in Products page
- Check SKU is correct
- Refresh the page

### ML Predictions show "Low confidence"
- Need more historical data (minimum 7 days)
- Need at least 3 movements per product
- Continue recording movements regularly

### Movement not updating stock
- Check console for errors
- Verify product ID is correct
- Ensure quantity is positive number

---

## 📱 Keyboard Shortcuts (Future)

- `Ctrl+N` - New Product
- `Ctrl+M` - New Movement
- `Ctrl+S` - Search
- `/` - Focus search

---

## 📈 Reporting (Future Feature)

### Available Reports
- Stock Valuation
- Movement History
- Low Stock Report
- ABC Analysis
- Turnover Ratio
- ML Predictions Report

---

## 🔐 Security (Future Feature)

### User Roles
- **Admin** - Full access
- **Manager** - View + Edit
- **Staff** - View + Record movements
- **Auditor** - View only

### Audit Trail
- All actions logged
- User tracking
- Timestamp recording

---

## 🆘 Support

### Need Help?
- **Documentation:** `/docs`
- **API Docs:** http://localhost:5002/api/docs
- **ML Docs:** See `ml-service/README.md`

### Report Issues
- GitHub Issues
- Email: support@navexa.com

---

## 🎓 Tips & Tricks

1. **Use Reference Numbers**
   - Makes tracking easier
   - Links to external systems
   - Better audit trail

2. **Regular Backups**
   - Database backed up automatically
   - Export important data weekly

3. **Monitor Zones**
   - Keep utilization under 90%
   - Rebalance if needed
   - Plan capacity ahead

4. **Trust the ML**
   - Predictions improve with data
   - Review recommendations daily
   - Act on high-priority alerts

5. **Consistent Naming**
   - Use clear product names
   - Standard SKU format
   - Meaningful descriptions

---

**🎉 You're ready to manage your warehouse like a pro!**

For advanced features and API documentation, see the technical docs in `/docs` folder.
