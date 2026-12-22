
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useMaterials } from "../../hooks/useMaterials";
import { useCart } from "../../context/CartContext";

const CATEGORIES = [
  "Semua",
  "Kain Konveksi",
  "Kertas Percetakan",
  "Akrilik",
  "Kayu",
  "Logam",
];

const Icon = ({ children, className = "h-5 w-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    {children}
  </svg>
);

const MaterialDetailPage = () => {
  const { id } = useParams();
  const routerLocation = useLocation();
  const navigate = useNavigate();

  const { allMaterials, setCategory } = useMaterials();
  const { cartItems, addToCart } = useCart();

  const material =
    routerLocation.state?.material?.id === Number(id)
      ? routerLocation.state.material
      : allMaterials.find((item) => item.id === Number(id));

  const minimumOrder = material?.minimumOrder || 1;
  const stock = material?.stock ?? 45;
  const unit = material?.unit || "kg";

  const [quantity, setQuantity] = useState(minimumOrder);
  const [activeImage, setActiveImage] = useState(0);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    setQuantity(material?.minimumOrder || 1);
    setActiveImage(0);
    setCartMessage("");
  }, [material?.id, material?.minimumOrder]);

  const images = material
    ? material.images?.length > 0
      ? material.images
      : material.image
        ? [material.image]
        : []
    : [];

  const handleBack = () => {
    if (routerLocation.state?.from) {
      navigate(routerLocation.state.from);
    } else {
      navigate("/");
    }
  };

  const handleCategory = (item) => {
    setCategory?.(item);
    navigate("/");
  };

  const decrease = () =>
    setQuantity((previous) => Math.max(minimumOrder, previous - 1));

  const increase = () =>
    setQuantity((previous) => Math.min(stock, previous + 1));

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("id-ID");

  const totalPrice = quantity * (material?.price || 0);
  const estimatedWaste = quantity;
  const estimatedEmission = quantity * 15;

  const handleAddToCart = () => {
    const qtyInCart =
      cartItems.find((item) => item.material_id === material.id)?.qty || 0;
    const addedQty = Math.min(quantity, stock - qtyInCart);

    if (addedQty <= 0) {
      setCartMessage("Semua stok bahan ini sudah ada di keranjangmu.");
      return;
    }

    // Nama field disesuaikan dengan format item di CartContext
    addToCart({
      material_id: material.id,
      seller_id: material.sellerId,
      seller_name: material.sellerName,
      seller_city: material.location,
      nama_bahan: material.name,
      kategori: material.category,
      harga: material.price,
      satuan: unit,
      stok: stock,
      min_order: minimumOrder,
      berat_per_unit_kg: material.weightPerUnitKg || 1,
      foto: material.image,
      qty: addedQty,
    });
    setCartMessage(`${addedQty} ${unit} ditambahkan ke keranjang.`);
  };

  if (!material) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FAFAF8] px-4">
        <div className="text-center">
          <p className="text-6xl">📦</p>
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Bahan Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Produk yang kamu cari tidak tersedia.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 rounded-xl bg-[#1A5235] px-6 py-3 text-sm font-semibold text-white hover:bg-[#15432C]"
          >
            Kembali ke Beranda
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-12">
      {/* CONTAINER UTAMA: MEMAKAI LEBAR LAYAR */}
      <div className="relative left-1/2 w-screen -translate-x-1/2">
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
          {/* KATEGORI */}
          <nav className="flex flex-wrap justify-center gap-3 border-b border-gray-200 py-4">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleCategory(item)}
                className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
                  item === "Semua"
                    ? "border-[#1A5235] bg-[#1A5235] text-white"
                    : "border-gray-200 bg-white text-gray-800 hover:border-[#1A5235] hover:text-[#1A5235]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          {/* BREADCRUMB */}
          <div className="flex flex-wrap items-center gap-3 py-6 text-sm text-gray-500">
            <button
              type="button"
              onClick={handleBack}
              className="hover:text-[#1A5235]"
            >
              Beranda
            </button>

            <Icon className="h-3.5 w-3.5">
              <path d="m9 5 7 7-7 7" />
            </Icon>

            {/* KATEGORI BISA DIKLIK */}
            <button
              type="button"
              onClick={() => handleCategory(material.category)}
              className="hover:text-[#1A5235] hover:underline"
            >
              {material.category}
            </button>

            <Icon className="h-3.5 w-3.5">
              <path d="m9 5 7 7-7 7" />
            </Icon>

            <span className="font-medium text-gray-900">
              {material.name}
            </span>
          </div>

          {/* GALERI FOTO DAN INFORMASI PRODUK */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.16fr_1fr] xl:gap-10">
            {/* GALERI FOTO */}
            <section className="min-w-0">
              <div className="relative aspect-[541/336] w-full overflow-hidden rounded-xl bg-gray-100">
                {images[activeImage] ? (
                  <img
                    src={images[activeImage]}
                    alt={material.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-base text-gray-400">
                    Foto produk belum tersedia
                  </div>
                )}
              </div>

              {/* THUMBNAIL */}
              <div className="mt-3 grid grid-cols-4 gap-3">
                {images.slice(0, 4).map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`aspect-[126/90] overflow-hidden rounded-lg border-2 transition ${
                      activeImage === index
                        ? "border-[#1A5235]"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Foto produk ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </section>

            {/* INFORMASI PRODUK */}
            <section className="min-w-0">
              <p className="text-sm font-medium text-[#2E7D4F]">
                {material.category}
              </p>

              <h1 className="mt-2 text-3xl font-bold leading-tight text-gray-900 xl:text-4xl">
                {material.name}
              </h1>

              <p className="mt-4 text-3xl font-bold leading-tight text-[#1A5235] xl:text-4xl">
                Rp {formatPrice(material.price)} / {unit}
              </p>

              {/* STOK DAN JUMLAH */}
              <div className="mt-5 border-t border-gray-200 pt-5">
                <p className="flex items-center gap-2.5 text-base font-semibold text-[#1A5235]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1F7A45] text-white">
                    <Icon className="h-3.5 w-3.5">
                      <path
                        d="m5 12 4 4 10-9"
                        strokeWidth="3"
                      />
                    </Icon>
                  </span>
                  Tersedia {stock} {unit}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-gray-500">
                    Minimal order: {minimumOrder} {unit}
                  </p>

                  <div className="flex h-10 overflow-hidden rounded-lg border border-gray-300">
                    <button
                      type="button"
                      disabled={quantity <= minimumOrder}
                      onClick={decrease}
                      className="w-10 bg-gray-50 text-xl disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="flex min-w-[70px] items-center justify-center border-x border-gray-300 px-2 text-sm">
                      {quantity} {unit}
                    </span>

                    <button
                      type="button"
                      disabled={quantity >= stock}
                      onClick={increase}
                      className="w-10 bg-gray-50 text-xl disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* KARTU PENJUAL */}
              <div className="mt-6 flex min-h-[88px] items-center justify-between gap-3 rounded-xl border border-[#F1E6CF] bg-[#FDF9EF] px-4 py-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F8EADB] text-[#D96B27]">
                    <Icon className="h-7 w-7">
                      <path d="M4 10v10h16V10M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 20v-6h6v6" />
                    </Icon>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {material.sellerName || material.seller || "Nama Toko"}
                      </p>

                      <span className="flex items-center gap-1 text-xs font-medium text-[#1F7A45]">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1F7A45] text-white">
                          <Icon className="h-3 w-3">
                            <path
                              d="m5 12 4 4 10-9"
                              strokeWidth="3.5"
                            />
                          </Icon>
                        </span>
                        Verified Mitra
                      </span>
                    </div>

                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-500">
                      <Icon className="h-4 w-4">
                        <path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21Z" />
                        <circle cx="12" cy="9.5" r="2.5" />
                      </Icon>
                      {material.location || "Lokasi belum tersedia"}
                    </p>
                  </div>
                </div>
              <button
                type="button"
                onClick={() => navigate(`/toko/${material.sellerId}`)}
                className="shrink-0 text-sm font-medium text-[#D96B27] hover:underline"
              >
                Lihat Etalase
              </button>
              </div>

              {/* TOMBOL AKSI */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1A5235] px-3 text-sm font-semibold text-white transition hover:bg-[#15432C]"
                >
                  <Icon>
                    <path d="M3 4h2l2.5 11h10L20 7H6" />
                    <circle cx="9" cy="19.5" r="1.2" />
                    <circle cx="17" cy="19.5" r="1.2" />
                  </Icon>
                  Tambah ke Keranjang
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/chat", {
                      state: {
                        materialId: material.id,
                        sellerId: material.sellerId,
                      },
                    })
                  }
                  className="flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E98535] px-3 text-sm font-semibold text-[#D96B27] transition hover:bg-orange-50"
                >
                  <Icon>
                    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.5-1.2A9 9 0 1 0 12 3Z" />
                    <path
                      d="M8 12h.01M12 12h.01M16 12h.01"
                      strokeWidth="2.5"
                    />
                  </Icon>
                  Chat / Negosiasi
                </button>
              </div>

              {cartMessage && (
                <div
                  role="status"
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F2F7F4] px-4 py-3 text-sm font-medium text-[#1A5235]"
                >
                  <span>{cartMessage}</span>
                  <button
                    type="button"
                    onClick={() => navigate("/cart")}
                    className="font-semibold text-[#D96B27] hover:underline"
                  >
                    Lihat Keranjang
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* SPESIFIKASI DAN KALKULATOR */}
          <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1.16fr_1fr] xl:gap-10">
            {/* SPESIFIKASI */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Spesifikasi Bahan
              </h2>

              <div className="mt-4 text-sm leading-7">
                {[
                  [
                    "Jenis Bahan",
                    material.specifications?.jenisBahan ||
                      material.materialType ||
                      material.category,
                  ],
                  [
                    "Gramasi / Ketebalan",
                    material.specifications?.gramasi ||
                      material.specifications?.ketebalan ||
                      material.gramasi ||
                      "-",
                  ],
                  [
                    "Ukuran / Bentuk",
                    material.specifications?.ukuran ||
                      material.specifications?.bentuk ||
                      material.size ||
                      "-",
                  ],
                  [
                    "Warna",
                    material.specifications?.warna ||
                      material.color ||
                      "-",
                  ],
                  [
                    "Kondisi",
                    material.specifications?.kondisi ||
                      material.conditionLabel ||
                      material.condition ||
                      "-",
                  ],
                  [
                    "Pemanfaatan",
                    material.specifications?.pemanfaatan || "-",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[140px_14px_1fr] sm:grid-cols-[160px_14px_1fr]"
                  >
                    <span className="text-gray-500">{label}</span>
                    <span className="text-gray-500">:</span>
                    <span className="text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* KALKULATOR */}
            <section className="rounded-xl border border-[#D9E5DF] bg-[#F2F7F4] p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Kalkulator Penghematan Limbah
              </h2>

              <div className="mt-4 text-sm leading-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-600">Quantity</span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={quantity <= minimumOrder}
                      onClick={decrease}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 bg-white disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="font-semibold text-gray-900">
                      {quantity} {unit}
                    </span>

                    <button
                      type="button"
                      disabled={quantity >= stock}
                      onClick={increase}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-300 bg-white disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {[
                  ["Subtotal", `Rp ${formatPrice(totalPrice)}`],
                  [
                    "Estimasi Limbah Terselamatkan",
                    `${estimatedWaste} ${unit} limbah tidak jadi dibuang`,
                  ],
                  [
                    "Estimasi emisi dihindari",
                    `± ${formatPrice(estimatedEmission)} kg CO₂e`,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-gray-600">{label}</span>
                    <span className="text-right font-semibold text-gray-900">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                *Perkiraan kasar, bukan angka audit resmi.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MaterialDetailPage;
