import psycopg2
from psycopg2.extras import RealDictCursor
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    """Create database connection"""
    return psycopg2.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        port=os.getenv('DB_PORT', 5432),
        database=os.getenv('DB_NAME', 'navexa_wms'),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres123'),
        cursor_factory=RealDictCursor
    )

def get_products():
    """Get all products"""
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            ORDER BY p.id
        """)
        products = cur.fetchall()
        cur.close()
        return products
    finally:
        conn.close()

def get_movements(days=30):
    """Get stock movements for last N days"""
    days = max(1, min(int(days), 365))
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                sm.*,
                p.sku,
                p.name as product_name,
                c.name as category_name
            FROM stock_movements sm
            LEFT JOIN products p ON sm.product_id = p.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE sm.created_at >= CURRENT_DATE - make_interval(days => %s)
            ORDER BY sm.created_at DESC
        """, (days,))
        movements = cur.fetchall()
        cur.close()
        return movements
    finally:
        conn.close()

def get_daily_revenue(days=90):
    """Get daily revenue aggregates for forecasting"""
    days = max(1, min(int(days), 365))
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                DATE(sale_date) as date,
                COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as order_count
            FROM sales
            WHERE sale_date >= CURRENT_DATE - make_interval(days => %s)
            GROUP BY DATE(sale_date)
            ORDER BY date ASC
        """, (days,))
        data = cur.fetchall()
        cur.close()
        return data
    finally:
        conn.close()

def get_sales_by_source(days=30):
    """Get revenue per marketplace per day"""
    days = max(1, min(int(days), 365))
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                COALESCE(source, 'Other') as source,
                COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as order_count
            FROM sales
            WHERE sale_date >= CURRENT_DATE - make_interval(days => %s)
            GROUP BY source
            ORDER BY revenue DESC
        """, (days,))
        data = cur.fetchall()
        cur.close()
        return data
    finally:
        conn.close()

def get_daily_expenses(days=90):
    """Get daily expense aggregates for forecasting"""
    days = max(1, min(int(days), 365))
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                expense_date as date,
                COALESCE(SUM(amount), 0) as total
            FROM expenses
            WHERE expense_date >= CURRENT_DATE - make_interval(days => %s)
            GROUP BY expense_date
            ORDER BY expense_date ASC
        """, (days,))
        data = cur.fetchall()
        cur.close()
        return data
    finally:
        conn.close()

def get_top_moving_products(limit=5):
    """Get most active products by outbound movements"""
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                p.id, p.name, p.sku, p.quantity, p.min_stock, p.price,
                COALESCE(SUM(sm.quantity), 0) as total_outbound
            FROM products p
            JOIN stock_movements sm ON sm.product_id = p.id AND sm.type = 'outbound'
            WHERE sm.created_at >= CURRENT_DATE - INTERVAL '90 days'
            GROUP BY p.id, p.name, p.sku, p.quantity, p.min_stock, p.price
            ORDER BY total_outbound DESC
            LIMIT %s
        """, (limit,))
        data = cur.fetchall()
        cur.close()
        return data
    finally:
        conn.close()

def get_product_history(product_id, days=90):
    """Get movement history for a specific product"""
    days = max(1, min(int(days), 365))
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                DATE(created_at) as date,
                type,
                SUM(quantity) as total
            FROM stock_movements
            WHERE product_id = %s
            AND created_at >= CURRENT_DATE - make_interval(days => %s)
            GROUP BY DATE(created_at), type
            ORDER BY date ASC
        """, (product_id, days))
        history = cur.fetchall()
        cur.close()
        return history
    finally:
        conn.close()
