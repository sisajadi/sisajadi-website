import { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { getSellerId } from "../utils/seller";
import { useMaterials } from "./useMaterials";

const LOW_STOCK = 10;

export const isAvailable = (material) =>
  Number(material.stock) > 0 && material.status !== "habis";

export const getStockLabel = (material) => {
  if (!isAvailable(material)) return "Habis";
  return Number(material.stock) <= LOW_STOCK ? "Stok Menipis" : "Tersedia";
};

// Bahan milik mitra yang sedang masuk
export function useSellerMaterials() {
  const { user } = useAuth();
  const { allMaterials, categories, loading } = useMaterials();
  const sellerId = getSellerId(user);

  const materials = useMemo(
    () => allMaterials.filter((item) => String(item.sellerId) === String(sellerId)),
    [allMaterials, sellerId]
  );
  return { materials, categories, loading, sellerId };
}
