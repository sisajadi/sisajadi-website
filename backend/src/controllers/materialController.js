const cloudinary = require('../config/cloudinary');
const categoryModel = require('../models/categoryModel');
const materialModel = require('../models/materialModel');
const { sendSuccess, sendError } = require('../middlewares/responseHandler');

const uploadBufferToCloudinary = (file) => {
  const hasConfig =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET;

  if (!hasConfig) {
    return Promise.resolve({
      imageUrl: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
      publicId: null,
    });
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'sisajadi/materials',
        resource_type: 'image',
      },
      (err, result) => {
        if (err) return reject(err);
        return resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(file.buffer);
  });
};

const normalizeImagesInput = async (req) => {
  const uploaded = [];

  if (Array.isArray(req.files) && req.files.length > 0) {
    for (const file of req.files) {
      const saved = await uploadBufferToCloudinary(file);
      uploaded.push(saved);
    }
  }

  if (Array.isArray(req.body.imageUrls)) {
    for (const url of req.body.imageUrls) {
      if (typeof url === 'string' && url.trim()) {
        uploaded.push({ imageUrl: url.trim(), publicId: null });
      }
    }
  }

  return uploaded;
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryModel.findAllCategories();
    return sendSuccess(res, 200, 'Daftar kategori berhasil diambil.', categories);
  } catch (err) {
    return next(err);
  }
};

const getMaterials = async (req, res, next) => {
  try {
    const {
      search,
      category_id,
      categoryId,
      seller_id,
      sellerId,
      city,
      status,
      page,
      limit,
    } = req.query;

    const result = await materialModel.findMaterials({
      search,
      categoryId: categoryId || category_id,
      sellerId: sellerId || seller_id,
      city,
      status,
      page,
      limit,
    });

    return sendSuccess(res, 200, 'Daftar material berhasil diambil.', result.items, {
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
};

const getMaterialById = async (req, res, next) => {
  try {
    const material = await materialModel.findMaterialById(req.params.id);
    if (!material) {
      return sendError(res, 404, 'Material tidak ditemukan.');
    }
    return sendSuccess(res, 200, 'Detail material berhasil diambil.', material);
  } catch (err) {
    return next(err);
  }
};

const createMaterial = async (req, res, next) => {
  try {
    const body = req.body || {};
    const title = body.title;
    const price = body.price;

    if (!title || price === undefined) {
      return sendError(res, 400, 'Judul dan harga material wajib diisi.');
    }

    const images = await normalizeImagesInput(req);

    const material = await materialModel.createMaterialWithImages(
      {
        sellerId: req.user.id,
        categoryId: body.categoryId || body.category_id || null,
        title,
        description: body.description,
        price,
        stock: body.stock ?? 0,
        unit: body.unit || 'kg',
        weightPerUnitKg: body.weightPerUnitKg || body.weight_per_unit_kg || 1,
        conditionNote: body.conditionNote || body.condition_note,
        locationCity: body.locationCity || body.location_city || body.city || 'Banjarmasin',
        status: body.status,
      },
      images
    );

    return sendSuccess(res, 201, 'Material berhasil ditambahkan.', material);
  } catch (err) {
    return next(err);
  }
};

const updateMaterial = async (req, res, next) => {
  try {
    const existing = await materialModel.findMaterialById(req.params.id);
    if (!existing) {
      return sendError(res, 404, 'Material tidak ditemukan.');
    }

    if (Number(existing.sellerId) !== Number(req.user.id)) {
      return sendError(res, 403, 'Kamu tidak berhak mengubah material milik mitra lain.');
    }

    const body = req.body || {};
    const images = await normalizeImagesInput(req);

    const updated = await materialModel.updateMaterialWithImages(
      req.params.id,
      {
        categoryId: body.categoryId ?? body.category_id,
        title: body.title,
        description: body.description,
        price: body.price,
        stock: body.stock,
        unit: body.unit,
        weightPerUnitKg: body.weightPerUnitKg ?? body.weight_per_unit_kg,
        conditionNote: body.conditionNote ?? body.condition_note,
        locationCity: body.locationCity ?? body.location_city ?? body.city,
        status: body.status,
      },
      images
    );

    return sendSuccess(res, 200, 'Material berhasil diperbarui.', updated);
  } catch (err) {
    return next(err);
  }
};

const deleteMaterial = async (req, res, next) => {
  try {
    const existing = await materialModel.findMaterialById(req.params.id);
    if (!existing) {
      return sendError(res, 404, 'Material tidak ditemukan.');
    }

    if (Number(existing.sellerId) !== Number(req.user.id)) {
      return sendError(res, 403, 'Kamu tidak berhak menghapus material milik mitra lain.');
    }

    await materialModel.deleteMaterialById(req.params.id);
    return sendSuccess(res, 200, 'Material berhasil dihapus.');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getCategories,
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
};
