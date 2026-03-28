const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'postgres',
  database: process.env.POSTGRES_DB || 'navexa_wms',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'r12l8hAYPebil8cXE1K8',
});

// Mapping tables
const KATEGORI = { 'EXT': 'EXT', 'HCLIP-1L': 'HC1', 'HCLIP-3L': 'HC3' };
const WARNA = {
  '#1': 'BR01', '#2': 'BR02', '#4': 'BR04', '#6': 'BR06',
  '#8': 'BR08', '#10': 'BR10', '#12': 'BR12',
  'H': 'HT', 'GRY': 'GRY', 'BLON': 'BLN', 'PLG': 'PLG',
};
const TIPE = { 'S': 'SM', 'K': 'KR', 'N': 'NT', 'C': 'CL', 'W': 'WV' };
const GRADE = { 'P': 'PR', 'SP': 'SP', 'STD': 'ST', 'SUP': 'SU' };

function parseSku(sku) {
  // Pattern: UKURAN-KATEGORI-WARNA_TIPE-GRADE
  // Extension: 0040-EXT-#10_S-P
  // Hair Clip: 0060-HCLIP-1L-#10_S-STD

  let rest = sku;

  // 1. Extract ukuran (leading digits)
  const ukuranMatch = rest.match(/^(\d+)-/);
  if (!ukuranMatch) return null;
  const ukuranRaw = ukuranMatch[1];
  const ukuran = String(parseInt(ukuranRaw, 10)); // strip leading zeros
  rest = rest.slice(ukuranMatch[0].length);

  // 2. Extract kategori
  let kategori = null;
  // Try HCLIP-1L / HCLIP-3L first (longer match)
  for (const key of ['HCLIP-1L', 'HCLIP-3L', 'EXT']) {
    if (rest.startsWith(key + '-')) {
      kategori = key;
      rest = rest.slice(key.length + 1);
      break;
    }
  }
  if (!kategori) return null;

  // 3. Rest is WARNA_TIPE-GRADE (e.g. #10_S-P, H_N-SUP, GRY_S-SP)
  const wtgMatch = rest.match(/^(.+)_([A-Z])-([A-Z]+)$/);
  if (!wtgMatch) return null;

  const warnaRaw = wtgMatch[1];
  const tipeRaw = wtgMatch[2];
  const gradeRaw = wtgMatch[3];

  const katNew = KATEGORI[kategori];
  const warnaNew = WARNA[warnaRaw];
  const tipeNew = TIPE[tipeRaw];
  const gradeNew = GRADE[gradeRaw];

  if (!katNew || !warnaNew || !tipeNew || !gradeNew) {
    return { error: `Unknown mapping: kat=${kategori}→${katNew}, warna=${warnaRaw}→${warnaNew}, tipe=${tipeRaw}→${tipeNew}, grade=${gradeRaw}→${gradeNew}` };
  }

  return { sku: `${katNew}-${ukuran}-${warnaNew}-${tipeNew}-${gradeNew}` };
}

async function main() {
  const dryRun = process.argv.includes('--uji-coba');
  const client = await pool.connect();

  try {
    const { rows: products } = await client.query('SELECT id, sku FROM products ORDER BY id');
    console.log(`Total produk: ${products.length}`);
    console.log(`Mode: ${dryRun ? 'UJI COBA' : 'SUNGGUHAN'}\n`);

    const results = [];
    const errors = [];

    for (const p of products) {
      const parsed = parseSku(p.sku);
      if (!parsed || parsed.error) {
        errors.push({ id: p.id, sku: p.sku, error: parsed?.error || 'Parse failed' });
      } else {
        results.push({ id: p.id, old: p.sku, new: parsed.sku });
      }
    }

    // Check for duplicate new SKUs
    const newSkus = results.map(r => r.new);
    const dupes = newSkus.filter((s, i) => newSkus.indexOf(s) !== i);
    if (dupes.length > 0) {
      console.log('DUPLIKAT SKU BARU DITEMUKAN:');
      [...new Set(dupes)].forEach(d => {
        const items = results.filter(r => r.new === d);
        items.forEach(i => console.log(`  ${i.old} → ${d}`));
      });
      console.log('\nMigrasi DIBATALKAN karena ada duplikat.');
      process.exit(1);
    }

    // Show sample
    console.log('Contoh konversi (20 pertama):');
    console.log('-'.repeat(60));
    results.slice(0, 20).forEach(r => {
      console.log(`  ${r.old.padEnd(28)} → ${r.new}`);
    });
    console.log('-'.repeat(60));

    if (errors.length > 0) {
      console.log(`\nERROR (${errors.length}):`);
      errors.forEach(e => console.log(`  [${e.id}] ${e.sku}: ${e.error}`));
    }

    console.log(`\nBerhasil parse: ${results.length}/${products.length}`);
    console.log(`Gagal: ${errors.length}/${products.length}`);

    if (errors.length > 0) {
      console.log('\nMigrasi DIBATALKAN karena ada error.');
      process.exit(1);
    }

    if (dryRun) {
      console.log('\nMode uji coba — tidak ada perubahan di database.');
    } else {
      await client.query('BEGIN');

      // Add sku_lama column if not exists
      await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS sku_lama VARCHAR(100)`);

      // Backup and update
      for (const r of results) {
        await client.query('UPDATE products SET sku_lama = sku, sku = $1 WHERE id = $2', [r.new, r.id]);
      }

      await client.query('COMMIT');
      console.log(`\n${results.length} produk berhasil dimigrasi.`);

      // Verify
      const { rows: check } = await client.query('SELECT COUNT(*) as total, COUNT(sku_lama) as migrated FROM products');
      console.log(`Verifikasi: ${check[0].migrated}/${check[0].total} punya sku_lama (backup).`);
    }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('FATAL:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
