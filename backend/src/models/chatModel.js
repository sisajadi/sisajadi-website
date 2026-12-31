const { pool } = require('../config/db');

const formatMessage = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name || null,
    receiverId: row.receiver_id,
    receiverName: row.receiver_name || null,
    materialId: row.material_id,
    materialTitle: row.material_title || null,
    body: row.body,
    offerPrice: row.offer_price !== null && row.offer_price !== undefined ? Number(row.offer_price) : null,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  };
};

const createMessage = async ({
  senderId,
  receiverId,
  materialId = null,
  body,
  offerPrice = null,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO messages (sender_id, receiver_id, material_id, body, offer_price)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [senderId, receiverId, materialId || null, body.trim(), offerPrice ?? null]
  );
  return await findMessageById(rows[0].id);
};

const findMessageById = async (id) => {
  const { rows } = await pool.query(
    `SELECT
       msg.*,
       s.name AS sender_name,
       r.name AS receiver_name,
       m.title AS material_title
     FROM messages msg
     JOIN users s ON s.id = msg.sender_id
     JOIN users r ON r.id = msg.receiver_id
     LEFT JOIN materials m ON m.id = msg.material_id
     WHERE msg.id = $1
     LIMIT 1`,
    [id]
  );
  return formatMessage(rows[0]);
};

const findConversationsByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (
       LEAST(msg.sender_id, msg.receiver_id),
       GREATEST(msg.sender_id, msg.receiver_id),
       COALESCE(msg.material_id, 0)
     )
       msg.*,
       CASE WHEN msg.sender_id = $1 THEN msg.receiver_id ELSE msg.sender_id END AS partner_id,
       CASE WHEN msg.sender_id = $1 THEN r.name ELSE s.name END AS partner_name,
       CASE WHEN msg.sender_id = $1 THEN r.store_name ELSE s.store_name END AS partner_store_name,
       m.title AS material_title
     FROM messages msg
     JOIN users s ON s.id = msg.sender_id
     JOIN users r ON r.id = msg.receiver_id
     LEFT JOIN materials m ON m.id = msg.material_id
     WHERE msg.sender_id = $1 OR msg.receiver_id = $1
     ORDER BY
       LEAST(msg.sender_id, msg.receiver_id),
       GREATEST(msg.sender_id, msg.receiver_id),
       COALESCE(msg.material_id, 0),
       msg.created_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    partnerId: row.partner_id,
    partnerName: row.partner_name,
    partnerStoreName: row.partner_store_name || row.partner_name,
    materialId: row.material_id,
    materialTitle: row.material_title || null,
    lastMessage: formatMessage(row),
  }));
};

const findMessagesWithPartner = async ({ userId, partnerId, materialId = null }) => {
  const params = [userId, partnerId];
  let materialFilter = '';

  if (materialId) {
    params.push(Number(materialId));
    materialFilter = ' AND msg.material_id = $3';
  }

  const { rows } = await pool.query(
    `SELECT
       msg.*,
       s.name AS sender_name,
       r.name AS receiver_name,
       m.title AS material_title
     FROM messages msg
     JOIN users s ON s.id = msg.sender_id
     JOIN users r ON r.id = msg.receiver_id
     LEFT JOIN materials m ON m.id = msg.material_id
     WHERE (
       (msg.sender_id = $1 AND msg.receiver_id = $2)
       OR (msg.sender_id = $2 AND msg.receiver_id = $1)
     )
     ${materialFilter}
     ORDER BY msg.created_at ASC, msg.id ASC`,
    params
  );

  return rows.map(formatMessage);
};

module.exports = {
  createMessage,
  findMessageById,
  findConversationsByUser,
  findMessagesWithPartner,
};
