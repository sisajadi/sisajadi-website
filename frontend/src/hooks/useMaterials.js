import { useEffect, useMemo, useState } from "react";

import {
  getMaterials,
  getCategories,
  subscribeMaterials,
} from "../services/materialService";

import { IS_DEMO_AUTH } from "../services/authService";
import { locationOptions as demoLocations } from "../utils/mockData";

// ========================================
// CUSTOM HOOK: USE MATERIALS
// ========================================

export const useMaterials = () => {
  // ========================================
  // STATE DATA
  // ========================================

  const [allMaterials, setAllMaterials] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ========================================
  // STATE FILTER
  // ========================================

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Semua");
  const [condition, setCondition] = useState("Semua");
  const [location, setLocation] = useState("Semua");
  const [minOrder, setMinOrder] = useState("Semua");

  // ========================================
  // AMBIL DATA DARI SERVICE
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [materialsData, categoriesData] = await Promise.all([
          getMaterials(),
          getCategories(),
        ]);

        if (isMounted) {
          setAllMaterials(
            Array.isArray(materialsData) ? materialsData : []
          );

          setCategories(
            Array.isArray(categoriesData) ? categoriesData : []
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Gagal mengambil data material."
          );

          setAllMaterials([]);
          setCategories([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    // Perbarui daftar saat mitra menambah/mengubah stok, tanpa layar "memuat"
    const unsubscribe = subscribeMaterials(async () => {
      const data = await getMaterials().catch(() => null);
      if (isMounted && data) setAllMaterials(data);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // ========================================
  // MATERIAL YANG MASIH TERSEDIA
  // ========================================

  const availableMaterials = useMemo(() => {
    return allMaterials.filter((material) => {
      const stock = Number(material.stock || 0);
      const status = String(material.status || "")
        .trim()
        .toLowerCase();

      const hasStock = stock > 0;

      // Status kosong tetap diperbolehkan selama stok tersedia.
      // Status selain available/tersedia tidak ditampilkan.
      const validStatus =
        status === "" ||
        status === "available" ||
        status === "tersedia";

      return hasStock && validStatus;
    });
  }, [allMaterials]);

  // Pilihan lokasi mengikuti bahan yang ada di database
  const locationOptions = useMemo(
    () =>
      IS_DEMO_AUTH
        ? demoLocations
        : [
            "Semua",
            ...new Set(
              allMaterials.map((item) => item.kecamatan).filter(Boolean)
            ),
          ],
    [allMaterials]
  );

  // ========================================
  // FILTER MATERIAL
  // ========================================

  const filteredMaterials = useMemo(() => {
    const searchText = keyword.trim().toLowerCase();

    return availableMaterials.filter((material) => {
      // PENCARIAN PRODUK
      const searchableFields = [
        material.name,
        material.category,
        material.condition,
        material.conditionLabel,
        material.location,
        material.kelurahan,
        material.kecamatan,
        material.sellerName,
      ];

      const matchKeyword =
        searchText === "" ||
        searchableFields.some((field) =>
          String(field || "").toLowerCase().includes(searchText)
        );

      // FILTER KATEGORI
      const matchCategory =
        category === "Semua" ||
        material.category === category;

      // FILTER KONDISI
      const matchCondition =
        condition === "Semua" ||
        material.condition === condition;

      // FILTER LOKASI / KECAMATAN
      const matchLocation =
        location === "Semua" ||
        material.kecamatan === location;

      // FILTER MINIMUM ORDER
      // Menampilkan produk dengan minimum order <= pilihan pengguna.
      const materialMinimumOrder = Number(
        material.minimumOrder || 0
      );

      const selectedMinimumOrder = Number(minOrder);

      const matchMinOrder =
        minOrder === "Semua" ||
        (
          Number.isFinite(selectedMinimumOrder) &&
          materialMinimumOrder <= selectedMinimumOrder
        );

      return (
        matchKeyword &&
        matchCategory &&
        matchCondition &&
        matchLocation &&
        matchMinOrder
      );
    });
  }, [
    availableMaterials,
    keyword,
    category,
    condition,
    location,
    minOrder,
  ]);

  // ========================================
  // RESET FILTER
  // ========================================

  const resetFilters = () => {
    setKeyword("");
    setCategory("Semua");
    setCondition("Semua");
    setLocation("Semua");
    setMinOrder("Semua");
  };

  // ========================================
  // DATA UNTUK KOMPONEN
  // ========================================

  return {
    // Data utama
    allMaterials,
    availableMaterials,
    materials: filteredMaterials,
    categories,
    locationOptions,

    // Status pengambilan data
    loading,
    error,

    // Filter pencarian
    keyword,
    setKeyword,

    category,
    setCategory,

    condition,
    setCondition,

    location,
    setLocation,

    minOrder,
    setMinOrder,

    // Reset filter
    resetFilters,
  };
};