import TelegramBot from 'node-telegram-bot-api';
import pool from './database.js';
import crypto from 'node:crypto';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
let bot = null;

// Format currency
function rp(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

// ─── Initialize Bot ──────────────────────────────────────────
export function initTelegramBot() {
  if (!BOT_TOKEN) {
    console.log('⚠️  TELEGRAM_BOT_TOKEN not set — Telegram bot disabled');
    return null;
  }

  bot = new TelegramBot(BOT_TOKEN, { polling: true });
  console.log('🤖 Telegram bot started');

  // ─── /start ──────────────────────────────────────────────
  bot.onText(/^\/start$/, async (msg) => {
    const chatId = msg.chat.id;
    await bot.sendMessage(chatId,
      `🏪 *Navexa WMS Bot*\n\nBot inventory management Eha.\n\nGunakan /link <username> untuk menghubungkan akun.\n\n📋 *Perintah:*\n/link <username> — Hubungkan akun\n/stok — Cek stok & stok rendah\n/stok <nama> — Cari produk\n/penjualan — Ringkasan penjualan hari ini\n/laporan — Laporan harian lengkap\n/lowstock — Daftar stok rendah\n/help — Bantuan`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /help ───────────────────────────────────────────────
  bot.onText(/^\/help$/, async (msg) => {
    await bot.sendMessage(msg.chat.id,
      `📋 *Perintah Bot Navexa WMS*\n\n` +
      `/link <username> — Hubungkan akun WMS\n` +
      `/unlink — Putuskan koneksi akun\n` +
      `/otp — Generate OTP untuk login\n` +
      `/stok — Ringkasan stok\n` +
      `/stok <nama/sku> — Cari produk\n` +
      `/lowstock — Daftar stok rendah\n` +
      `/penjualan — Penjualan hari ini\n` +
      `/laporan — Laporan harian lengkap\n` +
      `/notif on — Aktifkan notifikasi\n` +
      `/notif off — Matikan notifikasi`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /link <username> ────────────────────────────────────
  bot.onText(/^\/link(?:\s+(.+))?$/, async (msg, match) => {
    const chatId = msg.chat.id;
    const username = match[1]?.trim()?.toLowerCase();

    if (!username) {
      return bot.sendMessage(chatId, '⚠️ Format: /link <username>\nContoh: /link owner');
    }

    const user = await pool.query('SELECT id, username, full_name FROM users WHERE username = $1 AND is_active = TRUE', [username]);
    if (user.rows.length === 0) {
      return bot.sendMessage(chatId, '❌ Username tidak ditemukan.');
    }

    // Check if chat already linked to another user
    const existing = await pool.query('SELECT username FROM users WHERE telegram_chat_id = $1 AND username != $2', [String(chatId), username]);
    if (existing.rows.length > 0) {
      return bot.sendMessage(chatId, `⚠️ Chat ini sudah terhubung ke akun *${existing.rows[0].username}*. Gunakan /unlink dulu.`, { parse_mode: 'Markdown' });
    }

    await pool.query(
      'UPDATE users SET telegram_chat_id = $1, telegram_notif = TRUE, updated_at = NOW() WHERE username = $2',
      [String(chatId), username]
    );

    await bot.sendMessage(chatId,
      `✅ Berhasil terhubung!\n\n👤 *${user.rows[0].full_name}* (${username})\n\nNotifikasi otomatis sudah aktif. Ketik /help untuk daftar perintah.`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /unlink ─────────────────────────────────────────────
  bot.onText(/^\/unlink$/, async (msg) => {
    const chatId = msg.chat.id;
    const result = await pool.query(
      'UPDATE users SET telegram_chat_id = NULL, telegram_notif = FALSE WHERE telegram_chat_id = $1 RETURNING username',
      [String(chatId)]
    );
    if (result.rows.length === 0) {
      return bot.sendMessage(chatId, '⚠️ Chat ini belum terhubung ke akun manapun.');
    }
    await bot.sendMessage(chatId, `✅ Akun *${result.rows[0].username}* berhasil diputus.`, { parse_mode: 'Markdown' });
  });

  // ─── /otp — Generate OTP for login ──────────────────────
  bot.onText(/^\/otp$/, async (msg) => {
    const chatId = msg.chat.id;
    const user = await pool.query('SELECT id, username, full_name FROM users WHERE telegram_chat_id = $1 AND is_active = TRUE', [String(chatId)]);

    if (user.rows.length === 0) {
      return bot.sendMessage(chatId, '❌ Akun belum terhubung. Gunakan /link <username> dulu.');
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await pool.query(
      `INSERT INTO telegram_otp (user_id, otp_code, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE SET otp_code = $2, expires_at = $3, used = FALSE`,
      [user.rows[0].id, otp, expiresAt]
    );

    await bot.sendMessage(chatId,
      `🔐 *Kode OTP Login*\n\n` +
      `Kode: \`${otp}\`\n` +
      `Untuk: *${user.rows[0].full_name}*\n` +
      `Berlaku: 5 menit\n\n` +
      `Masukkan kode ini di halaman login.`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /stok [search] ─────────────────────────────────────
  bot.onText(/^\/stok(?:\s+(.+))?$/, async (msg, match) => {
    const chatId = msg.chat.id;
    const search = match[1]?.trim();

    if (search) {
      const result = await pool.query(`
        SELECT p.name, p.sku, p.quantity, p.min_stock, p.price, c.name as category
        FROM products p LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.name ILIKE $1 OR p.sku ILIKE $1
        ORDER BY p.name LIMIT 10
      `, [`%${search}%`]);

      if (result.rows.length === 0) {
        return bot.sendMessage(chatId, `🔍 Produk "${search}" tidak ditemukan.`);
      }

      let text = `🔍 *Hasil pencarian: "${search}"*\n\n`;
      for (const p of result.rows) {
        const status = p.quantity <= p.min_stock ? '🔴' : '🟢';
        text += `${status} *${p.name}*\n   SKU: ${p.sku} | Stok: ${p.quantity} | ${rp(p.price)}\n\n`;
      }
      return bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
    }

    // Summary
    const stats = await pool.query(`
      SELECT
        COUNT(*) as total,
        SUM(quantity) as total_qty,
        COUNT(CASE WHEN quantity <= min_stock THEN 1 END) as low_stock,
        COUNT(CASE WHEN quantity = 0 THEN 1 END) as out_of_stock
      FROM products
    `);
    const s = stats.rows[0];

    await bot.sendMessage(chatId,
      `📦 *Ringkasan Stok*\n\n` +
      `Total Produk: *${s.total}*\n` +
      `Total Unit: *${Number(s.total_qty).toLocaleString('id-ID')}*\n` +
      `🔴 Stok Rendah: *${s.low_stock}*\n` +
      `⚫ Habis: *${s.out_of_stock}*\n\n` +
      `Ketik /lowstock untuk detail stok rendah.\nKetik /stok <nama> untuk cari produk.`,
      { parse_mode: 'Markdown' }
    );
  });

  // ─── /lowstock ───────────────────────────────────────────
  bot.onText(/^\/lowstock$/, async (msg) => {
    const chatId = msg.chat.id;
    const result = await pool.query(`
      SELECT p.name, p.sku, p.quantity, p.min_stock
      FROM products p
      WHERE p.quantity <= p.min_stock
      ORDER BY p.quantity ASC
      LIMIT 20
    `);

    if (result.rows.length === 0) {
      return bot.sendMessage(chatId, '✅ Tidak ada produk dengan stok rendah.');
    }

    let text = `🔴 *Stok Rendah (${result.rows.length} produk)*\n\n`;
    for (const p of result.rows) {
      const icon = p.quantity === 0 ? '⚫' : '🔴';
      text += `${icon} *${p.name}*\n   SKU: ${p.sku} | Stok: ${p.quantity}/${p.min_stock}\n\n`;
    }
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
  });

  // ─── /penjualan ─────────────────────────────────────────
  bot.onText(/^\/penjualan$/, async (msg) => {
    const chatId = msg.chat.id;

    const today = await pool.query(`
      SELECT
        COUNT(*) as total_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
      FROM sales
      WHERE DATE(sale_date) = CURRENT_DATE
    `);

    const sources = await pool.query(`
      SELECT COALESCE(source, 'Other') as source, COUNT(*) as cnt,
             COALESCE(SUM(total_amount), 0) as amount
      FROM sales WHERE DATE(sale_date) = CURRENT_DATE AND status = 'completed'
      GROUP BY source ORDER BY amount DESC
    `);

    const t = today.rows[0];
    let text = `💰 *Penjualan Hari Ini*\n\n` +
      `Total Order: *${t.total_orders}*\n` +
      `Selesai: *${t.completed}* | Pending: *${t.pending}*\n` +
      `Revenue: *${rp(t.revenue)}*\n`;

    if (sources.rows.length > 0) {
      text += `\n📊 *Per Sumber:*\n`;
      for (const s of sources.rows) {
        text += `   ${s.source}: ${s.cnt} order — ${rp(s.amount)}\n`;
      }
    }

    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
  });

  // ─── /laporan — Daily report ────────────────────────────
  bot.onText(/^\/laporan$/, async (msg) => {
    const chatId = msg.chat.id;
    await sendDailyReport(chatId);
  });

  // ─── /notif on|off ──────────────────────────────────────
  bot.onText(/^\/notif(?:\s+(on|off))?$/, async (msg, match) => {
    const chatId = msg.chat.id;
    const action = match[1];

    if (!action) {
      const user = await pool.query('SELECT telegram_notif FROM users WHERE telegram_chat_id = $1', [String(chatId)]);
      if (user.rows.length === 0) return bot.sendMessage(chatId, '❌ Akun belum terhubung.');
      const status = user.rows[0].telegram_notif ? 'AKTIF ✅' : 'NONAKTIF ❌';
      return bot.sendMessage(chatId, `Notifikasi: *${status}*\n\nGunakan /notif on atau /notif off`, { parse_mode: 'Markdown' });
    }

    const enabled = action === 'on';
    const result = await pool.query(
      'UPDATE users SET telegram_notif = $1 WHERE telegram_chat_id = $2 RETURNING username',
      [enabled, String(chatId)]
    );

    if (result.rows.length === 0) {
      return bot.sendMessage(chatId, '❌ Akun belum terhubung. Gunakan /link <username> dulu.');
    }

    await bot.sendMessage(chatId, enabled ? '✅ Notifikasi diaktifkan.' : '❌ Notifikasi dimatikan.');
  });

  // Schedule daily report at 21:00
  scheduleDailyReport();

  return bot;
}

// ─── Send Daily Report ───────────────────────────────────────
async function sendDailyReport(chatId) {
  const today = new Date().toISOString().split('T')[0];

  const sales = await pool.query(`
    SELECT
      COUNT(*) as total_orders,
      COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
    FROM sales WHERE DATE(sale_date) = $1
  `, [today]);

  const movements = await pool.query(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'inbound' THEN quantity ELSE 0 END), 0) as inbound,
      COALESCE(SUM(CASE WHEN type = 'outbound' THEN quantity ELSE 0 END), 0) as outbound
    FROM stock_movements WHERE DATE(created_at) = $1
  `, [today]);

  const lowStock = await pool.query(`SELECT COUNT(*) as cnt FROM products WHERE quantity <= min_stock`);

  const topProducts = await pool.query(`
    SELECT p.name, SUM(si.quantity) as qty, SUM(si.subtotal) as revenue
    FROM sales_items si
    JOIN sales s ON s.id = si.sale_id
    JOIN products p ON p.id = si.product_id
    WHERE DATE(s.sale_date) = $1 AND s.status = 'completed'
    GROUP BY p.id, p.name ORDER BY revenue DESC LIMIT 5
  `, [today]);

  const s = sales.rows[0];
  const m = movements.rows[0];

  let text = `📊 *LAPORAN HARIAN*\n📅 ${today}\n\n`;
  text += `💰 *Penjualan*\n`;
  text += `   Order: ${s.total_orders} (${s.completed} selesai, ${s.pending} pending)\n`;
  text += `   Revenue: *${rp(s.revenue)}*\n\n`;

  text += `📦 *Pergerakan Stok*\n`;
  text += `   Masuk: ${Number(m.inbound).toLocaleString('id-ID')} unit\n`;
  text += `   Keluar: ${Number(m.outbound).toLocaleString('id-ID')} unit\n\n`;

  text += `🔴 Stok Rendah: *${lowStock.rows[0].cnt}* produk\n\n`;

  if (topProducts.rows.length > 0) {
    text += `🏆 *Produk Terlaris*\n`;
    topProducts.rows.forEach((p, i) => {
      text += `   ${i + 1}. ${p.name} — ${p.qty} pcs (${rp(p.revenue)})\n`;
    });
  }

  await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
}

// ─── Schedule daily report at 21:00 WIB ─────────────────────
function scheduleDailyReport() {
  const now = new Date();
  const target = new Date();
  target.setHours(21, 0, 0, 0); // 21:00 server time (adjust if needed)
  if (target <= now) target.setDate(target.getDate() + 1);

  const delay = target - now;
  setTimeout(async () => {
    await broadcastDailyReport();
    // Repeat every 24h
    setInterval(broadcastDailyReport, 24 * 60 * 60 * 1000);
  }, delay);

  console.log(`📅 Daily report scheduled at 21:00 (in ${Math.round(delay / 60000)} min)`);
}

async function broadcastDailyReport() {
  try {
    const users = await pool.query(
      'SELECT telegram_chat_id FROM users WHERE telegram_chat_id IS NOT NULL AND telegram_notif = TRUE'
    );
    for (const u of users.rows) {
      try {
        await sendDailyReport(u.telegram_chat_id);
      } catch (err) {
        console.error(`Failed to send daily report to ${u.telegram_chat_id}:`, err.message);
      }
    }
  } catch (err) {
    console.error('Broadcast daily report error:', err);
  }
}

// ─── Send notification to all linked users ───────────────────
export async function sendTelegramNotification(type, title, message) {
  if (!bot) return;

  const emoji = {
    low_stock: '🔴',
    stock_in: '📥',
    stock_out: '📤',
    sale: '💰',
    opname: '📋',
  }[type] || '🔔';

  const text = `${emoji} *${title}*\n${message}`;

  try {
    const users = await pool.query(
      'SELECT telegram_chat_id FROM users WHERE telegram_chat_id IS NOT NULL AND telegram_notif = TRUE'
    );
    for (const u of users.rows) {
      try {
        await bot.sendMessage(u.telegram_chat_id, text, { parse_mode: 'Markdown' });
      } catch (err) {
        console.error(`Telegram send failed for ${u.telegram_chat_id}:`, err.message);
      }
    }
  } catch (err) {
    console.error('Telegram notification error:', err);
  }
}

// ─── Verify OTP (called from auth route) ─────────────────────
export async function verifyOtp(userId, otpCode) {
  const result = await pool.query(
    `SELECT id FROM telegram_otp
     WHERE user_id = $1 AND otp_code = $2 AND used = FALSE AND expires_at > NOW()`,
    [userId, otpCode]
  );

  if (result.rows.length === 0) return false;

  await pool.query('UPDATE telegram_otp SET used = TRUE WHERE id = $1', [result.rows[0].id]);
  return true;
}

export function getBot() {
  return bot;
}
