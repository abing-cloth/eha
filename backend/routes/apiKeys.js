import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import pool from '../database.js';

const router = express.Router();

// Generate a new API key (owner only — auth enforced in server.js)
router.post('/', async (req, res) => {
  try {
    const { key_name, scopes, expires_in_days } = req.body;

    if (!key_name) {
      return res.status(400).json({ error: 'key_name wajib diisi' });
    }

    // Generate key: nwms_ + 64 hex chars
    const rawKey = `nwms_${crypto.randomBytes(32).toString('hex')}`;
    const prefix = rawKey.substring(0, 8);
    const hash = await bcrypt.hash(rawKey, 10);

    const validScopes = scopes || ['read'];
    const expiresAt = expires_in_days
      ? new Date(Date.now() + expires_in_days * 86400000)
      : null;

    const result = await pool.query(
      `INSERT INTO api_keys (key_name, key_hash, key_prefix, scopes, expires_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, key_name, key_prefix, scopes, is_active, expires_at, created_at`,
      [key_name, hash, prefix, validScopes, expiresAt, req.user.id]
    );

    res.status(201).json({
      ...result.rows[0],
      api_key: rawKey,
      warning: 'Simpan API key ini sekarang. Tidak bisa ditampilkan lagi.'
    });
  } catch (error) {
    console.error('Create API key error:', error);
    res.status(500).json({ error: 'Gagal membuat API key' });
  }
});

// List all API keys (no secrets shown)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, key_name, key_prefix, scopes, is_active, expires_at,
              last_used_at, last_used_ip, created_at
       FROM api_keys ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('List API keys error:', error);
    res.status(500).json({ error: 'Gagal mengambil API keys' });
  }
});

// Revoke an API key
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE api_keys SET is_active = FALSE WHERE id = $1 RETURNING id, key_name',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'API key tidak ditemukan' });
    }

    res.json({ message: `API key "${result.rows[0].key_name}" berhasil direvoke` });
  } catch (error) {
    console.error('Revoke API key error:', error);
    res.status(500).json({ error: 'Gagal merevoke API key' });
  }
});

export default router;
