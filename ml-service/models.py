import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

class StockPredictor:
    """ML Model for stock prediction and forecasting"""

    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)

    def prepare_data(self, movements):
        """Prepare movement data for ML"""
        if not movements:
            return None, None

        df = pd.DataFrame(movements)

        # Convert date strings to datetime
        df['date'] = pd.to_datetime(df['date'])

        # Create features
        df['day_of_week'] = df['date'].dt.dayofweek
        df['day_of_month'] = df['date'].dt.day
        df['month'] = df['date'].dt.month
        df['days_since_start'] = (df['date'] - df['date'].min()).dt.days

        # Separate inbound and outbound
        inbound = df[df['type'] == 'inbound'].copy()
        outbound = df[df['type'] == 'outbound'].copy()

        return inbound, outbound

    def predict_demand(self, product_id, history, days_ahead=7):
        """Predict future demand for a product"""
        if not history or len(history) < 3:
            return {
                'product_id': product_id,
                'predictions': [],
                'confidence': 'low',
                'message': 'Insufficient historical data'
            }

        inbound, outbound = self.prepare_data(history)

        if outbound is None or len(outbound) < 2:
            return {
                'product_id': product_id,
                'predictions': [],
                'confidence': 'low',
                'message': 'No outbound data available'
            }

        # Prepare training data
        X = outbound[['days_since_start', 'day_of_week', 'day_of_month', 'month']].values
        y = outbound['total'].values

        # Train model
        self.model.fit(X, y)

        # Make predictions
        last_date = outbound['date'].max()
        predictions = []

        for i in range(1, days_ahead + 1):
            future_date = last_date + timedelta(days=i)
            days_since = (future_date - outbound['date'].min()).days

            features = np.array([[
                days_since,
                future_date.dayofweek,
                future_date.day,
                future_date.month
            ]])

            pred = max(0, int(self.model.predict(features)[0]))

            predictions.append({
                'date': future_date.strftime('%Y-%m-%d'),
                'predicted_demand': pred
            })

        # Calculate average prediction
        avg_prediction = np.mean([p['predicted_demand'] for p in predictions])

        return {
            'product_id': product_id,
            'predictions': predictions,
            'average_daily_demand': int(avg_prediction),
            'total_predicted_demand': sum(p['predicted_demand'] for p in predictions),
            'confidence': 'high' if len(history) > 10 else 'medium'
        }

    def calculate_reorder_point(self, product, history, lead_time_days=7):
        """Calculate optimal reorder point"""
        if not history:
            return {
                'product_id': product['id'],
                'reorder_point': product.get('min_stock', 10),
                'reorder_quantity': 100,
                'confidence': 'low',
                'message': 'Using default values'
            }

        # Get demand prediction
        demand_pred = self.predict_demand(product['id'], history, lead_time_days)

        if not demand_pred['predictions']:
            return {
                'product_id': product['id'],
                'reorder_point': product.get('min_stock', 10),
                'reorder_quantity': 100,
                'confidence': 'low'
            }

        # Calculate reorder point: (average daily demand × lead time) + safety stock
        avg_daily_demand = demand_pred['average_daily_demand']
        safety_stock = avg_daily_demand * 0.5  # 50% safety buffer
        reorder_point = int((avg_daily_demand * lead_time_days) + safety_stock)

        # Calculate Economic Order Quantity (simplified)
        monthly_demand = avg_daily_demand * 30
        reorder_quantity = max(100, int(monthly_demand / 2))  # Order every 2 weeks

        return {
            'product_id': product['id'],
            'product_name': product.get('name', 'Unknown'),
            'current_stock': product.get('quantity', 0),
            'reorder_point': reorder_point,
            'reorder_quantity': reorder_quantity,
            'average_daily_demand': avg_daily_demand,
            'lead_time_days': lead_time_days,
            'safety_stock': int(safety_stock),
            'should_reorder': product.get('quantity', 0) <= reorder_point,
            'confidence': demand_pred['confidence']
        }

class RevenueForecaster:
    """ML Model for revenue forecasting"""

    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)

    def forecast(self, daily_revenue, days_ahead=14):
        """Forecast future revenue based on daily sales history"""
        if not daily_revenue or len(daily_revenue) < 7:
            return {
                'predictions': [],
                'historical': [],
                'confidence': 'low',
                'message': 'Butuh minimal 7 hari data penjualan'
            }

        df = pd.DataFrame(daily_revenue)
        df['date'] = pd.to_datetime(df['date'])
        df['revenue'] = df['revenue'].astype(float)

        # Features
        df['day_of_week'] = df['date'].dt.dayofweek
        df['day_of_month'] = df['date'].dt.day
        df['month'] = df['date'].dt.month
        df['days_since_start'] = (df['date'] - df['date'].min()).dt.days
        df['rolling_7d'] = df['revenue'].rolling(7, min_periods=1).mean()

        features = ['days_since_start', 'day_of_week', 'day_of_month', 'month', 'rolling_7d']
        X = df[features].values
        y = df['revenue'].values

        self.model.fit(X, y)

        # Historical data for chart
        historical = []
        for _, row in df.iterrows():
            historical.append({
                'date': row['date'].strftime('%Y-%m-%d'),
                'revenue': round(float(row['revenue']), 0)
            })

        # Predict future
        last_date = df['date'].max()
        last_rolling = float(df['rolling_7d'].iloc[-1])
        predictions = []

        for i in range(1, days_ahead + 1):
            future_date = last_date + timedelta(days=i)
            days_since = (future_date - df['date'].min()).days
            feat = np.array([[days_since, future_date.dayofweek, future_date.day, future_date.month, last_rolling]])
            pred = max(0, float(self.model.predict(feat)[0]))
            predictions.append({
                'date': future_date.strftime('%Y-%m-%d'),
                'predicted_revenue': round(pred, 0)
            })
            last_rolling = (last_rolling * 6 + pred) / 7

        total_predicted = sum(p['predicted_revenue'] for p in predictions)
        avg_historical = float(df['revenue'].mean())

        return {
            'predictions': predictions,
            'historical': historical[-30:],  # last 30 days for chart
            'total_predicted_revenue': round(total_predicted, 0),
            'avg_daily_predicted': round(total_predicted / days_ahead, 0),
            'avg_daily_historical': round(avg_historical, 0),
            'trend': 'up' if predictions[-1]['predicted_revenue'] > avg_historical else 'down',
            'confidence': 'high' if len(daily_revenue) > 30 else 'medium' if len(daily_revenue) > 14 else 'low',
            'data_points': len(daily_revenue)
        }


    def forecast_expenses(self, daily_expenses, days_ahead=30):
        """Forecast future expenses"""
        if not daily_expenses or len(daily_expenses) < 7:
            return {'predictions': [], 'total': 0, 'avg_daily': 0}

        df = pd.DataFrame(daily_expenses)
        df['date'] = pd.to_datetime(df['date'])
        df['total'] = df['total'].astype(float)
        avg = float(df['total'].mean())

        # Simple trend-based forecast (expenses are more stable than revenue)
        predictions = []
        last_date = df['date'].max()
        for i in range(1, days_ahead + 1):
            future_date = last_date + timedelta(days=i)
            predictions.append({
                'date': future_date.strftime('%Y-%m-%d'),
                'predicted_expense': round(avg, 0)
            })

        total = sum(p['predicted_expense'] for p in predictions)
        return {
            'predictions': predictions,
            'total_predicted': round(total, 0),
            'avg_daily': round(avg, 0),
        }

    def forecast_profit(self, revenue_forecast, expense_forecast):
        """Combine revenue and expense forecasts into profit forecast"""
        if not revenue_forecast.get('predictions') or not expense_forecast.get('predictions'):
            return {'message': 'Butuh data revenue dan expense untuk prediksi laba rugi'}

        rev_preds = revenue_forecast['predictions']
        exp_preds = expense_forecast['predictions']
        min_len = min(len(rev_preds), len(exp_preds))

        profit_preds = []
        for i in range(min_len):
            rev = rev_preds[i].get('predicted_revenue', 0)
            exp = exp_preds[i].get('predicted_expense', 0)
            profit_preds.append({
                'date': rev_preds[i]['date'],
                'revenue': rev,
                'expense': exp,
                'profit': round(rev - exp, 0)
            })

        total_rev = sum(p['revenue'] for p in profit_preds)
        total_exp = sum(p['expense'] for p in profit_preds)
        total_profit = total_rev - total_exp

        return {
            'predictions': profit_preds,
            'total_revenue': round(total_rev, 0),
            'total_expenses': round(total_exp, 0),
            'total_profit': round(total_profit, 0),
            'avg_daily_profit': round(total_profit / min_len, 0) if min_len > 0 else 0,
            'trend': 'profit' if total_profit > 0 else 'loss',
        }


class BusinessStrategyAnalyzer:
    """AI-powered business strategy recommendations"""

    def analyze(self, products, movements, anomalies, optimization_recs, revenue_forecast, sales_by_source):
        strategies = []

        # 1. Growth Opportunities — high demand products with adequate stock
        high_demand = [r for r in optimization_recs if r.get('action') == 'reorder_soon' and r.get('turnover_rate', 0) > 1]
        for item in high_demand[:3]:
            strategies.append({
                'type': 'growth',
                'priority': 'high',
                'title': f"Peluang Pertumbuhan: {item['product_name']}",
                'description': f"Produk ini memiliki turnover tinggi ({item['turnover_rate']}x). Pertimbangkan untuk menambah stok dan promosi lebih agresif.",
                'action': 'Tingkatkan stok & promosi',
                'product': item.get('product_name'),
            })

        # 2. Risk Alerts — urgent reorder + anomalies
        urgent = [r for r in optimization_recs if r.get('priority') == 'high']
        for item in urgent[:3]:
            strategies.append({
                'type': 'risk',
                'priority': 'high',
                'title': f"Stok Kritis: {item['product_name']}",
                'description': f"Stok saat ini {item.get('current_stock', 0)} unit (minimum {item.get('min_stock', 0)}). Segera lakukan reorder.",
                'action': 'Reorder segera',
                'product': item.get('product_name'),
            })

        for anomaly in (anomalies or [])[:2]:
            strategies.append({
                'type': 'risk',
                'priority': 'medium',
                'title': f"Anomali Terdeteksi: {anomaly.get('product_name', 'Unknown')}",
                'description': f"Pergerakan {anomaly.get('type', '')} sebanyak {anomaly.get('quantity', 0)} unit di luar normal ({anomaly.get('expected_range', '')}).",
                'action': 'Investigasi & verifikasi',
                'product': anomaly.get('product_name'),
            })

        # 3. Revenue Channel Optimization
        if sales_by_source:
            top_source = max(sales_by_source, key=lambda x: float(x.get('revenue', 0)))
            if float(top_source.get('revenue', 0)) > 0:
                strategies.append({
                    'type': 'revenue',
                    'priority': 'medium',
                    'title': f"Channel Terbaik: {top_source['source']}",
                    'description': f"Marketplace {top_source['source']} menghasilkan revenue tertinggi. Fokuskan promosi dan stok untuk channel ini.",
                    'action': 'Fokus promosi channel ini',
                    'product': None,
                })

        # 4. Revenue Trend Strategy
        if revenue_forecast and revenue_forecast.get('trend'):
            trend = revenue_forecast['trend']
            if trend == 'up':
                strategies.append({
                    'type': 'growth',
                    'priority': 'medium',
                    'title': 'Revenue Diprediksi Naik',
                    'description': f"AI memprediksi revenue harian rata-rata Rp {revenue_forecast.get('avg_daily_predicted', 0):,.0f}. Persiapkan stok untuk memenuhi demand.",
                    'action': 'Siapkan stok & kapasitas',
                    'product': None,
                })
            else:
                strategies.append({
                    'type': 'risk',
                    'priority': 'high',
                    'title': 'Revenue Diprediksi Turun',
                    'description': f"AI memprediksi penurunan revenue. Pertimbangkan promosi atau diskon untuk mendorong penjualan.",
                    'action': 'Tingkatkan promosi & diskon',
                    'product': None,
                })

        # 5. Stock Efficiency — slow movers
        slow = [r for r in optimization_recs if r.get('action') == 'reduce_stock']
        if slow:
            strategies.append({
                'type': 'efficiency',
                'priority': 'low',
                'title': f"{len(slow)} Produk Stok Berlebih",
                'description': f"Ada {len(slow)} produk dengan turnover rendah dan stok tinggi. Pertimbangkan diskon atau bundle untuk menggerakkan stok.",
                'action': 'Bundling atau diskon',
                'product': None,
            })

        # Sort by priority
        priority_order = {'high': 0, 'medium': 1, 'low': 2}
        strategies.sort(key=lambda x: priority_order.get(x['priority'], 2))

        # Summary
        summary = {
            'total_strategies': len(strategies),
            'high_priority': sum(1 for s in strategies if s['priority'] == 'high'),
            'growth_opportunities': sum(1 for s in strategies if s['type'] == 'growth'),
            'risk_alerts': sum(1 for s in strategies if s['type'] == 'risk'),
            'efficiency_tips': sum(1 for s in strategies if s['type'] == 'efficiency'),
        }

        return {'strategies': strategies, 'summary': summary}


class AnomalyDetector:
    """Detect anomalies in stock movements"""

    def detect_anomalies(self, movements):
        """Detect unusual patterns in stock movements"""
        if not movements or len(movements) < 5:
            return []

        df = pd.DataFrame(movements)
        anomalies = []

        # Calculate statistics
        quantities = df['quantity'].values
        mean = np.mean(quantities)
        std = np.std(quantities)

        # Detect outliers (values beyond 2 standard deviations)
        threshold = 2

        for idx, row in df.iterrows():
            z_score = abs((row['quantity'] - mean) / std) if std > 0 else 0

            if z_score > threshold:
                anomalies.append({
                    'movement_id': row['id'],
                    'product_name': row.get('product_name', 'Unknown'),
                    'type': row['type'],
                    'quantity': row['quantity'],
                    'expected_range': f"{int(mean - threshold*std)} - {int(mean + threshold*std)}",
                    'z_score': round(float(z_score), 2),
                    'severity': 'high' if z_score > 3 else 'medium',
                    'created_at': str(row['created_at'])
                })

        return anomalies

class StockOptimizer:
    """Optimize inventory levels"""

    def optimize_inventory(self, products, movements):
        """Provide optimization recommendations"""
        recommendations = []

        for product in products:
            current_stock = product.get('quantity', 0)
            min_stock = product.get('min_stock', 10)

            # Find movements for this product
            product_movements = [m for m in movements if m['product_id'] == product['id']]

            if not product_movements:
                continue

            # Calculate turnover rate
            total_outbound = sum(m['quantity'] for m in product_movements if m['type'] == 'outbound')
            total_inbound = sum(m['quantity'] for m in product_movements if m['type'] == 'inbound')

            if total_outbound == 0:
                turnover_rate = 0
            else:
                turnover_rate = round(total_outbound / max(1, current_stock), 2)

            # Determine action
            action = None
            priority = 'low'

            if current_stock <= min_stock:
                action = 'reorder_urgent'
                priority = 'high'
            elif current_stock <= min_stock * 2:
                action = 'reorder_soon'
                priority = 'medium'
            elif turnover_rate < 0.5 and current_stock > min_stock * 3:
                action = 'reduce_stock'
                priority = 'low'

            if action:
                recommendations.append({
                    'product_id': product['id'],
                    'product_name': product.get('name', 'Unknown'),
                    'sku': product.get('sku', ''),
                    'current_stock': current_stock,
                    'min_stock': min_stock,
                    'turnover_rate': turnover_rate,
                    'action': action,
                    'priority': priority,
                    'total_inbound': total_inbound,
                    'total_outbound': total_outbound
                })

        # Sort by priority
        priority_order = {'high': 0, 'medium': 1, 'low': 2}
        recommendations.sort(key=lambda x: priority_order[x['priority']])

        return recommendations
