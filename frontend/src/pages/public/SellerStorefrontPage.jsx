
                          import React, { useEffect, useMemo, useState } from "react";
                          import {
                            Link,
                            useNavigate,
                            useParams,
                          } from "react-router-dom";

                          import CategoryFilter from "../../components/marketplace/CategoryFilter";
                          import MaterialCard from "../../components/marketplace/MaterialCard";

                          import { useMaterials } from "../../hooks/useMaterials";
                          import { getSellerById } from "../../services/materialService";

                          const ITEMS_PER_PAGE = 8;

                          // ===============================
                          // ICON
                          // ===============================
                          const Svg = ({ className = "", children, strokeWidth = 1.8 }) => (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={strokeWidth}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className={className}
                              aria-hidden="true"
                            >
                              {children}
                            </svg>
                          );

                          const StoreIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M3 9l1.5-5h15L21 9" />
                              <path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0" />
                              <path d="M5 12v8h14v-8" />
                              <path d="M10 20v-5h4v5" />
                            </Svg>
                          );

                          const PinIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
                              <circle cx="12" cy="10" r="2.5" />
                            </Svg>
                          );

                          const ShirtIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z" />
                            </Svg>
                          );

                          const ChatIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M21 12a8 8 0 01-11.5 7.2L4 20l1-4.6A8 8 0 1121 12z" />
                              <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.4" />
                            </Svg>
                          );

                          const HomeIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M3 11l9-8 9 8" />
                              <path d="M5 10v10h14V10" />
                            </Svg>
                          );

                          const ChevronRight = ({ className }) => (
                            <Svg className={className} strokeWidth={2}>
                              <path d="M9 6l6 6-6 6" />
                            </Svg>
                          );

                          const VerifiedIcon = ({ className }) => (
                            <svg
                              viewBox="0 0 24 24"
                              className={className}
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M12 1.8l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 22.2l-2.6-1.9-3.2.1-1-3-2.6-1.9-1-3 1-3-2.6-1.9 1-3 3.2.1L12 1.8z" />
                              <path
                                d="M8.2 12.2l2.5 2.5 5-5.2"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          );

                          const LeafIcon = ({ className }) => (
                            <Svg className={className}>
                              <path d="M20 4C9 4 4 9 4 16c0 1.5.4 2.8 1 4 1.2.6 2.5 1 4 1 7 0 11-5 11-17z" />
                              <path d="M4 20c3-6 7-9 12-11" />
                            </Svg>
                          );

                          // ===============================
                          // HALAMAN ETALASE MITRA
                          // ===============================
                          const SellerStorefrontPage = () => {
                            const navigate = useNavigate();
                            const { id } = useParams();

                            // ===============================
                            // DATA MATERIAL DARI HOOK
                            // ===============================
                            const {
                              allMaterials = [],
                              category,
                              setCategory,
                              loading: materialsLoading,
                              error: materialsError,
                            } = useMaterials();

                            // ===============================
                            // STATE
                            // ===============================
                            const [page, setPage] = useState(1);
                            const [toast, setToast] = useState("");

                            // Data seller
                            const [seller, setSeller] = useState(null);
                            const [sellerLoading, setSellerLoading] = useState(true);
                            const [sellerError, setSellerError] = useState(null);

                            // ===============================
                            // AMBIL SELLER DARI SERVICE
                            // ===============================
                            useEffect(() => {
                              let isMounted = true;

                              const fetchSeller = async () => {
                                try {
                                  setSellerLoading(true);
                                  setSellerError(null);

                                  const data = await getSellerById(id);

                                  if (isMounted) {
                                    setSeller(data);
                                  }
                                } catch (error) {
                                  console.error("Gagal mengambil data seller:", error);

                                  if (isMounted) {
                                    setSeller(null);
                                    setSellerError(error.message || "Gagal mengambil data seller.");
                                  }
                                } finally {
                                  if (isMounted) {
                                    setSellerLoading(false);
                                  }
                                }
                              };

                              fetchSeller();

                              return () => {
                                isMounted = false;
                              };
                            }, [id]);

                            // ===============================
                            // FONT
                            // ===============================
                            useEffect(() => {
                              const fontId = "font-plus-jakarta-sans";

                              if (document.getElementById(fontId)) return;

                              const link = document.createElement("link");
                              link.id = fontId;
                              link.rel = "stylesheet";
                              link.href =
                                "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";

                              document.head.appendChild(link);
                            }, []);

                            // ===============================
                            // TOAST
                            // ===============================
                            useEffect(() => {
                              if (!toast) return;

                              const timer = setTimeout(() => {
                                setToast("");
                              }, 2500);

                              return () => clearTimeout(timer);
                            }, [toast]);

                            // ===============================
                            // AMBIL PRODUK MILIK SELLER
                            // ===============================
                            const sellerMaterials = useMemo(() => {
                              return (Array.isArray(allMaterials) ? allMaterials : []).filter(
                                (material) => String(material.sellerId) === String(id)
                            );
                            }, [allMaterials, id]);

                            // ===============================
                            // FILTER KATEGORI
                            // ===============================
                            const filteredMaterials = useMemo(() => {
                              return sellerMaterials.filter((material) => {
                                return (
                                  category === "Semua" ||
                                  material.category === category
                                );
                              });
                            }, [sellerMaterials, category]);

                            // Reset halaman saat mitra berubah
                           useEffect(() => {
                            setPage(1);
                            setCategory("Semua");
                          }, [id, setCategory]);
                            // ===============================
                            // STATISTIK MITRA
                            // ===============================
                            const stats = useMemo(() => {
                              const uniqueTypes = new Set(
                                sellerMaterials.map((material) => material.category)
                              );

                              const totalStock = sellerMaterials.reduce(
                                (total, material) => {
                                  return total + Number(material.stock || 0);
                                },
                                0
                              );

                              return {
                                types: sellerMaterials.length,
                                categories: uniqueTypes.size,
                                totalStock,
                              };
                            }, [sellerMaterials]);

                            // ===============================
                            // PAGINATION
                            // ===============================
                            const totalPages = Math.max(
                              1,
                              Math.ceil(filteredMaterials.length / ITEMS_PER_PAGE)
                            );

                            const currentPage = Math.min(page, totalPages);

                            const pageItems = filteredMaterials.slice(
                              (currentPage - 1) * ITEMS_PER_PAGE,
                              currentPage * ITEMS_PER_PAGE
                            );

                            // ===============================
                            // EVENT
                            // ===============================
                            const handleCategoryChange = (value) => {
                              setCategory(value);
                              setPage(1);
                            };


                            const handleCardClick = (event, materialId) => {
                              if (event.target.closest("button, a")) return;

                              navigate(`/material/${materialId}`);
                            };

                            // ===============================
                            // LOADING DATA
                            // ===============================
                            if (sellerLoading || materialsLoading) {
                              return (
                                <main className="flex min-h-screen items-center justify-center bg-white">
                                  <p className="text-gray-500">
                                    Memuat data etalase mitra...
                                  </p>
                                </main>
                              );
                            }

                            // ===============================
                            // ERROR DATA
                            // ===============================
                            if (sellerError || materialsError) {
                              return (
                                <main className="flex min-h-screen items-center justify-center bg-white px-4">
                                  <div className="text-center">
                                    <StoreIcon className="mx-auto h-16 w-16 text-gray-300" />

                                    <h1 className="mt-4 text-2xl font-bold text-gray-800">
                                      Gagal memuat data mitra
                                    </h1>

                                    <p className="mt-2 text-gray-500">
                                      {sellerError || materialsError}
                                    </p>

                                    <Link
                                      to="/"
                                      className="mt-5 inline-block rounded-full bg-[#1A5235] px-6 py-3 font-semibold text-white"
                                    >
                                      Kembali ke Beranda
                                    </Link>
                                  </div>
                                </main>
                              );
                            }

                            // ===============================
                            // MITRA TIDAK DITEMUKAN
                            // ===============================
                            if (!seller) {
                              return (
                                <main className="flex min-h-screen items-center justify-center bg-white px-4">
                                  <div className="text-center">
                                    <StoreIcon className="mx-auto h-16 w-16 text-gray-300" />

                                    <h1 className="mt-4 text-2xl font-bold text-gray-800">
                                      Mitra tidak ditemukan
                                    </h1>

                                    <p className="mt-2 text-gray-500">
                                      Halaman etalase mitra yang kamu cari tidak tersedia.
                                    </p>

                                    <Link
                                      to="/"
                                      className="mt-5 inline-block rounded-full bg-[#1A5235] px-6 py-3 font-semibold text-white"
                                    >
                                      Kembali ke Beranda
                                    </Link>
                                  </div>
                                </main>
                              );
                            }

                            // ===============================
                            // TAMPILAN UTAMA
                            // ===============================
                            return (
                              <main
                                className="min-h-screen bg-white px-4 py-6 sm:px-6 lg:px-8"
                                style={{
                                  fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                                }}
                              >
                                <div className="mx-auto max-w-7xl">

                                  {/* BREADCRUMB */}
                                  <nav
                                    aria-label="Breadcrumb"
                                    className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-600"
                                  >
                                    <Link
                                      to="/"
                                      aria-label="Beranda"
                                      className="flex items-center text-[#1A5235] hover:opacity-80"
                                    >
                                      <HomeIcon className="h-5 w-5" />
                                    </Link>

                                    <ChevronRight className="h-4 w-4 text-gray-400" />

                                    <Link to="/" className="hover:underline">
                                      Etalase Mitra
                                    </Link>

                                    <ChevronRight className="h-4 w-4 text-gray-400" />

                                    <span className="font-medium text-gray-900">
                                      {seller.name}
                                    </span>
                                  </nav>

                                  {/* PROFIL MITRA */}
                                  <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                                    <div className="flex flex-col gap-5 md:flex-row md:items-start">

                                      {/* IKON TOKO */}
                                      <div className="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-full bg-[#E6F1E9] text-[#1A5235] md:h-36 md:w-36 md:self-start">
                                        <StoreIcon className="h-14 w-14 md:h-20 md:w-20" />
                                      </div>

                                      <div className="min-w-0 flex-1">

                                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">

                                          <div className="min-w-0">

                                            <div className="flex flex-wrap items-center gap-3">
                                              <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
                                                {seller.name}
                                              </h1>

                                              <VerifiedIcon className="h-6 w-6 text-[#1A5235]" />

                                              <span className="rounded-full bg-[#E6F1E9] px-3 py-1 text-sm font-semibold text-[#1A5235]">
                                                Mitra SisaJadi
                                              </span>
                                            </div>

                                            {/* INFORMASI MITRA */}
                                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-700">

                                              <span className="flex items-center gap-1.5">
                                                <PinIcon className="h-4 w-4 text-gray-500" />
                                                {seller.kelurahan}, {seller.kecamatan}
                                              </span>

                                              <span className="hidden h-4 w-px bg-gray-300 sm:block" />

                                              <span className="flex items-center gap-1.5">
                                                <ShirtIcon className="h-4 w-4 text-gray-500" />
                                                {seller.type}
                                              </span>

                                            </div>

                                            {/* DESKRIPSI */}
                                            <p className="mt-3 text-sm leading-relaxed text-gray-700 sm:text-base">
                                              {seller.description}
                                            </p>

                                          </div>

                                          {/* CHAT MITRA */}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setToast("Fitur Chat Mitra segera hadir.")
                                            }
                                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border-2 border-[#D96B27] bg-white px-5 py-2.5 text-sm font-bold text-[#D96B27] transition hover:bg-[#D96B27] hover:text-white sm:text-base"
                                          >
                                            <ChatIcon className="h-5 w-5" />
                                            Chat Mitra
                                          </button>

                                        </div>

                                        {/* STATISTIK */}
                                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                          <div className="flex items-center justify-center gap-2 rounded-lg bg-[#EAF3EC] px-4 py-3 text-sm text-[#1A5235]">
                                            <LeafIcon className="h-5 w-5" />

                                            <span className="font-bold">
                                              {stats.types}
                                            </span>

                                            <span className="text-gray-800">
                                              Produk tersedia
                                            </span>
                                          </div>

                                          <div className="flex items-center justify-center gap-2 rounded-lg bg-[#EAF3EC] px-4 py-3 text-sm text-[#1A5235]">
                                            <LeafIcon className="h-5 w-5" />

                                            <span className="font-bold">
                                              {stats.categories}
                                            </span>

                                            <span className="text-gray-800">
                                              Kategori bahan
                                            </span>
                                          </div>

                                        </div>
                                      </div>
                                    </div>
                                  </section>

                                  {/* KATALOG PRODUK */}
                                  <section className="mt-8">

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <h2 className="text-2xl font-extrabold text-[#1A5235] sm:text-3xl">
                                        Semua Stok Sisa
                                      </h2>

                                      <span className="text-sm text-gray-500">
                                        {filteredMaterials.length} produk
                                      </span>
                                    </div>

                                    {/* FILTER KATEGORI */}
                                    <div className="mt-4">
                                      <CategoryFilter
                                        selectedCategory={category}
                                        onCategoryChange={handleCategoryChange}
                                      />
                                    </div>

                                    {/* DAFTAR PRODUK */}
                                    <div className="mt-5">

                                      {pageItems.length > 0 ? (

                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                                          {pageItems.map((material) => (
                                            <div
                                              key={material.id}
                                              role="link"
                                              tabIndex={0}
                                              onClick={(event) =>
                                                handleCardClick(event, material.id)
                                              }
                                              onKeyDown={(event) => {
                                                if (
                                                  event.key === "Enter" &&
                                                  event.target === event.currentTarget
                                                ) {
                                                  navigate(`/material/${material.id}`);
                                                }
                                              }}
                                              className="cursor-pointer rounded-xl transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5235]"
                                            >
                                              <MaterialCard
                                                material={material}
                                              />
                                            </div>
                                          ))}

                                        </div>

                                      ) : (

                                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">

                                          <StoreIcon className="mx-auto h-12 w-12 text-gray-300" />

                                          <h3 className="mt-3 font-semibold text-gray-800">
                                            Belum ada stok bahan
                                          </h3>

                                          <p className="mt-2 text-sm text-gray-500">
                                            Produk dari kategori ini belum tersedia.
                                          </p>

                                        </div>

                                      )}

                                    </div>

                                    {/* PAGINATION */}
                                    {totalPages > 1 && (

                                      <nav
                                        aria-label="Pagination"
                                        className="mt-8 flex items-center justify-center gap-2"
                                      >

                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPage(Math.max(1, currentPage - 1))
                                          }
                                          disabled={currentPage === 1}
                                          className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                          Sebelumnya
                                        </button>

                                        {Array.from(
                                          { length: totalPages },
                                          (_, index) => index + 1
                                        ).map((number) => (

                                          <button
                                            key={number}
                                            type="button"
                                            onClick={() => setPage(number)}
                                            aria-current={
                                              number === currentPage ? "page" : undefined
                                            }
                                            className={`h-9 w-9 rounded-full text-sm font-bold ${
                                              number === currentPage
                                                ? "bg-[#1A5235] text-white"
                                                : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                                            }`}
                                          >
                                            {number}
                                          </button>

                                        ))}

                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPage(Math.min(totalPages, currentPage + 1))
                                          }
                                          disabled={currentPage === totalPages}
                                          className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                          Berikutnya
                                        </button>

                                      </nav>

                                    )}

                                  </section>
                                </div>

                                {/* TOAST */}
                                {toast && (
                                  <div
                                    role="status"
                                    className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1A5235] px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
                                  >
                                    {toast}
                                  </div>
                                )}

                              </main>
                            );
                          };

                          export default SellerStorefrontPage;
