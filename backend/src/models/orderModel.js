const { pool } = require('../config/db');
const { calculateEcoImpact } = require('../services/ecoImpactService');

const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const formatOrder = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    orderCode: row.order_code,
    buyerId: row.buyer_id,
    buyerName: row.buyer_name || null,
    sellerId: row.seller_id,
    sellerName: row.seller_name || null,
    storeName: row.store_name || row.seller_name || null,
    totalAmount: Number(row.total_amount),
    shippingAddress: row.shipping_address,
    shippingNotes: row.shipping_notes,
    shippingStatus: row.shipping_status,
    totalWeightKg: Number(row.total_weight_kg),
    co2SavedKg: Number(row.co2_saved_kg),
    ecoImpactScore: Number(row.eco_impact_score),
    items: Array.isArray(row.items) ? row.items : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const BASE_ORDER_SELECT = `
  SELECT
    o.*,
    b.name AS buyer_name,
    s.name AS seller_name,
    s.store_name,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'id', oi.id,
            'materialId', oi.material_id,
            'title', m.title,
            'unit', m.unit,
            'quantity', oi.quantity,
            'unitPrice', oi.unit_price,
            'subtotal', oi.subtotal
          )
          ORDER BY oi.id ASC
        )
        FROM order_items oi
        JOIN materials m ON m.id = oi.material_id
        WHERE oi.order_id = o.id
      ),
      '[]'::json
    ) AS items
  FROM orders o
  JOIN users b ON b.id = o.buyer_id
  JOIN users s ON s.id = o.seller_id
`;

const generateOrderCode = () => {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SJ-${ymd}-${rand}`;
};

const createOrderFromItems = async ({
  buyerId,
  shippingAddress,
  shippingNotes = null,
  items = [],
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Item pesanan wajib diisi.');
    err.statusCode = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Kelompokkan item per seller_id agar tiap order konsisten ke 1 mitra
    const materialIds = items.map((i) => Number(i.materialId || i.material_id));
    const { rows: materials } = await client.query(
      `SELECT m.*, c.eco_factor
       FROM materials m
       LEFT JOIN categories c ON c.id = m.category_id
       WHERE m.id = ANY($1::int[])
       FOR UPDATE OF m`,
      [materialIds]
    );

    const materialMap = new Map(materials.map((m) => [Number(m.id), m]));
    const groupedBySeller = new Map();

    for (const rawItem of items) {
      const materialId = Number(rawItem.materialId || rawItem.material_id);
      const quantity = Number(rawItem.quantity || 0);

      if (!materialId || quantity <= 0) {
        const err = new Error('materialId dan quantity (> 0) wajib valid.');
        err.statusCode = 400;
        throw err;
      }

      const mat = materialMap.get(materialId);
      if (!mat) {
        const err = new Error(`Material #${materialId} tidak ditemukan.`);
        err.statusCode = 404;
        throw err;
      }

      if (Number(mat.seller_id) === Number(buyerId)) {
        const err = new Error('Tidak dapat membeli material milik toko sendiri.');
        err.statusCode = 400;
        throw err;
      }

      if (mat.status !== 'available' || Number(mat.stock) < quantity) {
        const err = new Error(`Stok material "${mat.title}" tidak mencukupi.`);
        err.statusCode = 409;
        throw err;
      }

      const sellerId = Number(mat.seller_id);
      if (!groupedBySeller.has(sellerId)) {
        groupedBySeller.set(sellerId, []);
      }
      groupedBySeller.get(sellerId).push({ material: mat, quantity });
    }

    const createdOrders = [];

    for (const [sellerId, sellerItems] of groupedBySeller.entries()) {
      let totalAmount = 0;
      const impactInputs = [];

      for (const { material, quantity } of sellerItems) {
        const unitPrice = Number(material.price);
        const subtotal = Number((unitPrice * quantity).toFixed(2));
        totalAmount += subtotal;

        impactInputs.push({
          quantity,
          weightPerUnitKg: material.weight_per_unit_kg,
          ecoFactor: material.eco_factor,
        });
      }

      const impact = calculateEcoImpact(impactInputs);
      const orderCode = generateOrderCode();

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (
          order_code, buyer_id, seller_id, total_amount, shipping_address,
          shipping_notes, shipping_status, total_weight_kg, co2_saved_kg, eco_impact_score
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7, $8, $9)
        RETURNING id`,
        [
          orderCode,
          buyerId,
          sellerId,
          Number(totalAmount.toFixed(2)),
          shippingAddress.trim(),
          shippingNotes || null,
          impact.totalWeightKg,
          impact.co2SavedKg,
          impact.ecoImpactScore,
        ]
      );

      const orderId = orderRows[0].id;

      for (const { material, quantity } of sellerItems) {
        const unitPrice = Number(material.price);
        const subtotal = Number((unitPrice * quantity).toFixed(2));

        await client.query(
          `INSERT INTO order_items (order_id, material_id, quantity, unit_price, subtotal)
           VALUES ($1, $2, $3, $4, $5)`,
          [orderId, material.id, quantity, unitPrice, subtotal]
        );

        const nextStock = Number(material.stock) - quantity;
        const nextStatus = nextStock <= 0 ? 'sold_out' : material.status;

        await client.query(
          `UPDATE materials
           SET stock = $1, status = $2, updated_at = NOW()
           WHERE id = $3`,
          [nextStock, nextStatus, material.id]
        );
      }

      const { rows: fullRows } = await client.query(
        `${BASE_ORDER_SELECT} WHERE o.id = $1`,
        [orderId]
      );
      createdOrders.push(formatOrder(fullRows[0]));
    }

    await client.query('COMMIT');
    return createdOrders;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const findOrdersByUser = async ({ userId, role, scope = 'all' }) => {
  const conditions = [];
  const params = [userId];

  if (scope === 'buyer' || (scope === 'all' && role === 'buyer')) {
    conditions.push('o.buyer_id = $1');
  } else if (scope === 'seller' || (scope === 'all' && role === 'seller')) {
    conditions.push('o.seller_id = $1');
  } else {
    conditions.push('(o.buyer_id = $1 OR o.seller_id = $1)');
  }

  const { rows } = await pool.query(
    `${BASE_ORDER_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY o.created_at DESC, o.id DESC`,
    params
  );
  return rows.map(formatOrder);
};

const findOrderById = async (id) => {
  const { rows } = await pool.query(
    `${BASE_ORDER_SELECT} WHERE o.id = $1 LIMIT 1`,
    [id]
  );
  return formatOrder(rows[0]);
};

const updateOrderStatus = async ({ orderId, actorId, actorRole, nextStatus }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `SELECT * FROM orders WHERE id = $1 FOR UPDATE`,
      [orderId]
    );
    const order = rows[0];
    if (!order) {
      const err = new Error('Order tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    const isSeller = Number(order.seller_id) === Number(actorId);
    const isBuyer = Number(order.buyer_id) === Number(actorId);

    if (!isSeller && !isBuyer) {
      const err = new Error('Kamu tidak berhak mengubah status order ini.');
      err.statusCode = 403;
      throw err;
    }

    if (nextStatus === 'cancelled') {
      if (!isBuyer && !isSeller) {
        const err = new Error('Akses ditolak.');
        err.statusCode = 403;
        throw err;
      }
      if (order.shipping_status === 'shipped' || order.shipping_status === 'delivered') {
        const err = new Error('Order yang sudah dikirim/diterima tidak bisa dibatalkan.');
        err.statusCode = 409;
        throw err;
      }
    } else if (!isSeller && actorRole !== 'seller') {
      const err = new Error('Hanya mitra (seller) yang dapat memperbarui progres pengiriman.');
      err.statusCode = 403;
      throw err;
    }

    const allowed = ALLOWED_TRANSITIONS[order.shipping_status] || [];
    if (!allowed.includes(nextStatus)) {
      const err = new Error(
        `Transisi status dari "${order.shipping_status}" ke "${nextStatus}" tidak diizinkan.`
      );
      err.statusCode = 400;
      throw err;
    }

    if (nextStatus === 'cancelled' && order.shipping_status !== 'cancelled') {
      const { rows: items } = await client.query(
        `SELECT material_id, quantity FROM order_items WHERE order_id = $1`,
        [orderId]
      );
      for (const item of items) {
        await client.query(
          `UPDATE materials
           SET stock = stock + $1,
               status = CASE WHEN status = 'sold_out' THEN 'available' ELSE status END,
               updated_at = NOW()
           WHERE id = $2`,
          [item.quantity, item.material_id]
        );
      }
    }

    await client.query(
      `UPDATE orders
       SET shipping_status = $1, updated_at = NOW()
       WHERE id = $2`,
      [nextStatus, orderId]
    );

    const { rows: fullRows } = await client.query(
      `${BASE_ORDER_SELECT} WHERE o.id = $1`,
      [orderId]
    );

    await client.query('COMMIT');
    return formatOrder(fullRows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getEcoSummaryByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int AS total_orders,
       COALESCE(SUM(total_weight_kg), 0)::numeric(10, 3) AS total_weight_kg,
       COALESCE(SUM(co2_saved_kg), 0)::numeric(10, 3) AS co2_saved_kg,
       COALESCE(SUM(eco_impact_score), 0)::numeric(12, 2) AS eco_impact_score
     FROM orders
     WHERE (buyer_id = $1 OR seller_id = $1)
       AND shipping_status <> 'cancelled'`,
    [userId]
  );

  const row = rows[0] || {};
  return {
    totalOrders: Number(row.total_orders || 0),
    totalWeightKg: Number(row.total_weight_kg || 0),
    co2SavedKg: Number(row.co2_saved_kg || 0),
    ecoImpactScore: Number(row.eco_impact_score || 0),
  };
};

module.exports = {
  createOrderFromItems,
  findOrdersByUser,
  findOrderById,
  updateOrderStatus,
  getEcoSummaryByUser,
};
