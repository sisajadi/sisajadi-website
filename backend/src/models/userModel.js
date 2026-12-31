const { pool } = require('../config/db');

const PUBLIC_USER_FIELDS = `
  id,
  name,
  email,
  role,
  phone,
  address,
  city,
  store_name,
  avatar_url,
  is_active,
  created_at,
  updated_at
`;

const formatUser = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    address: row.address,
    city: row.city,
    storeName: row.store_name || (row.role === 'seller' ? row.name : null),
    avatarUrl: row.avatar_url,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const findUserByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [email.trim()]
  );
  return rows[0] || null;
};

const findUserById = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_USER_FIELDS} FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  return formatUser(rows[0]);
};

const createUser = async ({
  name,
  email,
  passwordHash,
  role = 'buyer',
  phone = null,
  address = null,
  city = 'Banjarmasin',
  storeName = null,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, phone, address, city, store_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${PUBLIC_USER_FIELDS}`,
    [
      name.trim(),
      email.trim().toLowerCase(),
      passwordHash,
      role,
      phone,
      address,
      city,
      storeName || (role === 'seller' ? name.trim() : null),
    ]
  );
  return formatUser(rows[0]);
};

const updateUserById = async (id, { name, email, phone, address, city, storeName, avatarUrl }) => {
  const { rows } = await pool.query(
    `UPDATE users
     SET
       name = COALESCE($1, name),
       email = COALESCE($2, email),
       phone = COALESCE($3, phone),
       address = COALESCE($4, address),
       city = COALESCE($5, city),
       store_name = COALESCE($6, store_name),
       avatar_url = COALESCE($7, avatar_url),
       updated_at = NOW()
     WHERE id = $8
     RETURNING ${PUBLIC_USER_FIELDS}`,
    [
      name ? name.trim() : null,
      email ? email.trim().toLowerCase() : null,
      phone ?? null,
      address ?? null,
      city ?? null,
      storeName ?? null,
      avatarUrl ?? null,
      id,
    ]
  );
  return formatUser(rows[0]);
};

module.exports = {
  formatUser,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserById,
};
