
import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CategoryFilter from "../../components/marketplace/CategoryFilter";
import MaterialCard from "../../components/marketplace/MaterialCard";
import { useMaterials } from "../../hooks/useMaterials";
import PromoBanner from "../../components/marketplace/PromoBanner";
import { useAuth } from "../../context/AuthContext";
import bannerImage from "../../assets/banner-sisajadi.png";
import kainImage from "../../assets/products/kain-katun/kain-katun-1.jpg";
import kayuImage from "../../assets/products/kayu-mahoni/kayu-mahoni-2.jpg";
import kertasImage from "../../assets/products/kertas-art-paper/kertas-art-paper-1.jpg";

const HomePage = () => {
  const {
    materials,
    availableMaterials,
    categories,
    loading,
    error,
    locationOptions,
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
  } = useMaterials();

  const routerLocation = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const productSection = useRef(null);

  // Mengambil kata pencarian dan kategori dari URL
  useEffect(() => {
    const params = new URLSearchParams(routerLocation.search);
    const searchKeyword = params.get("q") || "";
    const selectedCategory = params.get("category");

    setKeyword(searchKeyword);

    if (selectedCategory) {
      setCategory(selectedCategory);
    }
  }, [routerLocation.search, setKeyword, setCategory]);

  // Scroll otomatis ke bagian Semua Bahan
  useEffect(() => {
    if (routerLocation.hash === "#semua-bahan" && category) {
      const timer = setTimeout(() => {
        productSection.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [routerLocation.hash, category]);

  // Membuka halaman detail produk
  const handleOpenDetail = (material) => {
    if (!material || material.id == null) {
      console.error("Data produk tidak ditemukan.");
      return;
    }

    navigate(`/material/${material.id}`, {
      state: {
        material,
        from: `${routerLocation.pathname}${routerLocation.search}${routerLocation.hash}`,
        filters: {
          category,
          condition,
          location,
          minOrder,
        },
      },
    });
  };

  // Scroll ke produk
  const scrollToProducts = () => {
    productSection.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // Pilih kategori dari banner lalu scroll ke produk
  const showCategory = (name) => {
    setCategory(name);
    scrollToProducts();
  };

  // Isi slide banner
  const bannerSlides = [
    {
      title: ["Ubah Sisa Produksi", "Jadi Karya Baru!"],
      text: "Pasar bahan sisa konveksi, percetakan, dan industri kreatif yang berkelanjutan.",
      buttonLabel: "Mulai Eksplorasi",
      onClick: scrollToProducts,
      image: bannerImage,
    },
    {
      title: ["Kain Perca untuk", "Kreasi Berikutnya"],
      text: "Katun, denim, dan satin sisa jahitan untuk tas, patchwork, dan aksesori.",
      buttonLabel: "Lihat Kain",
      onClick: () => showCategory("Kain Konveksi"),
      image: kainImage,
    },
    {
      title: ["Potongan Kayu,", "Banyak Kegunaan"],
      text: "Sisa potongan kayu yang masih bisa diolah jadi kerajinan dan dekorasi.",
      buttonLabel: "Lihat Kayu",
      onClick: () => showCategory("Kayu"),
      image: kayuImage,
    },
    {
      title: ["Punya Sisa Bahan", "Produksi?"],
      text: "Jual ke pengrajin dan mahasiswa yang membutuhkan lewat SisaJadi.",
      buttonLabel: "Jual Sisa Bahan",
      onClick: () =>
        navigate(user?.role === "seller" ? "/seller/dashboard" : "/register?role=seller"),
      image: kertasImage,
    },
  ];

  // Reset pencarian dan semua filter
  const handleResetFilters = () => {
    setKeyword("");
    setCategory("Semua");
    setCondition("Semua");
    setLocation("Semua");
    setMinOrder("Semua");

    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen text-gray-800">

      {/* KATEGORI */}
      <section className="mb-4">
        <CategoryFilter
          categories={categories}
          selectedCategory={category}
          onCategoryChange={setCategory}
        />
      </section>

      {/* BANNER PROMOSI */}
      <section className="mb-7">
        <PromoBanner slides={bannerSlides} />
      </section>

      {/* PRODUK */}
      <section
        ref={productSection}
        id="semua-bahan"
        className="py-4"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
              {keyword ? `Hasil pencarian: ${keyword}` : "Semua Bahan"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Temukan bahan sisa produksi sesuai kebutuhanmu.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {loading ? "Memuat bahan..." : `${materials.length} bahan ditemukan`}
          </span>
        </div>

        {/* FILTER */}
        <div className="mb-6 flex flex-wrap gap-3">
          <select
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1A5235]"
          >
            <option value="Semua">Semua Kondisi</option>
            <option value="Kondisi Baik">Kondisi Baik</option>
            <option value="Kondisi Sangat Baik">Kondisi Sangat Baik</option>
            <option value="Kondisi Campuran">Kondisi Campuran</option>
          </select>

          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1A5235]"
          >
            <option value="Semua">Semua Lokasi</option>
            {locationOptions
              .filter((name) => name !== "Semua")
              .map((name) => {
                const count = availableMaterials.filter(
                  (material) => material.kecamatan === name
                ).length;
                return (
                  <option key={name} value={name} disabled={count === 0}>
                    {name} ({count})
                  </option>
                );
              })}
          </select>

          <select
            value={minOrder}
            onChange={(event) => setMinOrder(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1A5235]"
          >
            <option value="Semua">Semua Minimum Order</option>
            <option value="1">Maks. Min. Order 1 kg</option>
            <option value="2">Maks. Min. Order 2 kg</option>
            <option value="3">Maks. Min. Order 3 kg</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-[#1A5235] hover:text-[#1A5235]"
          >
            Reset Filter
          </button>
        </div>

        {/* DAFTAR PRODUK */}
        {materials.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {materials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onClick={handleOpenDetail}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
            <p className="text-4xl">📦</p>

            <h3 className="mt-4 font-semibold text-gray-800">
              {loading
                ? "Memuat bahan..."
                : error
                  ? "Bahan belum bisa dimuat"
                  : "Bahan tidak ditemukan"}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {loading
                ? "Sebentar ya."
                : error || "Coba gunakan kata pencarian atau filter yang berbeda."}
            </p>

            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-lg bg-[#1A5235] px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800"
            >
              Tampilkan Semua Bahan
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
