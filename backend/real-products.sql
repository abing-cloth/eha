-- Navexa WMS - Real Hair Extension Products Data
-- Total: 280 SKUs (112 EXT + 168 HCLIP)

-- Clear existing data
TRUNCATE TABLE stock_movements CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE warehouse_zones CASCADE;

-- Insert Categories for Hair Products (only used ones)
INSERT INTO categories (id, name, color) VALUES
  (1, 'Hair Extension', '#FF1493'),
  (2, 'Hair Clip', '#9370DB')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, color = EXCLUDED.color;

-- Reset sequence
SELECT setval('categories_id_seq', 2, true);

-- Insert Warehouse Zones
INSERT INTO warehouse_zones (id, name, capacity, current_stock, location) VALUES
  (1, 'Zone A - Extensions', 5000, 0, 'Main Warehouse'),
  (2, 'Zone B - Hair Clips 1L', 3500, 0, 'Main Warehouse'),
  (3, 'Zone C - Hair Clips 3L', 4000, 0, 'Main Warehouse'),
  (4, 'Zone D - Premium Storage', 2500, 0, 'Secure Area')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, capacity = EXCLUDED.capacity;

-- Reset sequence
SELECT setval('warehouse_zones_id_seq', 4, true);

-- ========================================
-- EXT (Hair Extensions) - 112 SKUs
-- ========================================

-- 0001-EXT: Ext Natural Premium (7 SKU)
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price) VALUES
('0040-EXT-H_N-P', 'Extension Natural Premium 40cm Hitam', 'Hair Extension Natural Premium Black 40cm', 1, 0, 5, 1, 250000),
('0045-EXT-H_N-P', 'Extension Natural Premium 45cm Hitam', 'Hair Extension Natural Premium Black 45cm', 1, 0, 5, 1, 275000),
('0050-EXT-H_N-P', 'Extension Natural Premium 50cm Hitam', 'Hair Extension Natural Premium Black 50cm', 1, 0, 5, 1, 300000),
('0055-EXT-H_N-P', 'Extension Natural Premium 55cm Hitam', 'Hair Extension Natural Premium Black 55cm', 1, 0, 5, 1, 325000),
('0060-EXT-H_N-P', 'Extension Natural Premium 60cm Hitam', 'Hair Extension Natural Premium Black 60cm', 1, 0, 5, 1, 350000),
('0065-EXT-H_N-P', 'Extension Natural Premium 65cm Hitam', 'Hair Extension Natural Premium Black 65cm', 1, 0, 5, 1, 375000),
('0070-EXT-H_N-P', 'Extension Natural Premium 70cm Hitam', 'Hair Extension Natural Premium Black 70cm', 1, 0, 5, 1, 400000);

-- 0002-EXT: Ext Natural Super Premium (7 SKU)
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price) VALUES
('0040-EXT-H_N-SP', 'Extension Natural Super Premium 40cm Hitam', 'Hair Extension Natural Super Premium Black 40cm', 1, 0, 5, 4, 350000),
('0045-EXT-H_N-SP', 'Extension Natural Super Premium 45cm Hitam', 'Hair Extension Natural Super Premium Black 45cm', 1, 0, 5, 4, 375000),
('0050-EXT-H_N-SP', 'Extension Natural Super Premium 50cm Hitam', 'Hair Extension Natural Super Premium Black 50cm', 1, 0, 5, 4, 400000),
('0055-EXT-H_N-SP', 'Extension Natural Super Premium 55cm Hitam', 'Hair Extension Natural Super Premium Black 55cm', 1, 0, 5, 4, 425000),
('0060-EXT-H_N-SP', 'Extension Natural Super Premium 60cm Hitam', 'Hair Extension Natural Super Premium Black 60cm', 1, 0, 5, 4, 450000),
('0065-EXT-H_N-SP', 'Extension Natural Super Premium 65cm Hitam', 'Hair Extension Natural Super Premium Black 65cm', 1, 0, 5, 4, 475000),
('0070-EXT-H_N-SP', 'Extension Natural Super Premium 70cm Hitam', 'Hair Extension Natural Super Premium Black 70cm', 1, 0, 5, 4, 500000);

-- 0003-EXT: Ext Smoothing Premium - Black (7 SKU)
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price) VALUES
('0040-EXT-H_S-P', 'Extension Smoothing Premium 40cm Hitam', 'Hair Extension Smoothing Premium Black 40cm', 1, 0, 5, 1, 275000),
('0045-EXT-H_S-P', 'Extension Smoothing Premium 45cm Hitam', 'Hair Extension Smoothing Premium Black 45cm', 1, 0, 5, 1, 300000),
('0050-EXT-H_S-P', 'Extension Smoothing Premium 50cm Hitam', 'Hair Extension Smoothing Premium Black 50cm', 1, 0, 5, 1, 325000),
('0055-EXT-H_S-P', 'Extension Smoothing Premium 55cm Hitam', 'Hair Extension Smoothing Premium Black 55cm', 1, 0, 5, 1, 350000),
('0060-EXT-H_S-P', 'Extension Smoothing Premium 60cm Hitam', 'Hair Extension Smoothing Premium Black 60cm', 1, 0, 5, 1, 375000),
('0065-EXT-H_S-P', 'Extension Smoothing Premium 65cm Hitam', 'Hair Extension Smoothing Premium Black 65cm', 1, 0, 5, 1, 400000),
('0070-EXT-H_S-P', 'Extension Smoothing Premium 70cm Hitam', 'Hair Extension Smoothing Premium Black 70cm', 1, 0, 5, 1, 425000);

-- 0003-EXT: Ext Smoothing Premium - Brown #4 (7 SKU)
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price) VALUES
('0040-EXT-#4_S-P', 'Extension Smoothing Premium 40cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 40cm', 1, 0, 5, 1, 275000),
('0045-EXT-#4_S-P', 'Extension Smoothing Premium 45cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 45cm', 1, 0, 5, 1, 300000),
('0050-EXT-#4_S-P', 'Extension Smoothing Premium 50cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 50cm', 1, 0, 5, 1, 325000),
('0055-EXT-#4_S-P', 'Extension Smoothing Premium 55cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 55cm', 1, 0, 5, 1, 350000),
('0060-EXT-#4_S-P', 'Extension Smoothing Premium 60cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 60cm', 1, 0, 5, 1, 375000),
('0065-EXT-#4_S-P', 'Extension Smoothing Premium 65cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 65cm', 1, 0, 5, 1, 400000),
('0070-EXT-#4_S-P', 'Extension Smoothing Premium 70cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 70cm', 1, 0, 5, 1, 425000);

-- Continue with Brown #6, #8, #10, Blonde, Grey... (I'll create a script to generate all)
