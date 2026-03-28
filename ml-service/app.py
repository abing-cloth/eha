from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from dotenv import load_dotenv
from database import get_products, get_movements, get_product_history, get_daily_revenue, get_sales_by_source, get_top_moving_products, get_daily_expenses
from models import StockPredictor, AnomalyDetector, StockOptimizer, RevenueForecaster, BusinessStrategyAnalyzer

load_dotenv()

app = Flask(__name__)
CORS(app)

# Internal API key for service-to-service auth
ML_API_KEY = os.getenv('ML_SERVICE_API_KEY', '')

@app.before_request
def check_api_key():
    """Require API key for all endpoints except /health"""
    if request.path == '/health':
        return None
    key = request.headers.get('X-API-Key', '')
    if not ML_API_KEY or key != ML_API_KEY:
        return jsonify({'error': 'Unauthorized'}), 401

# Initialize ML models
predictor = StockPredictor()
anomaly_detector = AnomalyDetector()
optimizer = StockOptimizer()
revenue_forecaster = RevenueForecaster()
strategy_analyzer = BusinessStrategyAnalyzer()

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'service': 'Navexa WMS ML Service',
        'version': '1.0.0'
    })

@app.route('/api/ml/predict/<int:product_id>', methods=['GET'])
def predict_demand(product_id):
    """Predict demand for a specific product"""
    try:
        days_ahead = int(request.args.get('days', 7))
        history_days = int(request.args.get('history_days', 90))

        # Get historical data
        history = get_product_history(product_id, history_days)

        # Make prediction
        prediction = predictor.predict_demand(product_id, history, days_ahead)

        return jsonify(prediction)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/reorder/<int:product_id>', methods=['GET'])
def calculate_reorder(product_id):
    """Calculate reorder point for a product"""
    try:
        lead_time = int(request.args.get('lead_time', 7))

        # Get product and history
        products = get_products()
        product = next((p for p in products if p['id'] == product_id), None)

        if not product:
            return jsonify({'error': 'Product not found'}), 404

        history = get_product_history(product_id, 90)

        # Calculate reorder point
        reorder_info = predictor.calculate_reorder_point(product, history, lead_time)

        return jsonify(reorder_info)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/reorder-all', methods=['GET'])
def calculate_all_reorders():
    """Calculate reorder points for all products"""
    try:
        lead_time = int(request.args.get('lead_time', 7))

        products = get_products()
        reorder_recommendations = []

        for product in products:
            history = get_product_history(product['id'], 90)
            reorder_info = predictor.calculate_reorder_point(product, history, lead_time)

            if reorder_info.get('should_reorder'):
                reorder_recommendations.append(reorder_info)

        return jsonify({
            'total_products': len(products),
            'products_needing_reorder': len(reorder_recommendations),
            'recommendations': reorder_recommendations
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/anomalies', methods=['GET'])
def detect_anomalies():
    """Detect anomalies in recent stock movements"""
    try:
        days = int(request.args.get('days', 30))

        movements = get_movements(days)
        anomalies = anomaly_detector.detect_anomalies(movements)

        return jsonify({
            'total_movements': len(movements),
            'anomalies_detected': len(anomalies),
            'anomalies': anomalies
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/optimize', methods=['GET'])
def optimize_inventory():
    """Get inventory optimization recommendations"""
    try:
        days = int(request.args.get('days', 30))

        products = get_products()
        movements = get_movements(days)

        recommendations = optimizer.optimize_inventory(products, movements)

        # Categorize by priority
        high_priority = [r for r in recommendations if r['priority'] == 'high']
        medium_priority = [r for r in recommendations if r['priority'] == 'medium']
        low_priority = [r for r in recommendations if r['priority'] == 'low']

        return jsonify({
            'total_products': len(products),
            'total_recommendations': len(recommendations),
            'high_priority': high_priority,
            'medium_priority': medium_priority,
            'low_priority': low_priority,
            'summary': {
                'high_priority_count': len(high_priority),
                'medium_priority_count': len(medium_priority),
                'low_priority_count': len(low_priority)
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/insights', methods=['GET'])
def get_insights():
    """Get comprehensive ML insights"""
    try:
        products = get_products()
        movements = get_movements(30)

        # Get various insights
        anomalies = anomaly_detector.detect_anomalies(movements)
        recommendations = optimizer.optimize_inventory(products, movements)

        # Calculate summary statistics
        total_stock = sum(p.get('quantity', 0) for p in products)
        low_stock_count = sum(1 for p in products if p.get('quantity', 0) <= p.get('min_stock', 10))

        return jsonify({
            'summary': {
                'total_products': len(products),
                'total_stock_value': total_stock,
                'low_stock_products': low_stock_count,
                'anomalies_detected': len(anomalies),
                'optimization_opportunities': len(recommendations)
            },
            'recent_anomalies': anomalies[:5],
            'top_recommendations': recommendations[:10]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/demand-top', methods=['GET'])
def demand_top_products():
    """Get demand forecast for top moving products"""
    try:
        top_products = get_top_moving_products(5)
        results = []
        for product in top_products:
            history = get_product_history(product['id'], 90)
            prediction = predictor.predict_demand(product['id'], history, 7)
            results.append({
                'product_id': product['id'],
                'product_name': product['name'],
                'sku': product['sku'],
                'current_stock': product['quantity'],
                'min_stock': product['min_stock'],
                'total_outbound_90d': product['total_outbound'],
                'predictions': prediction.get('predictions', []),
                'avg_daily_demand': prediction.get('average_daily_demand', 0),
                'confidence': prediction.get('confidence', 'low'),
            })
        return jsonify({'products': results, 'count': len(results)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/strategy', methods=['GET'])
def business_strategy():
    """Get AI-powered business strategy recommendations"""
    try:
        products = get_products()
        movements = get_movements(30)
        daily_revenue = get_daily_revenue(90)
        sales_source = get_sales_by_source(30)

        anomalies = anomaly_detector.detect_anomalies(movements)
        optimization = optimizer.optimize_inventory(products, movements)
        forecast = revenue_forecaster.forecast(daily_revenue, 14)

        result = strategy_analyzer.analyze(
            products, movements, anomalies, optimization, forecast, sales_source
        )

        result['ml_summary'] = {
            'anomalies_count': len(anomalies),
            'optimization_count': len(optimization),
            'forecast_trend': forecast.get('trend', 'unknown'),
            'forecast_confidence': forecast.get('confidence', 'low'),
            'total_products': len(products),
            'low_stock_count': sum(1 for p in products if p.get('quantity', 0) <= p.get('min_stock', 10)),
        }

        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/expense-forecast', methods=['GET'])
def forecast_expenses():
    """Forecast future expenses"""
    try:
        days_ahead = int(request.args.get('days_ahead', 30))
        history_days = int(request.args.get('history_days', 90))
        daily_expenses = get_daily_expenses(history_days)
        result = revenue_forecaster.forecast_expenses(daily_expenses, days_ahead)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/profit-forecast', methods=['GET'])
def forecast_profit():
    """Forecast profit/loss combining revenue and expenses"""
    try:
        days_ahead = int(request.args.get('days_ahead', 14))
        daily_revenue = get_daily_revenue(90)
        daily_expenses = get_daily_expenses(90)
        rev_forecast = revenue_forecaster.forecast(daily_revenue, days_ahead)
        exp_forecast = revenue_forecaster.forecast_expenses(daily_expenses, days_ahead)
        result = revenue_forecaster.forecast_profit(rev_forecast, exp_forecast)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/revenue-forecast', methods=['GET'])
def forecast_revenue():
    """Forecast future revenue based on sales history"""
    try:
        days_ahead = int(request.args.get('days_ahead', 14))
        history_days = int(request.args.get('history_days', 90))

        daily_revenue = get_daily_revenue(history_days)
        forecast = revenue_forecaster.forecast(daily_revenue, days_ahead)

        return jsonify(forecast)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5003))
    app.run(host='0.0.0.0', port=port, debug=False)
