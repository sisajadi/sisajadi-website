const { pool } = require('../config/db');

const formatCategory = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    ecoFactor: Number(row.eco_factor),
    createdAt: row.created_at,
  };
};

const findAllCategories = async () => {
  const { rows } = await pool.query(
    `SELECT id, name, slug, description, eco_factor, created_at
     FROM categories
     ORDER BY name ASC`
  );
  return rows.map(formatCategory);
};

const findCategoryById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, name, slug, description, eco_factor, created_at
     FROM categories
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return formatCategory(rows[0]);
};

module.exports = {
  formatCategory,
  findAllCategories,
  findCategoryById,
};
