/*
|--------------------------------------------------------------------------
| MOCK DATA MITRA (FE 4)
|--------------------------------------------------------------------------
| Pesanan masuk, riwayat penjualan, dan chat contoh untuk akun demo
| "Konveksi Maju Jaya" (sellerId 2). Diganti API setelah backend siap.
*/

import { mockMaterials } from "./mockData";
import { formatLocation } from "./formatters";

const DEMO_SELLER_ID = 2;
const DEMO_BUYER_ID = 101;

const daysAgo = (days) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const minutesAgo = (minutes) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

const findMaterial = (id) => mockMaterials.find((item) => item.id === id);

const orderItem = (materialId, qty) => {
  const material = findMaterial(materialId);
  return {
    id: `${materialId}-${qty}`,
    material_id: material.id,
    seller_id: material.sellerId,
    seller_name: material.sellerName,
    seller_city: formatLocation(material),
    nama_bahan: material.name,
    kategori: material.category,
    harga: material.price,
    satuan: material.unit,
    stok: material.stock,
    min_order: material.minimumOrder,
    berat_per_unit_kg: material.weightPerUnitKg || 1,
    foto: material.image,
    qty,
  };
};

const makeOrder = ({ item, ongkir, ...order }) => {
  const subtotal = item.harga * item.qty;
  return {
    metode_pembayaran: "QRIS",
    batas_bayar: null,
    no_resi: null,
    ...order,
    items: [item],
    subtotal,
    ongkir,
    total_bayar: subtotal + ongkir,
    total_berat_kg: item.berat_per_unit_kg * item.qty,
  };
};

const buyers = {
  rina: {
    pembeli: { id: 201, name: "Rina Craft" },
    alamat: {
      penerima: "Rina Craft",
      telepon: "0812-0000-0201",
      alamat_lengkap: "Jl. Contoh No. 1, Banjarmasin Timur",
    },
  },
  studio: {
    pembeli: { id: 202, name: "Studio Kertas" },
    alamat: {
      penerima: "Studio Kertas",
      telepon: "0812-0000-0202",
      alamat_lengkap: "Jl. Contoh No. 2, Banjarmasin Utara",
    },
  },
  budi: {
    pembeli: { id: 203, name: "Budi Woodwork" },
    alamat: {
      penerima: "Budi Woodwork",
      telepon: "0812-0000-0203",
      alamat_lengkap: "Jl. Contoh No. 3, Banjarbaru",
    },
  },
};

const byCategory = (name) =>
  mockMaterials.find(
    (item) => item.sellerId === DEMO_SELLER_ID && item.category === name
  ).id;

export const MOCK_INCOMING_ORDERS = [
  makeOrder({
    id: "ORD-20261228-104",
    ...buyers.rina,
    created_at: daysAgo(0.2),
    status: "confirmed",
    kurir: "Kurir Lokal Instan",
    ongkir: 25000,
    item: orderItem(byCategory("Akrilik"), 3),
  }),
  makeOrder({
    id: "ORD-20261227-103",
    ...buyers.studio,
    created_at: daysAgo(1.1),
    status: "confirmed",
    kurir: "Ambil di Tempat / Pick-up",
    ongkir: 0,
    item: orderItem(byCategory("Kertas Percetakan"), 4),
  }),
  makeOrder({
    id: "ORD-20261226-102",
    ...buyers.budi,
    created_at: daysAgo(2),
    status: "preparing",
    kurir: "Kargo Ekonomis",
    ongkir: 15000,
    item: orderItem(byCategory("Kayu"), 6),
  }),
  makeOrder({
    id: "ORD-20261215-101",
    ...buyers.budi,
    created_at: daysAgo(12),
    status: "completed",
    kurir: "Kargo Ekonomis",
    no_resi: "KRG-1002003001",
    ongkir: 15000,
    item: orderItem(byCategory("Kayu"), 45),
  }),
  makeOrder({
    id: "ORD-20261208-100",
    ...buyers.rina,
    created_at: daysAgo(19),
    status: "completed",
    kurir: "Kargo Ekonomis",
    no_resi: "KRG-1002003000",
    ongkir: 15000,
    item: orderItem(byCategory("Logam"), 30),
  }),
];

// Penjualan contoh per 30 hari sebelum periode berjalan, dari yang terlama
export const MOCK_SALES_HISTORY = {
  [DEMO_SELLER_ID]: [
    { label: "61–90 hari lalu", weightKg: 74, revenue: 1480000 },
    { label: "31–60 hari lalu", weightKg: 92, revenue: 1940000 },
  ],
};

export const toChatMaterial = (material) => ({
  id: material.id,
  name: material.name,
  price: material.price,
  unit: material.unit,
  stock: material.stock,
  minimumOrder: material.minimumOrder || 1,
  image: material.image || null,
});

const seller = { id: DEMO_SELLER_ID, name: "Konveksi Maju Jaya" };

export const MOCK_CONVERSATIONS = [
  {
    id: `201-${DEMO_SELLER_ID}`,
    buyer: buyers.rina.pembeli,
    seller,
    material: toChatMaterial(findMaterial(byCategory("Akrilik"))),
    unread: { buyer: 0, seller: 2 },
    messages: [
      {
        id: "seed-1",
        from: "buyer",
        type: "text",
        text: "Halo, akriliknya masih ada?",
        at: minutesAgo(50),
      },
      {
        id: "seed-2",
        from: "buyer",
        type: "offer",
        offer: { qty: 5, price: 75000, unit: "kg", status: "pending" },
        at: minutesAgo(48),
      },
    ],
  },
  {
    id: `${DEMO_BUYER_ID}-${DEMO_SELLER_ID}`,
    buyer: { id: DEMO_BUYER_ID, name: "Kinaya Arsara" },
    seller,
    material: toChatMaterial(findMaterial(byCategory("Kayu"))),
    unread: { buyer: 1, seller: 0 },
    messages: [
      {
        id: "seed-3",
        from: "buyer",
        type: "text",
        text: "Kak, ukuran potongan kayunya kira-kira berapa?",
        at: minutesAgo(180),
      },
      {
        id: "seed-4",
        from: "seller",
        type: "text",
        text: "Campuran kak, rata-rata 10–20 cm.",
        at: minutesAgo(170),
      },
    ],
  },
];
