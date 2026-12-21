/*
|--------------------------------------------------------------------------
| MATERIAL SERVICE
|--------------------------------------------------------------------------
| Mengatur pengambilan data material, seller, dan kategori.
| Sumber data sementara menggunakan mockData.js.
| Nantinya dapat diganti dengan REST API.
*/

import {
  mockMaterials,
  mockSellers,
  mockCategories,
} from "../utils/mockData";

// ========================================
// MATERIAL SERVICE
// ========================================

export const getMaterials = async () => {
  return Array.isArray(mockMaterials) ? mockMaterials : [];
};

export const getMaterialById = async (id) => {
  return (
    mockMaterials.find(
      (material) => String(material.id) === String(id)
    ) || null
  );
};

export const getMaterialsBySellerId = async (sellerId) => {
  return mockMaterials.filter(
    (material) =>
      String(material.sellerId) === String(sellerId)
  );
};

// ========================================
// SELLER SERVICE
// ========================================

export const getSellers = async () => {
  return Array.isArray(mockSellers) ? mockSellers : [];
};

export const getSellerById = async (id) => {
  return (
    mockSellers.find(
      (seller) => String(seller.id) === String(id)
    ) || null
  );
};

// ========================================
// CATEGORY SERVICE
// ========================================

export const getCategories = async () => {
  return Array.isArray(mockCategories) ? mockCategories : [];
};