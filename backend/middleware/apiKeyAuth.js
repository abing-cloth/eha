import bcrypt from 'bcryptjs';
import pool from '../database.js';

/**
 * Middleware: Authenticate via X-API-Key header.
 * Used for external service-to-service integrations (e.g., AI Command Center).
 */
export async function authenticateApiKey(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey.length < 10) {
    return res.status(401).json({ error: 'API key required' });
  }

  try {
    const prefix = apiKey.substring(0, 8);
    const result = await pool.query(
      `SELECT id, key_name, key_hash, scopes FROM api_keys
       WHERE key_prefix = $1 AND is_active = TRUE
       AND (expires_at IS NULL OR expires_at > NOW())`,
      [prefix]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    // Check each matching key (prefix collisions are rare but possible)
    let matched = null;
    for (const row of result.rows) {
      if (await bcrypt.compare(apiKey, row.key_hash)) {
        matched = row;
        break;
      }
    }

    if (!matched) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    // Update usage tracking (fire-and-forget)
    const clientIp = req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.ip;
    pool.query(
      'UPDATE api_keys SET last_used_at = NOW(), last_used_ip = $1 WHERE id = $2',
      [clientIp, matched.id]
    ).catch(() => {});

    req.apiKey = { id: matched.id, name: matched.key_name, scopes: matched.scopes };
    next();
  } catch (error) {
    console.error('API key auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
}

/**
 * Middleware: Require specific scope on the API key.
 * Usage: requireScope('read')
 */
export function requireScope(scope) {
  return (req, res, next) => {
    if (!req.apiKey?.scopes?.includes(scope)) {
      return res.status(403).json({ error: 'Insufficient scope' });
    }
    next();
  };
}
