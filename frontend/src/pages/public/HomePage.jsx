
import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CategoryFilter from "../../components/marketplace/CategoryFilter";
import MaterialCard from "../../components/marketplace/MaterialCard";
import { useMaterials } from "../../hooks/useMaterials";
import bannerImage from "../../assets/banner-sisajadi.png";

const HomePage = () => {
  const {
    materials,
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
    <div className="min-h-screen bg-[#FAFAF8] text-gray-800">

      {/* KATEGORI */}
      <section className="mb-4">
        <CategoryFilter
          selectedCategory={category}
          onCategoryChange={setCategory}
        />
      </section>

      {/* BANNER PROMOSI */}
      <section className="mb-7">
        <div className="relative flex min-h-[270px] items-center overflow-hidden rounded-2xl bg-[#285A3C] [container-type:inline-size] sm:min-h-[310px] lg:block lg:min-h-0 lg:aspect-[1456/290]">

          <svg
            viewBox="0 0 1456 290"
            className="absolute inset-0 hidden h-full w-full lg:block"
            role="img"
            aria-label="Bahan sisa produksi"
          >
            <defs>
              <clipPath id="bannerArtClip">
                <path d="M834 0 C828 115 775 205 684 252 L684 290 L1456 290 L1456 0 Z" />
              </clipPath>

              <g id="bannerLeaf">
                <path d="M0 0 C20 -36 70 -38 104 0 C70 38 20 36 0 0 Z" />
                <path
                  d="M4 0 L88 0"
                  fill="none"
                  stroke="#285A3C"
                  strokeWidth="3"
                />
              </g>
            </defs>

            <g fill="#47804A">
              <use href="#bannerLeaf" transform="translate(-12 62) rotate(-55)" />
              <use href="#bannerLeaf" transform="translate(-22 92) rotate(20) scale(0.8)" />
              <use href="#bannerLeaf" transform="translate(565 292) rotate(-118)" />
              <use href="#bannerLeaf" transform="translate(575 292) rotate(-48) scale(0.8)" />
            </g>

            <g transform="translate(675 138) scale(1.35)" opacity="0.14">
              {[0, 120, 240].map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                  <path
                    d="M-26 -15 L-12 -39 Q0 -56 12 -39 L22 -22"
                    fill="none"
                    stroke="white"
                    strokeWidth="18"
                    strokeLinejoin="round"
                  />
                  <path d="M38 -31 L34 -2 L6 -13 Z" fill="white" />
                </g>
              ))}
            </g>

            <g clipPath="url(#bannerArtClip)">
              <rect x="684" width="772" height="290" fill="#E98535" />
              <image
                href={bannerImage}
                x="684"
                y="0"
                width="772"
                height="290"
                preserveAspectRatio="xMidYMid slice"
              />
            </g>

            <path d="M575 290 C665 232 815 232 945 290 Z" fill="#3D7443" />

            <g fill="#47804A">
              <use href="#bannerLeaf" transform="translate(1470 108) rotate(-135)" />
              <use href="#bannerLeaf" transform="translate(1468 98) rotate(-90) scale(0.85)" />
              <use href="#bannerLeaf" transform="translate(1365 302) rotate(-28)" />
              <use href="#bannerLeaf" transform="translate(1425 298) rotate(-78) scale(0.8)" />
            </g>

            <path
              d="M862 80 L888 75 M873 49 L894 65 M911 35 L914 58"
              stroke="white"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-0 lg:hidden">
            <img
              src={bannerImage}
              alt=""
              className="h-full w-full object-cover opacity-20"
            />
          </div>

          <div className="relative z-10 w-full px-7 py-10 text-white sm:px-12 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[55%] lg:flex-col lg:justify-center lg:py-0 lg:pl-[5.1cqw] lg:pr-0">

            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[3.6cqw] lg:leading-[1.02]">
              Ubah Sisa Produksi
              <br />
              Jadi Karya Baru!
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-green-50 sm:text-base lg:mt-[0.8cqw] lg:text-[1.45cqw] lg:leading-[1.25]">
              Pasar bahan sisa konveksi, percetakan,
              <br className="hidden sm:block" />{" "}
              dan industri kreatif yang berkelanjutan.
            </p>

            <button
              type="button"
              onClick={scrollToProducts}
              className="mt-6 inline-flex items-center gap-3 self-start rounded-full bg-[#E3822F] px-7 py-3 font-semibold text-white transition hover:bg-[#c96f22] lg:mt-[1.1cqw] lg:gap-[1cqw] lg:px-[1.8cqw] lg:py-[0.8cqw] lg:text-[1.25cqw]"
            >
              Mulai Eksplorasi
              <span aria-hidden="true" className="text-xl lg:text-[1.6cqw]">
                →
              </span>
            </button>
          </div>

          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2 lg:bottom-[1cqw] lg:gap-[1.1cqw]">
            <span className="h-2.5 w-2.5 rounded-full bg-white lg:h-[0.75cqw] lg:w-[0.75cqw]" />
            <span className="h-2.5 w-2.5 rounded-full border border-white lg:h-[0.75cqw] lg:w-[0.75cqw]" />
            <span className="h-2.5 w-2.5 rounded-full border border-white lg:h-[0.75cqw] lg:w-[0.75cqw]" />
            <span className="h-2.5 w-2.5 rounded-full border border-white lg:h-[0.75cqw] lg:w-[0.75cqw]" />
          </div>
        </div>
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
            {materials.length} bahan ditemukan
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
            <option value="Banjarmasin Tengah">Banjarmasin Tengah</option>
            <option value="Banjarmasin Barat">Banjarmasin Barat</option>
            <option value="Banjarmasin Timur">Banjarmasin Timur</option>
            <option value="Banjarmasin Selatan">Banjarmasin Selatan</option>
            <option value="Banjarmasin Utara">Banjarmasin Utara</option>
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
              Bahan tidak ditemukan
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Coba gunakan kata pencarian atau filter yang berbeda.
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
