-- Navexa WMS - Real Hair Products Data
-- Auto-generated from real product catalog
-- Total: 560 SKUs (168 EXT + 392 HCLIP)

BEGIN;

-- Clear existing data
TRUNCATE TABLE stock_movements CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE warehouse_zones CASCADE;

-- Insert Categories
INSERT INTO categories (id, name, color) VALUES
  (1, 'Hair Extension', '#FF1493'),
  (2, 'Hair Clip', '#9370DB')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, color = EXCLUDED.color;

SELECT setval('categories_id_seq', 2, true);

-- Insert Warehouse Zones
INSERT INTO warehouse_zones (id, name, capacity, current_stock, location) VALUES
  (1, 'Zone A - Extensions', 5000, 0, 'Main Warehouse'),
  (2, 'Zone B - Hair Clips 1L', 3500, 0, 'Main Warehouse'),
  (3, 'Zone C - Hair Clips 3L', 4000, 0, 'Main Warehouse'),
  (4, 'Zone D - Premium Storage', 2500, 0, 'Secure Area')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, capacity = EXCLUDED.capacity;

SELECT setval('warehouse_zones_id_seq', 4, true);

-- Insert Products
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-H_N-P', 'Extension Natural Premium 40cm Hitam', 'Hair Extension Natural Premium Hitam 40cm', 1, 0, 5, 1, 4250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-H_N-P', 'Extension Natural Premium 45cm Hitam', 'Hair Extension Natural Premium Hitam 45cm', 1, 0, 5, 1, 4750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-H_N-P', 'Extension Natural Premium 50cm Hitam', 'Hair Extension Natural Premium Hitam 50cm', 1, 0, 5, 1, 5250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-H_N-P', 'Extension Natural Premium 55cm Hitam', 'Hair Extension Natural Premium Hitam 55cm', 1, 0, 5, 1, 5750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-H_N-P', 'Extension Natural Premium 60cm Hitam', 'Hair Extension Natural Premium Hitam 60cm', 1, 0, 5, 1, 6250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-H_N-P', 'Extension Natural Premium 65cm Hitam', 'Hair Extension Natural Premium Hitam 65cm', 1, 0, 5, 1, 7250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-H_N-P', 'Extension Natural Premium 70cm Hitam', 'Hair Extension Natural Premium Hitam 70cm', 1, 0, 5, 1, 8350);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-H_N-SP', 'Extension Natural Super Premium 40cm Hitam', 'Hair Extension Natural Super Premium Hitam 40cm', 1, 0, 5, 4, 5560);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-H_N-SP', 'Extension Natural Super Premium 45cm Hitam', 'Hair Extension Natural Super Premium Hitam 45cm', 1, 0, 5, 4, 5860);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-H_N-SP', 'Extension Natural Super Premium 50cm Hitam', 'Hair Extension Natural Super Premium Hitam 50cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-H_N-SP', 'Extension Natural Super Premium 55cm Hitam', 'Hair Extension Natural Super Premium Hitam 55cm', 1, 0, 5, 4, 6660);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-H_N-SP', 'Extension Natural Super Premium 60cm Hitam', 'Hair Extension Natural Super Premium Hitam 60cm', 1, 0, 5, 4, 7060);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-H_N-SP', 'Extension Natural Super Premium 65cm Hitam', 'Hair Extension Natural Super Premium Hitam 65cm', 1, 0, 5, 4, 8060);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-H_N-SP', 'Extension Natural Super Premium 70cm Hitam', 'Hair Extension Natural Super Premium Hitam 70cm', 1, 0, 5, 4, 9060);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-H_S-P', 'Extension Smoothing Premium 40cm Hitam', 'Hair Extension Smoothing Premium Hitam 40cm', 1, 0, 5, 1, 4750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-H_S-P', 'Extension Smoothing Premium 45cm Hitam', 'Hair Extension Smoothing Premium Hitam 45cm', 1, 0, 5, 1, 5250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-H_S-P', 'Extension Smoothing Premium 50cm Hitam', 'Hair Extension Smoothing Premium Hitam 50cm', 1, 0, 5, 1, 5750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-H_S-P', 'Extension Smoothing Premium 55cm Hitam', 'Hair Extension Smoothing Premium Hitam 55cm', 1, 0, 5, 1, 6250);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-H_S-P', 'Extension Smoothing Premium 60cm Hitam', 'Hair Extension Smoothing Premium Hitam 60cm', 1, 0, 5, 1, 6750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-H_S-P', 'Extension Smoothing Premium 65cm Hitam', 'Hair Extension Smoothing Premium Hitam 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-H_S-P', 'Extension Smoothing Premium 70cm Hitam', 'Hair Extension Smoothing Premium Hitam 70cm', 1, 0, 5, 1, 8850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#1_S-P', 'Extension Smoothing Premium 40cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#1_S-P', 'Extension Smoothing Premium 45cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#1_S-P', 'Extension Smoothing Premium 50cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#1_S-P', 'Extension Smoothing Premium 55cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#1_S-P', 'Extension Smoothing Premium 60cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#1_S-P', 'Extension Smoothing Premium 65cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#1_S-P', 'Extension Smoothing Premium 70cm Brown #1', 'Hair Extension Smoothing Premium Brown #1 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#2_S-P', 'Extension Smoothing Premium 40cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#2_S-P', 'Extension Smoothing Premium 45cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#2_S-P', 'Extension Smoothing Premium 50cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#2_S-P', 'Extension Smoothing Premium 55cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#2_S-P', 'Extension Smoothing Premium 60cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#2_S-P', 'Extension Smoothing Premium 65cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#2_S-P', 'Extension Smoothing Premium 70cm Brown #2', 'Hair Extension Smoothing Premium Brown #2 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#4_S-P', 'Extension Smoothing Premium 40cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#4_S-P', 'Extension Smoothing Premium 45cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#4_S-P', 'Extension Smoothing Premium 50cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#4_S-P', 'Extension Smoothing Premium 55cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#4_S-P', 'Extension Smoothing Premium 60cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#4_S-P', 'Extension Smoothing Premium 65cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#4_S-P', 'Extension Smoothing Premium 70cm Brown #4', 'Hair Extension Smoothing Premium Brown #4 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#6_S-P', 'Extension Smoothing Premium 40cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#6_S-P', 'Extension Smoothing Premium 45cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#6_S-P', 'Extension Smoothing Premium 50cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#6_S-P', 'Extension Smoothing Premium 55cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#6_S-P', 'Extension Smoothing Premium 60cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#6_S-P', 'Extension Smoothing Premium 65cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#6_S-P', 'Extension Smoothing Premium 70cm Brown #6', 'Hair Extension Smoothing Premium Brown #6 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#8_S-P', 'Extension Smoothing Premium 40cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#8_S-P', 'Extension Smoothing Premium 45cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#8_S-P', 'Extension Smoothing Premium 50cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#8_S-P', 'Extension Smoothing Premium 55cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#8_S-P', 'Extension Smoothing Premium 60cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#8_S-P', 'Extension Smoothing Premium 65cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#8_S-P', 'Extension Smoothing Premium 70cm Brown #8', 'Hair Extension Smoothing Premium Brown #8 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#10_S-P', 'Extension Smoothing Premium 40cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#10_S-P', 'Extension Smoothing Premium 45cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#10_S-P', 'Extension Smoothing Premium 50cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#10_S-P', 'Extension Smoothing Premium 55cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#10_S-P', 'Extension Smoothing Premium 60cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#10_S-P', 'Extension Smoothing Premium 65cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#10_S-P', 'Extension Smoothing Premium 70cm Brown #10', 'Hair Extension Smoothing Premium Brown #10 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#12_S-P', 'Extension Smoothing Premium 40cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 40cm', 1, 0, 5, 1, 4950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#12_S-P', 'Extension Smoothing Premium 45cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 45cm', 1, 0, 5, 1, 5450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#12_S-P', 'Extension Smoothing Premium 50cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 50cm', 1, 0, 5, 1, 5950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#12_S-P', 'Extension Smoothing Premium 55cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 55cm', 1, 0, 5, 1, 6450);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#12_S-P', 'Extension Smoothing Premium 60cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 60cm', 1, 0, 5, 1, 6950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#12_S-P', 'Extension Smoothing Premium 65cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 65cm', 1, 0, 5, 1, 7850);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#12_S-P', 'Extension Smoothing Premium 70cm Brown #12', 'Hair Extension Smoothing Premium Brown #12 70cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-BLON_S-P', 'Extension Smoothing Premium 40cm Blonde', 'Hair Extension Smoothing Premium Blonde 40cm', 1, 0, 5, 1, 5650);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-BLON_S-P', 'Extension Smoothing Premium 45cm Blonde', 'Hair Extension Smoothing Premium Blonde 45cm', 1, 0, 5, 1, 6350);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-BLON_S-P', 'Extension Smoothing Premium 50cm Blonde', 'Hair Extension Smoothing Premium Blonde 50cm', 1, 0, 5, 1, 7150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-BLON_S-P', 'Extension Smoothing Premium 55cm Blonde', 'Hair Extension Smoothing Premium Blonde 55cm', 1, 0, 5, 1, 7950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-BLON_S-P', 'Extension Smoothing Premium 60cm Blonde', 'Hair Extension Smoothing Premium Blonde 60cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-BLON_S-P', 'Extension Smoothing Premium 65cm Blonde', 'Hair Extension Smoothing Premium Blonde 65cm', 1, 0, 5, 1, 9150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-BLON_S-P', 'Extension Smoothing Premium 70cm Blonde', 'Hair Extension Smoothing Premium Blonde 70cm', 1, 0, 5, 1, 9550);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-GRY_S-P', 'Extension Smoothing Premium 40cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 40cm', 1, 0, 5, 1, 5650);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-GRY_S-P', 'Extension Smoothing Premium 45cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 45cm', 1, 0, 5, 1, 6350);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-GRY_S-P', 'Extension Smoothing Premium 50cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 50cm', 1, 0, 5, 1, 7150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-GRY_S-P', 'Extension Smoothing Premium 55cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 55cm', 1, 0, 5, 1, 7950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-GRY_S-P', 'Extension Smoothing Premium 60cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 60cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-GRY_S-P', 'Extension Smoothing Premium 65cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 65cm', 1, 0, 5, 1, 9150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-GRY_S-P', 'Extension Smoothing Premium 70cm Abu-Abu', 'Hair Extension Smoothing Premium Abu-Abu 70cm', 1, 0, 5, 1, 9550);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-PLG_S-P', 'Extension Smoothing Premium 40cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 40cm', 1, 0, 5, 1, 5650);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-PLG_S-P', 'Extension Smoothing Premium 45cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 45cm', 1, 0, 5, 1, 6350);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-PLG_S-P', 'Extension Smoothing Premium 50cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 50cm', 1, 0, 5, 1, 7150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-PLG_S-P', 'Extension Smoothing Premium 55cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 55cm', 1, 0, 5, 1, 7950);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-PLG_S-P', 'Extension Smoothing Premium 60cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 60cm', 1, 0, 5, 1, 8750);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-PLG_S-P', 'Extension Smoothing Premium 65cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 65cm', 1, 0, 5, 1, 9150);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-PLG_S-P', 'Extension Smoothing Premium 70cm Pelangi', 'Hair Extension Smoothing Premium Pelangi 70cm', 1, 0, 5, 1, 9550);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-H_S-SP', 'Extension Smoothing Super Premium 40cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 40cm', 1, 0, 5, 4, 6060);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-H_S-SP', 'Extension Smoothing Super Premium 45cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 45cm', 1, 0, 5, 4, 6560);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-H_S-SP', 'Extension Smoothing Super Premium 50cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 50cm', 1, 0, 5, 4, 7060);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-H_S-SP', 'Extension Smoothing Super Premium 55cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 55cm', 1, 0, 5, 4, 7560);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-H_S-SP', 'Extension Smoothing Super Premium 60cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 60cm', 1, 0, 5, 4, 8560);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-H_S-SP', 'Extension Smoothing Super Premium 65cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 65cm', 1, 0, 5, 4, 9160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-H_S-SP', 'Extension Smoothing Super Premium 70cm Hitam', 'Hair Extension Smoothing Super Premium Hitam 70cm', 1, 0, 5, 4, 10160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#1_S-SP', 'Extension Smoothing Super Premium 40cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#1_S-SP', 'Extension Smoothing Super Premium 45cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#1_S-SP', 'Extension Smoothing Super Premium 50cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#1_S-SP', 'Extension Smoothing Super Premium 55cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#1_S-SP', 'Extension Smoothing Super Premium 60cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#1_S-SP', 'Extension Smoothing Super Premium 65cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#1_S-SP', 'Extension Smoothing Super Premium 70cm Brown #1', 'Hair Extension Smoothing Super Premium Brown #1 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#2_S-SP', 'Extension Smoothing Super Premium 40cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#2_S-SP', 'Extension Smoothing Super Premium 45cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#2_S-SP', 'Extension Smoothing Super Premium 50cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#2_S-SP', 'Extension Smoothing Super Premium 55cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#2_S-SP', 'Extension Smoothing Super Premium 60cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#2_S-SP', 'Extension Smoothing Super Premium 65cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#2_S-SP', 'Extension Smoothing Super Premium 70cm Brown #2', 'Hair Extension Smoothing Super Premium Brown #2 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#4_S-SP', 'Extension Smoothing Super Premium 40cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#4_S-SP', 'Extension Smoothing Super Premium 45cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#4_S-SP', 'Extension Smoothing Super Premium 50cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#4_S-SP', 'Extension Smoothing Super Premium 55cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#4_S-SP', 'Extension Smoothing Super Premium 60cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#4_S-SP', 'Extension Smoothing Super Premium 65cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#4_S-SP', 'Extension Smoothing Super Premium 70cm Brown #4', 'Hair Extension Smoothing Super Premium Brown #4 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#6_S-SP', 'Extension Smoothing Super Premium 40cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#6_S-SP', 'Extension Smoothing Super Premium 45cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#6_S-SP', 'Extension Smoothing Super Premium 50cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#6_S-SP', 'Extension Smoothing Super Premium 55cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#6_S-SP', 'Extension Smoothing Super Premium 60cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#6_S-SP', 'Extension Smoothing Super Premium 65cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#6_S-SP', 'Extension Smoothing Super Premium 70cm Brown #6', 'Hair Extension Smoothing Super Premium Brown #6 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#8_S-SP', 'Extension Smoothing Super Premium 40cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#8_S-SP', 'Extension Smoothing Super Premium 45cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#8_S-SP', 'Extension Smoothing Super Premium 50cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#8_S-SP', 'Extension Smoothing Super Premium 55cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#8_S-SP', 'Extension Smoothing Super Premium 60cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#8_S-SP', 'Extension Smoothing Super Premium 65cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#8_S-SP', 'Extension Smoothing Super Premium 70cm Brown #8', 'Hair Extension Smoothing Super Premium Brown #8 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#10_S-SP', 'Extension Smoothing Super Premium 40cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#10_S-SP', 'Extension Smoothing Super Premium 45cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#10_S-SP', 'Extension Smoothing Super Premium 50cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#10_S-SP', 'Extension Smoothing Super Premium 55cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#10_S-SP', 'Extension Smoothing Super Premium 60cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#10_S-SP', 'Extension Smoothing Super Premium 65cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#10_S-SP', 'Extension Smoothing Super Premium 70cm Brown #10', 'Hair Extension Smoothing Super Premium Brown #10 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-#12_S-SP', 'Extension Smoothing Super Premium 40cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 40cm', 1, 0, 5, 4, 6260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-#12_S-SP', 'Extension Smoothing Super Premium 45cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 45cm', 1, 0, 5, 4, 7260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-#12_S-SP', 'Extension Smoothing Super Premium 50cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 50cm', 1, 0, 5, 4, 8260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-#12_S-SP', 'Extension Smoothing Super Premium 55cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 55cm', 1, 0, 5, 4, 9260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-#12_S-SP', 'Extension Smoothing Super Premium 60cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 60cm', 1, 0, 5, 4, 10260);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-#12_S-SP', 'Extension Smoothing Super Premium 65cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 65cm', 1, 0, 5, 4, 11160);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-#12_S-SP', 'Extension Smoothing Super Premium 70cm Brown #12', 'Hair Extension Smoothing Super Premium Brown #12 70cm', 1, 0, 5, 4, 12000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 40cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 40cm', 1, 0, 5, 4, 6960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 45cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 45cm', 1, 0, 5, 4, 7960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 50cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 50cm', 1, 0, 5, 4, 8960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 55cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 55cm', 1, 0, 5, 4, 9960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 60cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 60cm', 1, 0, 5, 4, 10960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 65cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 65cm', 1, 0, 5, 4, 11960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-BLON_S-SP', 'Extension Smoothing Super Premium 70cm Blonde', 'Hair Extension Smoothing Super Premium Blonde 70cm', 1, 0, 5, 4, 13000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 40cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 40cm', 1, 0, 5, 4, 6960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 45cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 45cm', 1, 0, 5, 4, 7960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 50cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 50cm', 1, 0, 5, 4, 8960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 55cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 55cm', 1, 0, 5, 4, 9960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 60cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 60cm', 1, 0, 5, 4, 10960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 65cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 65cm', 1, 0, 5, 4, 11960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-GRY_S-SP', 'Extension Smoothing Super Premium 70cm Abu-Abu', 'Hair Extension Smoothing Super Premium Abu-Abu 70cm', 1, 0, 5, 4, 13000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 40cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 40cm', 1, 0, 5, 4, 6960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 45cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 45cm', 1, 0, 5, 4, 7960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 50cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 50cm', 1, 0, 5, 4, 8960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 55cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 55cm', 1, 0, 5, 4, 9960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 60cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 60cm', 1, 0, 5, 4, 10960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 65cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 65cm', 1, 0, 5, 4, 11960);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-EXT-PLG_S-SP', 'Extension Smoothing Super Premium 70cm Pelangi', 'Hair Extension Smoothing Super Premium Pelangi 70cm', 1, 0, 5, 4, 13000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 40cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 40cm', 2, 0, 5, 2, 590000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 45cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 45cm', 2, 0, 5, 2, 620000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 50cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 50cm', 2, 0, 5, 2, 680000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 55cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 55cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 60cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 60cm', 2, 0, 5, 2, 830000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 65cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 65cm', 2, 0, 5, 2, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_N-STD', 'Hair Clip 1L Natural Standard 70cm Hitam', 'Hair Clip 1L Layer Natural Standard Hitam 70cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 40cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 45cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 45cm', 2, 0, 5, 2, 720000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 50cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 50cm', 2, 0, 5, 2, 800000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 55cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 55cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 60cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 60cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 65cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 65cm', 2, 0, 5, 2, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_N-SUP', 'Hair Clip 1L Natural Super 70cm Hitam', 'Hair Clip 1L Layer Natural Super Hitam 70cm', 2, 0, 5, 2, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 40cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 45cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 45cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 50cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 50cm', 2, 0, 5, 2, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 55cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 55cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 60cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 60cm', 2, 0, 5, 2, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 65cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_N-P', 'Hair Clip 1L Natural Premium 70cm Hitam', 'Hair Clip 1L Layer Natural Premium Hitam 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 40cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 40cm', 2, 0, 5, 2, 920000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 45cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 50cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 50cm', 2, 0, 5, 2, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 55cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 55cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 60cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 60cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 65cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 65cm', 2, 0, 5, 2, 1700000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_N-SP', 'Hair Clip 1L Natural Super Premium 70cm Hitam', 'Hair Clip 1L Layer Natural Super Premium Hitam 70cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 40cm', 2, 0, 5, 2, 590000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 45cm', 2, 0, 5, 2, 620000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 50cm', 2, 0, 5, 2, 680000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 55cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 60cm', 2, 0, 5, 2, 830000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 65cm', 2, 0, 5, 2, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Hitam', 'Hair Clip 1L Layer Smoothing Standard Hitam 70cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 45cm', 2, 0, 5, 2, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 50cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 55cm', 2, 0, 5, 2, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 60cm', 2, 0, 5, 2, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 65cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#4_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Brown #4', 'Hair Clip 1L Layer Smoothing Standard Brown #4 70cm', 2, 0, 5, 2, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 45cm', 2, 0, 5, 2, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 50cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 55cm', 2, 0, 5, 2, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 60cm', 2, 0, 5, 2, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 65cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#6_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Brown #6', 'Hair Clip 1L Layer Smoothing Standard Brown #6 70cm', 2, 0, 5, 2, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 45cm', 2, 0, 5, 2, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 50cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 55cm', 2, 0, 5, 2, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 60cm', 2, 0, 5, 2, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 65cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#8_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Brown #8', 'Hair Clip 1L Layer Smoothing Standard Brown #8 70cm', 2, 0, 5, 2, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 45cm', 2, 0, 5, 2, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 50cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 55cm', 2, 0, 5, 2, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 60cm', 2, 0, 5, 2, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 65cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#10_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Brown #10', 'Hair Clip 1L Layer Smoothing Standard Brown #10 70cm', 2, 0, 5, 2, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 40cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 45cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 45cm', 2, 0, 5, 2, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 50cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 50cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 55cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 55cm', 2, 0, 5, 2, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 60cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 60cm', 2, 0, 5, 2, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 65cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 65cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-GRY_S-STD', 'Hair Clip 1L Smoothing Standard 70cm Gray', 'Hair Clip 1L Layer Smoothing Standard Gray 70cm', 2, 0, 5, 2, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 40cm', 2, 0, 5, 2, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 45cm', 2, 0, 5, 2, 720000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 50cm', 2, 0, 5, 2, 800000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 55cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 60cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 65cm', 2, 0, 5, 2, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Hitam', 'Hair Clip 1L Layer Smoothing Super Hitam 70cm', 2, 0, 5, 2, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 45cm', 2, 0, 5, 2, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 50cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 55cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 60cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#4_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Brown #4 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 45cm', 2, 0, 5, 2, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 50cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 55cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 60cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#6_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Brown #6 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 45cm', 2, 0, 5, 2, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 50cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 55cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 60cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#8_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Brown #8 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 45cm', 2, 0, 5, 2, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 50cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 55cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 60cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#10_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Brown #10 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 40cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 45cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 45cm', 2, 0, 5, 2, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 50cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 50cm', 2, 0, 5, 2, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 55cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 55cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 60cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 60cm', 2, 0, 5, 2, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 65cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-GRY_S-SUP', 'Hair Clip 1L Smoothing Super 70cm Gray', 'Hair Clip 1L Layer Smoothing Super Gray 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 40cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 40cm', 2, 0, 5, 2, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 45cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 45cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 50cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 50cm', 2, 0, 5, 2, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 55cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 55cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 60cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 60cm', 2, 0, 5, 2, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 65cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 65cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_S-P', 'Hair Clip 1L Smoothing Premium 70cm Hitam', 'Hair Clip 1L Layer Smoothing Premium Hitam 70cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 40cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 40cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 45cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 50cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 50cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 55cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 55cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 60cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 60cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 65cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 65cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#4_S-P', 'Hair Clip 1L Smoothing Premium 70cm Brown #4', 'Hair Clip 1L Layer Smoothing Premium Brown #4 70cm', 2, 0, 5, 2, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 40cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 40cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 45cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 50cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 50cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 55cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 55cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 60cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 60cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 65cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 65cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#6_S-P', 'Hair Clip 1L Smoothing Premium 70cm Brown #6', 'Hair Clip 1L Layer Smoothing Premium Brown #6 70cm', 2, 0, 5, 2, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 40cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 40cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 45cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 50cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 50cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 55cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 55cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 60cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 60cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 65cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 65cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#8_S-P', 'Hair Clip 1L Smoothing Premium 70cm Brown #8', 'Hair Clip 1L Layer Smoothing Premium Brown #8 70cm', 2, 0, 5, 2, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 40cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 40cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 45cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 50cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 50cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 55cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 55cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 60cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 60cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 65cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 65cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#10_S-P', 'Hair Clip 1L Smoothing Premium 70cm Brown #10', 'Hair Clip 1L Layer Smoothing Premium Brown #10 70cm', 2, 0, 5, 2, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 40cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 40cm', 2, 0, 5, 2, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 45cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 50cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 50cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 55cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 55cm', 2, 0, 5, 2, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 60cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 60cm', 2, 0, 5, 2, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 65cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 65cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-GRY_S-P', 'Hair Clip 1L Smoothing Premium 70cm Gray', 'Hair Clip 1L Layer Smoothing Premium Gray 70cm', 2, 0, 5, 2, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 40cm', 2, 0, 5, 2, 920000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 45cm', 2, 0, 5, 2, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 50cm', 2, 0, 5, 2, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 55cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 60cm', 2, 0, 5, 2, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 65cm', 2, 0, 5, 2, 1700000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-H_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Hitam', 'Hair Clip 1L Layer Smoothing Super Premium Hitam 70cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 40cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 45cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 50cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 55cm', 2, 0, 5, 2, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 60cm', 2, 0, 5, 2, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 65cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#4_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Brown #4', 'Hair Clip 1L Layer Smoothing Super Premium Brown #4 70cm', 2, 0, 5, 2, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 40cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 45cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 50cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 55cm', 2, 0, 5, 2, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 60cm', 2, 0, 5, 2, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 65cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#6_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Brown #6', 'Hair Clip 1L Layer Smoothing Super Premium Brown #6 70cm', 2, 0, 5, 2, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 40cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 45cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 50cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 55cm', 2, 0, 5, 2, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 60cm', 2, 0, 5, 2, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 65cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#8_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Brown #8', 'Hair Clip 1L Layer Smoothing Super Premium Brown #8 70cm', 2, 0, 5, 2, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 40cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 45cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 50cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 55cm', 2, 0, 5, 2, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 60cm', 2, 0, 5, 2, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 65cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-#10_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Brown #10', 'Hair Clip 1L Layer Smoothing Super Premium Brown #10 70cm', 2, 0, 5, 2, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 40cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 40cm', 2, 0, 5, 2, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 45cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 45cm', 2, 0, 5, 2, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 50cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 50cm', 2, 0, 5, 2, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 55cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 55cm', 2, 0, 5, 2, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 60cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 60cm', 2, 0, 5, 2, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 65cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 65cm', 2, 0, 5, 2, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-1L-GRY_S-SP', 'Hair Clip 1L Smoothing Super Premium 70cm Gray', 'Hair Clip 1L Layer Smoothing Super Premium Gray 70cm', 2, 0, 5, 2, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 40cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 40cm', 2, 0, 5, 3, 590000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 45cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 45cm', 2, 0, 5, 3, 620000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 50cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 50cm', 2, 0, 5, 3, 680000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 55cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 55cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 60cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 60cm', 2, 0, 5, 3, 830000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 65cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 65cm', 2, 0, 5, 3, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_N-STD', 'Hair Clip 3L Natural Standard 70cm Hitam', 'Hair Clip 3L Layer Natural Standard Hitam 70cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 40cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 45cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 45cm', 2, 0, 5, 3, 720000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 50cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 50cm', 2, 0, 5, 3, 800000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 55cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 55cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 60cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 60cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 65cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 65cm', 2, 0, 5, 3, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_N-SUP', 'Hair Clip 3L Natural Super 70cm Hitam', 'Hair Clip 3L Layer Natural Super Hitam 70cm', 2, 0, 5, 3, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 40cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 45cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 45cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 50cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 50cm', 2, 0, 5, 3, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 55cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 55cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 60cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 60cm', 2, 0, 5, 3, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 65cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_N-P', 'Hair Clip 3L Natural Premium 70cm Hitam', 'Hair Clip 3L Layer Natural Premium Hitam 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 40cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 40cm', 2, 0, 5, 3, 920000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 45cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 50cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 50cm', 2, 0, 5, 3, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 55cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 55cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 60cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 60cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 65cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 65cm', 2, 0, 5, 3, 1700000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_N-SP', 'Hair Clip 3L Natural Super Premium 70cm Hitam', 'Hair Clip 3L Layer Natural Super Premium Hitam 70cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 40cm', 2, 0, 5, 3, 590000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 45cm', 2, 0, 5, 3, 620000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 50cm', 2, 0, 5, 3, 680000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 55cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 60cm', 2, 0, 5, 3, 830000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 65cm', 2, 0, 5, 3, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Hitam', 'Hair Clip 3L Layer Smoothing Standard Hitam 70cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 45cm', 2, 0, 5, 3, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 50cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 55cm', 2, 0, 5, 3, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 60cm', 2, 0, 5, 3, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 65cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#4_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Brown #4', 'Hair Clip 3L Layer Smoothing Standard Brown #4 70cm', 2, 0, 5, 3, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 45cm', 2, 0, 5, 3, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 50cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 55cm', 2, 0, 5, 3, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 60cm', 2, 0, 5, 3, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 65cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#6_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Brown #6', 'Hair Clip 3L Layer Smoothing Standard Brown #6 70cm', 2, 0, 5, 3, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 45cm', 2, 0, 5, 3, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 50cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 55cm', 2, 0, 5, 3, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 60cm', 2, 0, 5, 3, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 65cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#8_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Brown #8', 'Hair Clip 3L Layer Smoothing Standard Brown #8 70cm', 2, 0, 5, 3, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 45cm', 2, 0, 5, 3, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 50cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 55cm', 2, 0, 5, 3, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 60cm', 2, 0, 5, 3, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 65cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#10_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Brown #10', 'Hair Clip 3L Layer Smoothing Standard Brown #10 70cm', 2, 0, 5, 3, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 40cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 45cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 45cm', 2, 0, 5, 3, 760000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 50cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 50cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 55cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 55cm', 2, 0, 5, 3, 940000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 60cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 60cm', 2, 0, 5, 3, 1020000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 65cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 65cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-GRY_S-STD', 'Hair Clip 3L Smoothing Standard 70cm Gray', 'Hair Clip 3L Layer Smoothing Standard Gray 70cm', 2, 0, 5, 3, 1300000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 40cm', 2, 0, 5, 3, 670000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 45cm', 2, 0, 5, 3, 720000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 50cm', 2, 0, 5, 3, 800000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 55cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 60cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 65cm', 2, 0, 5, 3, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Hitam', 'Hair Clip 3L Layer Smoothing Super Hitam 70cm', 2, 0, 5, 3, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 45cm', 2, 0, 5, 3, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 50cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 55cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 60cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#4_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Brown #4 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 45cm', 2, 0, 5, 3, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 50cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 55cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 60cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#6_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Brown #6 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 45cm', 2, 0, 5, 3, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 50cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 55cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 60cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#8_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Brown #8 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 45cm', 2, 0, 5, 3, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 50cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 55cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 60cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#10_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Brown #10 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 40cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 45cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 45cm', 2, 0, 5, 3, 880000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 50cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 50cm', 2, 0, 5, 3, 930000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 55cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 55cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 60cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 60cm', 2, 0, 5, 3, 1150000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 65cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-GRY_S-SUP', 'Hair Clip 3L Smoothing Super 70cm Gray', 'Hair Clip 3L Layer Smoothing Super Gray 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 40cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 40cm', 2, 0, 5, 3, 750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 45cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 45cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 50cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 50cm', 2, 0, 5, 3, 950000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 55cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 55cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 60cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 60cm', 2, 0, 5, 3, 1100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 65cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 65cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_S-P', 'Hair Clip 3L Smoothing Premium 70cm Hitam', 'Hair Clip 3L Layer Smoothing Premium Hitam 70cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 40cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 40cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 45cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 50cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 50cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 55cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 55cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 60cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 60cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 65cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 65cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#4_S-P', 'Hair Clip 3L Smoothing Premium 70cm Brown #4', 'Hair Clip 3L Layer Smoothing Premium Brown #4 70cm', 2, 0, 5, 3, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 40cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 40cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 45cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 50cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 50cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 55cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 55cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 60cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 60cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 65cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 65cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#6_S-P', 'Hair Clip 3L Smoothing Premium 70cm Brown #6', 'Hair Clip 3L Layer Smoothing Premium Brown #6 70cm', 2, 0, 5, 3, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 40cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 40cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 45cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 50cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 50cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 55cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 55cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 60cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 60cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 65cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 65cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#8_S-P', 'Hair Clip 3L Smoothing Premium 70cm Brown #8', 'Hair Clip 3L Layer Smoothing Premium Brown #8 70cm', 2, 0, 5, 3, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 40cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 40cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 45cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 50cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 50cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 55cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 55cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 60cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 60cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 65cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 65cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#10_S-P', 'Hair Clip 3L Smoothing Premium 70cm Brown #10', 'Hair Clip 3L Layer Smoothing Premium Brown #10 70cm', 2, 0, 5, 3, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 40cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 40cm', 2, 0, 5, 3, 850000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 45cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 50cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 50cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 55cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 55cm', 2, 0, 5, 3, 1350000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 60cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 60cm', 2, 0, 5, 3, 1450000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 65cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 65cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-GRY_S-P', 'Hair Clip 3L Smoothing Premium 70cm Gray', 'Hair Clip 3L Layer Smoothing Premium Gray 70cm', 2, 0, 5, 3, 1650000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 40cm', 2, 0, 5, 3, 920000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 45cm', 2, 0, 5, 3, 1000000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 50cm', 2, 0, 5, 3, 1250000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 55cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 60cm', 2, 0, 5, 3, 1550000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 65cm', 2, 0, 5, 3, 1700000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-H_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Hitam', 'Hair Clip 3L Layer Smoothing Super Premium Hitam 70cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 40cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 45cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 50cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 55cm', 2, 0, 5, 3, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 60cm', 2, 0, 5, 3, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 65cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#4_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Brown #4', 'Hair Clip 3L Layer Smoothing Super Premium Brown #4 70cm', 2, 0, 5, 3, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 40cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 45cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 50cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 55cm', 2, 0, 5, 3, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 60cm', 2, 0, 5, 3, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 65cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#6_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Brown #6', 'Hair Clip 3L Layer Smoothing Super Premium Brown #6 70cm', 2, 0, 5, 3, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 40cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 45cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 50cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 55cm', 2, 0, 5, 3, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 60cm', 2, 0, 5, 3, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 65cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#8_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Brown #8', 'Hair Clip 3L Layer Smoothing Super Premium Brown #8 70cm', 2, 0, 5, 3, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 40cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 45cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 50cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 55cm', 2, 0, 5, 3, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 60cm', 2, 0, 5, 3, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 65cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-#10_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Brown #10', 'Hair Clip 3L Layer Smoothing Super Premium Brown #10 70cm', 2, 0, 5, 3, 2100000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0040-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 40cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 40cm', 2, 0, 5, 3, 1050000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0045-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 45cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 45cm', 2, 0, 5, 3, 1200000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0050-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 50cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 50cm', 2, 0, 5, 3, 1400000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0055-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 55cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 55cm', 2, 0, 5, 3, 1600000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0060-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 60cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 60cm', 2, 0, 5, 3, 1750000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0065-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 65cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 65cm', 2, 0, 5, 3, 1900000);
INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
VALUES ('0070-HCLIP-3L-GRY_S-SP', 'Hair Clip 3L Smoothing Super Premium 70cm Gray', 'Hair Clip 3L Layer Smoothing Super Premium Gray 70cm', 2, 0, 5, 3, 2100000);

COMMIT;
