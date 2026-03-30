import { Router } from 'express';
import pool from '../database.js';

const router = Router();

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

// Build system context from real inventory data
async function getInventoryContext() {
  try {
    const [statsRes, lowStockRes, recentMovesRes, topProductsRes] = await Promise.all([
      pool.query(`SELECT
        (SELECT COUNT(*) FROM products) AS total_products,
        (SELECT COUNT(*) FROM products WHERE stock <= min_stock) AS low_stock,
        (SELECT COALESCE(SUM(quantity), 0) FROM movements WHERE type='inbound' AND created_at >= CURRENT_DATE) AS inbound_today,
        (SELECT COALESCE(SUM(quantity), 0) FROM movements WHERE type='outbound' AND created_at >= CURRENT_DATE) AS outbound_today,
        (SELECT COUNT(*) FROM sales WHERE status='completed') AS total_sales,
        (SELECT COALESCE(SUM(total_amount), 0) FROM sales WHERE status='completed') AS total_revenue
      `),
      pool.query(`SELECT name, stock, min_stock, price FROM products WHERE stock <= min_stock ORDER BY stock ASC LIMIT 10`),
      pool.query(`SELECT p.name AS product_name, m.type, m.quantity, m.created_at FROM movements m JOIN products p ON p.id = m.product_id ORDER BY m.created_at DESC LIMIT 10`),
      pool.query(`SELECT p.name, COALESCE(SUM(si.quantity), 0) AS sold FROM sale_items si JOIN products p ON p.id = si.product_id GROUP BY p.name ORDER BY sold DESC LIMIT 5`),
    ]);

    const stats = statsRes.rows[0];
    const lowStock = lowStockRes.rows;
    const recentMoves = recentMovesRes.rows;
    const topProducts = topProductsRes.rows;

    return `
KONTEKS DATA INVENTORI REAL-TIME:
- Total produk: ${stats.total_products}
- Produk stok rendah: ${stats.low_stock}
- Stok masuk hari ini: ${stats.inbound_today} unit
- Stok keluar hari ini: ${stats.outbound_today} unit
- Total penjualan selesai: ${stats.total_sales}
- Total revenue: Rp ${Number(stats.total_revenue).toLocaleString('id-ID')}

PRODUK STOK RENDAH:
${lowStock.length > 0 ? lowStock.map(p => `- ${p.name}: stok ${p.stock} (min: ${p.min_stock}), harga Rp ${Number(p.price).toLocaleString('id-ID')}`).join('\n') : '- Tidak ada produk stok rendah'}

PRODUK TERLARIS:
${topProducts.map(p => `- ${p.name}: ${p.sold} terjual`).join('\n') || '- Belum ada data penjualan'}

PERGERAKAN STOK TERBARU:
${recentMoves.map(m => `- ${m.product_name}: ${m.type} ${m.quantity} unit (${new Date(m.created_at).toLocaleDateString('id-ID')})`).join('\n') || '- Belum ada pergerakan'}
`.trim();
  } catch (err) {
    console.error('Failed to build inventory context:', err);
    return 'Data inventori tidak tersedia saat ini.';
  }
}

router.post('/', async (req, res) => {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Claude API key belum dikonfigurasi' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Messages wajib diisi' });
  }

  try {
    const inventoryContext = await getInventoryContext();

    const systemPrompt = `Kamu adalah AI Assistant untuk EHA Inventory — sistem manajemen gudang untuk bisnis hair extension & hair clip. Kamu membantu pemilik bisnis menganalisis data inventori, memberikan insight bisnis, dan menjawab pertanyaan tentang stok, penjualan, dan strategi.

${inventoryContext}

INSTRUKSI:
- Jawab dalam Bahasa Indonesia yang profesional dan mudah dipahami
- Berikan analisis berdasarkan data real-time di atas
- Jika ditanya tentang rekomendasi, berikan saran yang actionable
- Gunakan angka dan data spesifik dari konteks di atas
- Jaga jawaban tetap ringkas dan to-the-point
- Format jawaban dengan markdown jika perlu (bold, list, dll)`;

    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: messages.slice(-10), // Keep last 10 messages for context
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error('Claude API error:', response.status, errBody);
      return res.status(502).json({ error: 'Gagal menghubungi Claude AI' });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'Maaf, tidak ada respons dari AI.';

    res.json({ reply });
  } catch (err) {
    console.error('AI Chat error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan internal' });
  }
});

export default router;
