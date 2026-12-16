
export const sellerStats = [
  {
    id: 1,
    title: "Total Pendapatan",
    value: 12500000,
    description: "Pendapatan bulan ini",
    icon: "wallet",
  },
  {
    id: 2,
    title: "Bahan Tersalurkan",
    value: 245,
    unit: "kg",
    description: "Total bahan berhasil dijual",
    icon: "recycle",
  },
  {
    id: 3,
    title: "Pesanan Aktif",
    value: 8,
    description: "Pesanan sedang diproses",
    icon: "shopping-bag",
  },
];

export const sellerMaterials = [
  {
    id: 1,
    name: "Kain Katun Perca",
    category: "Kain Konveksi",
    stock: 45,
    unit: "kg",
    price: 25000,
    status: "Tersedia",
  },
  {
    id: 2,
    name: "Kertas Art Paper",
    category: "Kertas Percetakan",
    stock: 120,
    unit: "kg",
    price: 12000,
    status: "Tersedia",
  },
  {
    id: 3,
    name: "Potongan Akrilik",
    category: "Akrilik",
    stock: 15,
    unit: "kg",
    price: 35000,
    status: "Stok Menipis",
  },
  {
    id: 4,
    name: "Sisa Kayu MDF",
    category: "Kayu",
    stock: 0,
    unit: "lembar",
    price: 18000,
    status: "Habis",
  },
];

export const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
