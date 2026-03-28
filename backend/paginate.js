/**
 * Pagination helper for SQL queries.
 *
 * Usage:
 *   const { page, limit, offset } = parsePagination(req.query)
 *   const { rows } = await pool.query(`SELECT ... LIMIT $1 OFFSET $2`, [limit, offset])
 *   const { rows: [{ count }] } = await pool.query(`SELECT COUNT(*) ...`)
 *   res.json(paginatedResponse(rows, count, page, limit))
 */

export function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(200, Math.max(1, Number.parseInt(query.limit, 10) || 50))
  const offset = (page - 1) * limit
  return { page, limit, offset }
}

export function paginatedResponse(data, total, page, limit) {
  return {
    data,
    pagination: {
      total: Number.parseInt(total, 10),
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }
}
