import api from "./api";

/*
|--------------------------------------------------------------------------
| MATERIAL API
|--------------------------------------------------------------------------
| Menerjemahkan data bahan antara backend dan bentuk yang dipakai tampilan.
| Kondisi, bentuk potongan, dan minimal order belum punya kolom di database,
| jadi digabung di condition_note: "Kondisi Baik | Potongan Rapi | Min. 2"
*/

// Nama kategori di database -> nama yang dipakai tampilan
const CATEGORY_BY_SLUG = {
  "sisa-kain-tekstil": "Kain Konveksi",
  "kertas-karton": "Kertas Percetakan",
  "kayu-triplek": "Kayu",
};
const OTHER_CATEGORY = "Lainnya";

const toApiStatus = (status) => (status === "habis" ? "sold_out" : status);

const parseConditionNote = (note) => {
  const parts = (note || "").split("|").map((part) => part.trim());
  if (parts.length !== 3) {
    return { condition: note || "", conditionLabel: "", minimumOrder: 1 };
  }
  return {
    condition: parts[0],
    conditionLabel: parts[1],
    minimumOrder: Number(parts[2].replace(/\D/g, "")) || 1,
  };
};

// "Basirih, Banjarmasin Barat" -> kelurahan & kecamatan; "Banjarmasin" -> kecamatan
const parseLocation = (text) => {
  const parts = (text || "").split(",").map((part) => part.trim());
  return parts.length > 1
    ? { kelurahan: parts[0], kecamatan: parts[1] }
    : { kelurahan: "", kecamatan: parts[0] };
};

const toMaterial = (row) => {
  const images = row.images.map((image) => image.imageUrl);
  return {
    id: row.id,
    sellerId: row.sellerId,
    sellerName: row.storeName || row.sellerName || "Mitra SisaJadi",
    name: row.title,
    category:
      CATEGORY_BY_SLUG[row.categorySlug] || row.categoryName || OTHER_CATEGORY,
    description: row.description || "",
    price: row.price,
    unit: row.unit,
    stock: row.stock,
    weightPerUnitKg: row.weightPerUnitKg,
    wasteSaved: Math.round(row.stock * row.weightPerUnitKg * 100) / 100,
    status: row.status === "available" ? "available" : "habis",
    image: images[0] || null,
    images,
    createdAt: row.createdAt,
    ...parseConditionNote(row.conditionNote),
    ...parseLocation(row.locationCity),
  };
};

const request = async (call) => {
  try {
    return (await call()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

// Beberapa komponen meminta daftar yang sama saat halaman dibuka,
// jadi hasilnya dipakai bersama selama beberapa detik
const CACHE_MS = 10000;
let cache = null;

const loadAll = async () => {
  const rows = [];
  let page = 1;
  let totalPages = 1;
  do {
    const params = { page, limit: 100 };
    const body = await request(() => api.get("/materials", { params }));
    rows.push(...body.data);
    totalPages = body.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);
  return rows.map(toMaterial);
};

const clearCache = () => {
  cache = null;
};

export const fetchMaterials = () => {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const entry = { at: Date.now(), promise: loadAll() };
    entry.promise.catch(() => {
      if (cache === entry) clearCache();
    });
    cache = entry;
  }
  return cache.promise;
};

let categoriesPromise = null;

export const fetchCategories = () => {
  if (!categoriesPromise) {
    categoriesPromise = request(() => api.get("/materials/categories")).then(
      (body) =>
        body.data.map(({ id, name, slug }) => ({
          id,
          slug,
          name: CATEGORY_BY_SLUG[slug] || name,
        }))
    );
    categoriesPromise.catch(() => {
      categoriesPromise = null;
    });
  }
  return categoriesPromise;
};

const toFormData = async (values) => {
  const fields = {
    title: values.name,
    description: values.description,
    price: values.price,
    stock: values.stock,
    unit: values.unit,
    weightPerUnitKg: values.weightPerUnitKg,
    status: toApiStatus(values.status),
  };
  if (values.category) {
    const categories = await fetchCategories();
    fields.categoryId = categories.find(
      (item) => item.name === values.category
    )?.id;
  }
  if (values.condition) {
    fields.conditionNote = `${values.condition} | ${values.conditionLabel} | Min. ${values.minimumOrder}`;
  }
  if (values.kecamatan || values.location) {
    fields.locationCity =
      [values.kelurahan, values.kecamatan].filter(Boolean).join(", ") ||
      values.location;
  }

  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) body.append(key, value);
  });
  // Hanya foto baru (data URL) yang diunggah; foto lama sudah ada di server
  const newImages = (values.newImages || []).filter((image) =>
    image.startsWith("data:")
  );
  for (const [index, image] of newImages.entries()) {
    const blob = await (await fetch(image)).blob();
    body.append("images", blob, `foto-${index + 1}.jpg`);
  }
  return body;
};

// Header dikosongkan agar browser mengisi boundary multipart sendiri
const multipart = { headers: { "Content-Type": undefined } };

export const postMaterial = async (values) => {
  const body = await toFormData({ ...values, newImages: values.images });
  const result = await request(() => api.post("/materials", body, multipart));
  clearCache();
  return toMaterial(result.data);
};

export const putMaterial = async (id, values) => {
  const body = await toFormData(values);
  await request(() => api.put(`/materials/${id}`, body, multipart));
  clearCache();
};

export const removeMaterial = async (id) => {
  await request(() => api.delete(`/materials/${id}`));
  clearCache();
};

// Backend belum punya endpoint mitra, jadi profilnya diambil dari bahannya
export const fetchSeller = async (id) => {
  const material = (await fetchMaterials()).find(
    (item) => String(item.sellerId) === String(id)
  );
  if (!material) return null;
  return {
    id: material.sellerId,
    name: material.sellerName,
    type: "Mitra Usaha",
    description: "Mitra SisaJadi yang menjual bahan sisa produksi.",
    verified: false,
    kelurahan: material.kelurahan,
    kecamatan: material.kecamatan,
  };
};
