#!/usr/bin/env python3
"""
Generate SQL for real hair products
Total: 560 SKUs (168 EXT + 392 HCLIP)
"""

# ── Per-helai price tables for Hair Extension ──

PRICES_EXT = {
    ("hitam", "N", "P"):  {40: 4250, 45: 4750, 50: 5250, 55: 5750, 60: 6250, 65: 7250, 70: 8350},
    ("hitam", "N", "SP"): {40: 5560, 45: 5860, 50: 6260, 55: 6660, 60: 7060, 65: 8060, 70: 9060},
    ("hitam", "S", "P"):  {40: 4750, 45: 5250, 50: 5750, 55: 6250, 60: 6750, 65: 7850, 70: 8850},
    ("hitam", "S", "SP"): {40: 6060, 45: 6560, 50: 7060, 55: 7560, 60: 8560, 65: 9160, 70: 10160},
    ("coklat", "S", "P"):  {40: 4950, 45: 5450, 50: 5950, 55: 6450, 60: 6950, 65: 7850, 70: 8750},
    ("coklat", "S", "SP"): {40: 6260, 45: 7260, 50: 8260, 55: 9260, 60: 10260, 65: 11160, 70: 12000},
    ("special", "S", "P"):  {40: 5650, 45: 6350, 50: 7150, 55: 7950, 60: 8750, 65: 9150, 70: 9550},
    ("special", "S", "SP"): {40: 6960, 45: 7960, 50: 8960, 55: 9960, 60: 10960, 65: 11960, 70: 13000},
}

EXT_COLOR_GROUP = {
    "H": "hitam",
    "#1": "coklat", "#2": "coklat", "#4": "coklat", "#6": "coklat",
    "#8": "coklat", "#10": "coklat", "#12": "coklat",
    "BLON": "special", "GRY": "special", "PLG": "special",
}

# ── Hair Clip price tables (per pcs, 1L = 3L) ──

PRICES_HCLIP = {
    # Hitam (Natural & Smoothing share same price)
    ("hitam", "STD"): {40: 590000, 45: 620000, 50: 680000, 55: 750000, 60: 830000, 65: 950000, 70: 1150000},
    ("hitam", "SUP"): {40: 670000, 45: 720000, 50: 800000, 55: 850000, 60: 930000, 65: 1100000, 70: 1250000},
    ("hitam", "P"):   {40: 750000, 45: 850000, 50: 950000, 55: 1000000, 60: 1100000, 65: 1350000, 70: 1450000},
    ("hitam", "SP"):  {40: 920000, 45: 1000000, 50: 1250000, 55: 1400000, 60: 1550000, 65: 1700000, 70: 1900000},
    # Colors (#4, #6, #8, #10, GRY) - all same price
    ("warna", "STD"): {40: 670000, 45: 760000, 50: 850000, 55: 940000, 60: 1020000, 65: 1200000, 70: 1300000},
    ("warna", "SUP"): {40: 750000, 45: 880000, 50: 930000, 55: 1050000, 60: 1150000, 65: 1350000, 70: 1450000},
    ("warna", "P"):   {40: 850000, 45: 1000000, 50: 1200000, 55: 1350000, 60: 1450000, 65: 1550000, 70: 1650000},
    ("warna", "SP"):  {40: 1050000, 45: 1200000, 50: 1400000, 55: 1600000, 60: 1750000, 65: 1900000, 70: 2100000},
}

HCLIP_COLOR_GROUP = {
    "H": "hitam",
    "#4": "warna", "#6": "warna", "#8": "warna", "#10": "warna", "GRY": "warna",
}

SIZES = [40, 45, 50, 55, 60, 65, 70]


def get_ext_price(color_code, texture, quality, size):
    group = EXT_COLOR_GROUP[color_code]
    return PRICES_EXT[(group, texture, quality)][size]


def get_hclip_price(color_code, quality, size):
    group = HCLIP_COLOR_GROUP[color_code]
    return PRICES_HCLIP[(group, quality)][size]


def generate_ext_products():
    """Generate EXT (Hair Extension) products - 168 SKUs"""
    products = []
    texture_names = {"N": "Natural", "S": "Smoothing"}

    ext_groups = [
        {"texture": "N", "quality": "P", "quality_name": "Premium", "colors": [("H", "Hitam")]},
        {"texture": "N", "quality": "SP", "quality_name": "Super Premium", "colors": [("H", "Hitam")]},
        {"texture": "S", "quality": "P", "quality_name": "Premium", "colors": [
            ("H", "Hitam"), ("#1", "Brown #1"), ("#2", "Brown #2"),
            ("#4", "Brown #4"), ("#6", "Brown #6"), ("#8", "Brown #8"),
            ("#10", "Brown #10"), ("#12", "Brown #12"),
            ("BLON", "Blonde"), ("GRY", "Abu-Abu"), ("PLG", "Pelangi")
        ]},
        {"texture": "S", "quality": "SP", "quality_name": "Super Premium", "colors": [
            ("H", "Hitam"), ("#1", "Brown #1"), ("#2", "Brown #2"),
            ("#4", "Brown #4"), ("#6", "Brown #6"), ("#8", "Brown #8"),
            ("#10", "Brown #10"), ("#12", "Brown #12"),
            ("BLON", "Blonde"), ("GRY", "Abu-Abu"), ("PLG", "Pelangi")
        ]},
    ]

    for group in ext_groups:
        texture = group["texture"]
        quality = group["quality"]
        quality_name = group["quality_name"]
        for color_code, color_name in group["colors"]:
            for size in SIZES:
                sku = f"{size:04d}-EXT-{color_code}_{texture}-{quality}"
                name = f"Extension {texture_names[texture]} {quality_name} {size}cm {color_name}"
                desc = f"Hair Extension {texture_names[texture]} {quality_name} {color_name} {size}cm"
                price = get_ext_price(color_code, texture, quality, size)
                zone = 4 if quality == "SP" else 1
                products.append({"sku": sku, "name": name, "description": desc,
                                 "category_id": 1, "zone_id": zone, "price": price})

    return products


def generate_hclip_products():
    """Generate HCLIP (Hair Clip) products - 392 SKUs"""
    products = []
    texture_names = {"N": "Natural", "S": "Smoothing"}

    qualities = [
        ("STD", "Standard"),
        ("SUP", "Super"),
        ("P", "Premium"),
        ("SP", "Super Premium"),
    ]

    colors_hitam = [("H", "Hitam")]
    colors_warna = [
        ("#4", "Brown #4"), ("#6", "Brown #6"), ("#8", "Brown #8"),
        ("#10", "Brown #10"), ("GRY", "Gray"),
    ]

    layers = ["1L", "3L"]

    for layer in layers:
        # Natural texture - Hitam only
        for quality_code, quality_name in qualities:
            for color_code, color_name in colors_hitam:
                for size in SIZES:
                    sku = f"{size:04d}-HCLIP-{layer}-{color_code}_N-{quality_code}"
                    name = f"Hair Clip {layer} Natural {quality_name} {size}cm {color_name}"
                    desc = f"Hair Clip {layer} Layer Natural {quality_name} {color_name} {size}cm"
                    price = get_hclip_price(color_code, quality_code, size)
                    zone = 3 if layer == "3L" else 2
                    products.append({"sku": sku, "name": name, "description": desc,
                                     "category_id": 2, "zone_id": zone, "price": price})

        # Smoothing texture - Hitam + all colors
        all_smoothing_colors = colors_hitam + colors_warna
        for quality_code, quality_name in qualities:
            for color_code, color_name in all_smoothing_colors:
                for size in SIZES:
                    sku = f"{size:04d}-HCLIP-{layer}-{color_code}_S-{quality_code}"
                    name = f"Hair Clip {layer} Smoothing {quality_name} {size}cm {color_name}"
                    desc = f"Hair Clip {layer} Layer Smoothing {quality_name} {color_name} {size}cm"
                    price = get_hclip_price(color_code, quality_code, size)
                    zone = 3 if layer == "3L" else 2
                    products.append({"sku": sku, "name": name, "description": desc,
                                     "category_id": 2, "zone_id": zone, "price": price})

    return products


def generate_sql():
    """Generate complete SQL file"""
    ext_products = generate_ext_products()
    hclip_products = generate_hclip_products()
    all_products = ext_products + hclip_products

    print(f"Total EXT products: {len(ext_products)}")
    print(f"Total HCLIP products: {len(hclip_products)}")
    print(f"Total products: {len(all_products)}")

    # Verify no duplicate SKUs
    skus = [p["sku"] for p in all_products]
    dupes = set([s for s in skus if skus.count(s) > 1])
    if dupes:
        print(f"❌ DUPLICATE SKUs found: {dupes}")
        return None

    sql = f"""-- Navexa WMS - Real Hair Products Data
-- Auto-generated from real product catalog
-- Total: {len(all_products)} SKUs ({len(ext_products)} EXT + {len(hclip_products)} HCLIP)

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
"""

    for product in all_products:
        name_escaped = product['name'].replace("'", "''")
        desc_escaped = product['description'].replace("'", "''")
        sql += f"INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)\n"
        sql += f"VALUES ('{product['sku']}', '{name_escaped}', '{desc_escaped}', {product['category_id']}, 0, 5, {product['zone_id']}, {product['price']});\n"

    sql += "\nCOMMIT;\n"

    return sql


if __name__ == "__main__":
    sql = generate_sql()
    if sql:
        with open('/Users/david/Downloads/inventoryeha/backend/real-products-complete.sql', 'w') as f:
            f.write(sql)
        print("\n✅ SQL file generated: real-products-complete.sql")
        print("📊 Ready to load into database!")
