import express from 'express';
import pool from '../database.js';
import validate from '../validate.js';

const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.*,
        COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id
      ORDER BY c.name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Create category
router.post('/',
  validate({ body: { name: 'required' } }),
  async (req, res) => {
    try {
      const { name, color } = req.body;
      const result = await pool.query(
        'INSERT INTO categories (name, color) VALUES ($1, $2) RETURNING *',
        [name.trim(), color || '#6C5CE7']
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: `Kategori "${req.body.name}" sudah ada` });
      }
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Failed to create category' });
    }
  }
);

// Update category
router.put('/:id',
  validate({ body: { name: 'required' } }),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, color } = req.body;
      const result = await pool.query(
        'UPDATE categories SET name = $1, color = $2 WHERE id = $3 RETURNING *',
        [name.trim(), color || '#6C5CE7', id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Category not found' });
      }
      res.json(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: `Kategori "${req.body.name}" sudah ada` });
      }
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Failed to update category' });
    }
  }
);

// Delete category
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has products
    const check = await pool.query('SELECT COUNT(*) FROM products WHERE category_id = $1', [id]);
    if (parseInt(check.rows[0].count) > 0) {
      return res.status(400).json({ error: 'Tidak bisa hapus kategori yang masih memiliki produk' });
    }

    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
