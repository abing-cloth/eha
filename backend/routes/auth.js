import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../database.js';
import { generateToken, authenticate, authorize } from '../middleware/auth.js';
import { verifyOtp } from '../telegram.js';

const router = express.Router();

// ─── Login (public) ─────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const loginId = (username || email || '').toLowerCase().trim();
    if (!loginId || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi' });
    }

    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1 AND is_active = TRUE',
      [loginId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    // Update last login
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Gagal login' });
  }
});

// ─── Login with Telegram OTP ─────────────────────────────────
router.post('/login-otp', async (req, res) => {
  try {
    const { username, otp } = req.body;
    if (!username || !otp) {
      return res.status(400).json({ error: 'Username dan OTP wajib diisi' });
    }

    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1 AND is_active = TRUE',
      [username.toLowerCase().trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Username tidak ditemukan' });
    }

    const user = result.rows[0];

    if (!user.telegram_chat_id) {
      return res.status(400).json({ error: 'Akun belum terhubung ke Telegram. Hubungkan dulu via bot.' });
    }

    const valid = await verifyOtp(user.id, otp);
    if (!valid) {
      return res.status(401).json({ error: 'OTP tidak valid atau sudah expired' });
    }

    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('OTP login error:', error);
    res.status(500).json({ error: 'Gagal login dengan OTP' });
  }
});

// ─── Get Current User (requires auth) ──────────────────────
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, full_name, role, is_active FROM users WHERE id = $1 AND is_active = TRUE',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User tidak ditemukan' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Auth check error:', error);
    res.status(500).json({ error: 'Gagal cek session' });
  }
});

// ─── List Users (owner/admin only) ──────────────────────────
router.get('/users', authenticate, authorize('owner', 'admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, full_name, role, is_active, last_login, created_at
       FROM users ORDER BY created_at ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ error: 'Gagal mengambil data user' });
  }
});

// ─── Create User (owner only) ───────────────────────────────
router.post('/users', authenticate, authorize('owner'), async (req, res) => {
  try {
    const { username, password, full_name, role } = req.body;

    if (!username || !password || !full_name) {
      return res.status(400).json({ error: 'Username, password, dan nama lengkap wajib diisi' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password minimal 8 karakter' });
    }

    const validRoles = ['owner', 'admin', 'staff'];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({ error: 'Role tidak valid' });
    }

    // Check duplicate username
    const existing = await pool.query('SELECT id FROM users WHERE username = $1', [username.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username sudah digunakan' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (username, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, full_name, role, is_active, created_at`,
      [username.toLowerCase().trim(), hash, full_name, role || 'staff']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Gagal membuat user' });
  }
});

// ─── Update User (owner only) ───────────────────────────────
router.put('/users/:id', authenticate, authorize('owner'), async (req, res) => {
  try {
    const { full_name, role, is_active, password } = req.body;
    const { id } = req.params;

    const validRoles = ['owner', 'admin', 'staff'];
    if (role !== undefined && !validRoles.includes(role)) {
      return res.status(400).json({ error: 'Role tidak valid' });
    }

    const fields = [];
    const values = [];
    let idx = 1;

    if (full_name !== undefined) { fields.push(`full_name = $${idx++}`); values.push(full_name); }
    if (role !== undefined) { fields.push(`role = $${idx++}`); values.push(role); }
    if (is_active !== undefined) { fields.push(`is_active = $${idx++}`); values.push(is_active); }
    if (password) {
      if (password.length < 4) {
        return res.status(400).json({ error: 'Password minimal 4 karakter' });
      }
      const hash = await bcrypt.hash(password, 10);
      fields.push(`password_hash = $${idx++}`);
      values.push(hash);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Tidak ada data yang diubah' });
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx}
       RETURNING id, username, full_name, role, is_active, created_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Gagal update user' });
  }
});

// ─── Delete User (owner only) ───────────────────────────────
router.delete('/users/:id', authenticate, authorize('owner'), async (req, res) => {
  try {
    // Prevent deleting self
    if (Number.parseInt(req.params.id, 10) === req.user.id) {
      return res.status(400).json({ error: 'Tidak bisa menghapus akun sendiri' });
    }

    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Gagal hapus user' });
  }
});

export default router;
