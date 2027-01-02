/*
|--------------------------------------------------------------------------
| MATERIAL SERVICE
|--------------------------------------------------------------------------
| Mengatur pengambilan data material, seller, dan kategori.
| Mode demo (VITE_API_BASE_URL kosong): mockData.js + perubahan di browser.
| Selain itu: REST API lewat materialApi.js.
*/

import {
  mockMaterials,
  mockSellers,
  mockCategories,
} from "../utils/mockData";
import { IS_DEMO_AUTH, getDemoSellers } from "./authService";
import {
  fetchCategories,
  fetchMaterials,
  fetchSeller,
  postMaterial,
  putMaterial,
  removeMaterial,
} from "./materialApi";

// Perubahan stok oleh mitra (tambah/ubah/hapus) disimpan di browser,
// lalu digabungkan dengan mockMaterials (khusus mode demo).
const CHANGES_KEY = "demo_materials";
const CHANGE_EVENT = "materials-changed";

const readChanges = () => {
  const empty = { created: [], updated: {}, deleted: [] };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(CHANGES_KEY)) };
  } catch {
    return empty;
  }
};

const writeChanges = (changes) => {
  try {
    localStorage.setItem(CHANGES_KEY, JSON.stringify(changes));
  } catch {
    throw new Error("Penyimpanan browser penuh. Kurangi jumlah foto.");
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

// Jalankan perubahan di server, lalu beri tahu halaman yang menampilkan bahan
const saveToApi = async (action) => {
  const result = await action();
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return result;
};

const allMaterials = () => {
  const { created, updated, deleted } = readChanges();
  return [...created, ...mockMaterials]
    .filter((material) => !deleted.includes(material.id))
    .map((material) =>
      updated[material.id] ? { ...material, ...updated[material.id] } : material
    );
};

// Dipanggil saat data bahan berubah, termasuk dari tab lain
export const subscribeMaterials = (callback) => {
  const handleStorage = (event) => {
    if (event.key === CHANGES_KEY) callback();
  };
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
};

export const createMaterial = async (values) => {
  if (!IS_DEMO_AUTH) return saveToApi(() => postMaterial(values));

  const changes = readChanges();
  const material = {
    ...values,
    id: Date.now(),
    createdAt: new Date().toISOString(),
  };
  writeChanges({ ...changes, created: [material, ...changes.created] });
  return material;
};

export const updateMaterial = async (id, values) => {
  if (!IS_DEMO_AUTH) return saveToApi(() => putMaterial(id, values));

  const changes = readChanges();
  writeChanges({
    ...changes,
    updated: {
      ...changes.updated,
      [id]: { ...changes.updated[id], ...values },
    },
  });
};

export const deleteMaterial = async (id) => {
  if (!IS_DEMO_AUTH) return saveToApi(() => removeMaterial(id));

  const { created, updated, deleted } = readChanges();
  const { [id]: _removed, ...restUpdated } = updated;
  writeChanges({
    created: created.filter((material) => material.id !== id),
    updated: restUpdated,
    deleted: [...deleted, id],
  });
};

// ========================================
// MATERIAL SERVICE
// ========================================

export const getMaterials = async () => {
  return IS_DEMO_AUTH ? allMaterials() : fetchMaterials();
};

export const getMaterialById = async (id) => {
  return (
    (await getMaterials()).find(
      (material) => String(material.id) === String(id)
    ) || null
  );
};

export const getMaterialsBySellerId = async (sellerId) => {
  return (await getMaterials()).filter(
    (material) =>
      String(material.sellerId) === String(sellerId)
  );
};

// ========================================
// SELLER SERVICE
// ========================================

export const getSellers = async () => {
  return [...mockSellers, ...getDemoSellers()];
};

export const getSellerById = async (id) => {
  if (!IS_DEMO_AUTH) return fetchSeller(id);

  return (
    [...mockSellers, ...getDemoSellers()].find(
      (seller) => String(seller.id) === String(id)
    ) || null
  );
};

// ========================================
// CATEGORY SERVICE
// ========================================

export const getCategories = async () => {
  if (!IS_DEMO_AUTH) return fetchCategories();

  return Array.isArray(mockCategories) ? mockCategories : [];
};
