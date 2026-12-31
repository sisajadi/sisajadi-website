const { pool } = require('../config/db');

const formatMaterial = (row) => {
  if (!row) return null;
  const images = Array.isArray(row.images) ? row.images : [];
  const primaryImage =
    images.find((img) => img.is_primary)?.image_url ||
    images[0]?.image_url ||
    null;

  return {
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller_name || null,
    storeName: row.store_name || row.seller_name || null,
    sellerCity: row.seller_city || row.location_city || null,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    categorySlug: row.category_slug || null,
    ecoFactor: row.eco_factor !== undefined && row.eco_factor !== null ? Number(row.eco_factor) : 1,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    stock: Number(row.stock),
    unit: row.unit,
    weightPerUnitKg: Number(row.weight_per_unit_kg),
    conditionNote: row.condition_note,
    locationCity: row.location_city,
    status: row.status,
    imageUrl: primaryImage,
    images: images.map((img) => ({
      id: img.id,
      imageUrl: img.image_url,
      publicId: img.public_id,
      isPrimary: Boolean(img.is_primary),
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const BASE_SELECT = `
  SELECT
    m.*,
    u.name AS seller_name,
    u.store_name,
    u.city AS seller_city,
    c.name AS category_name,
    c.slug AS category_slug,
    c.eco_factor,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'id', mi.id,
            'image_url', mi.image_url,
            'public_id', mi.public_id,
            'is_primary', mi.is_primary
          )
          ORDER BY mi.is_primary DESC, mi.id ASC
        )
        FROM material_images mi
        WHERE mi.material_id = m.id
      ),
      '[]'::json
    ) AS images
  FROM materials m
  JOIN users u ON u.id = m.seller_id
  LEFT JOIN categories c ON c.id = m.category_id
`;

const findMaterials = async ({
  search = '',
  categoryId = null,
  sellerId = null,
  city = '',
  status = '',
  page = 1,
  limit = 12,
}) => {
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(m.title ILIKE $${params.length} OR m.description ILIKE $${params.length} OR u.store_name ILIKE $${params.length} OR u.name ILIKE $${params.length})`
    );
  }

  if (categoryId) {
    params.push(Number(categoryId));
    conditions.push(`m.category_id = $${params.length}`);
  }

  if (sellerId) {
    params.push(Number(sellerId));
    conditions.push(`m.seller_id = $${params.length}`);
  }

  if (city && city.trim()) {
    params.push(city.trim());
    conditions.push(`LOWER(m.location_city) = LOWER($${params.length})`);
  }

  if (status && status.trim()) {
    params.push(status.trim());
    conditions.push(`m.status = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM materials m
     JOIN users u ON u.id = m.seller_id
     ${whereClause}`,
    params
  );
  const total = countResult.rows[0]?.total || 0;

  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const dataParams = [...params, safeLimit, offset];
  const { rows } = await pool.query(
    `${BASE_SELECT}
     ${whereClause}
     ORDER BY m.created_at DESC, m.id DESC
     LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
    dataParams
  );

  return {
    items: rows.map(formatMaterial),
    meta: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
};

const findMaterialById = async (id) => {
  const { rows } = await pool.query(
    `${BASE_SELECT}
     WHERE m.id = $1
     LIMIT 1`,
    [id]
  );
  return formatMaterial(rows[0]);
};

const createMaterialWithImages = async (payload, images = []) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const stockValue = Number(payload.stock ?? 0);
    const derivedStatus =
      payload.status || (stockValue > 0 ? 'available' : 'sold_out');

    const { rows } = await client.query(
      `INSERT INTO materials (
        seller_id, category_id, title, description, price, stock, unit,
        weight_per_unit_kg, condition_note, location_city, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id`,
      [
        payload.sellerId,
        payload.categoryId || null,
        payload.title.trim(),
        payload.description || null,
        Number(payload.price ?? 0),
        stockValue,
        payload.unit || 'kg',
        Number(payload.weightPerUnitKg ?? 1),
        payload.conditionNote || null,
        payload.locationCity || 'Banjarmasin',
        derivedStatus,
      ]
    );

    const materialId = rows[0].id;

    for (let i = 0; i < images.length; i += 1) {
      const img = images[i];
      await client.query(
        `INSERT INTO material_images (material_id, image_url, public_id, is_primary)
         VALUES ($1, $2, $3, $4)`,
        [materialId, img.imageUrl, img.publicId || null, i === 0]
      );
    }

    await client.query('COMMIT');
    return await findMaterialById(materialId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateMaterialWithImages = async (id, payload, newImages = []) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const stockValue =
      payload.stock !== undefined && payload.stock !== null
        ? Number(payload.stock)
        : null;

    const statusValue =
      payload.status ||
      (stockValue !== null ? (stockValue > 0 ? 'available' : 'sold_out') : null);

    await client.query(
      `UPDATE materials
       SET
         category_id = COALESCE($1, category_id),
         title = COALESCE($2, title),
         description = COALESCE($3, description),
         price = COALESCE($4, price),
         stock = COALESCE($5, stock),
         unit = COALESCE($6, unit),
         weight_per_unit_kg = COALESCE($7, weight_per_unit_kg),
         condition_note = COALESCE($8, condition_note),
         location_city = COALESCE($9, location_city),
         status = COALESCE($10, status),
         updated_at = NOW()
       WHERE id = $11`,
      [
        payload.categoryId ?? null,
        payload.title ? payload.title.trim() : null,
        payload.description ?? null,
        payload.price !== undefined && payload.price !== null ? Number(payload.price) : null,
        stockValue,
        payload.unit ?? null,
        payload.weightPerUnitKg !== undefined && payload.weightPerUnitKg !== null
          ? Number(payload.weightPerUnitKg)
          : null,
        payload.conditionNote ?? null,
        payload.locationCity ?? null,
        statusValue,
        id,
      ]
    );

    if (newImages.length > 0) {
      const existingPrimary = await client.query(
        `SELECT COUNT(*)::int AS cnt
         FROM material_images
         WHERE material_id = $1 AND is_primary = TRUE`,
        [id]
      );
      const hasPrimary = (existingPrimary.rows[0]?.cnt || 0) > 0;

      for (let i = 0; i < newImages.length; i += 1) {
        const img = newImages[i];
        await client.query(
          `INSERT INTO material_images (material_id, image_url, public_id, is_primary)
           VALUES ($1, $2, $3, $4)`,
          [id, img.imageUrl, img.publicId || null, !hasPrimary && i === 0]
        );
      }
    }

    await client.query('COMMIT');
    return await findMaterialById(id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const deleteMaterialById = async (id) => {
  const { rows } = await pool.query(
    `DELETE FROM materials WHERE id = $1 RETURNING id`,
    [id]
  );
  return rows[0] || null;
};

module.exports = {
  formatMaterial,
  findMaterials,
  findMaterialById,
  createMaterialWithImages,
  updateMaterialWithImages,
  deleteMaterialById,
};
