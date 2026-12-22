/*
|--------------------------------------------------------------------------
| MOCK DATA SISAJADI
|--------------------------------------------------------------------------
| Data sementara untuk kebutuhan frontend sebelum terhubung ke backend.
| Data seller, kategori, dan material disimpan terpusat di file ini.
*/

// ===============================
// IMPORT FOTO PRODUK
// ===============================

// Kain Katun
import kainKatun1 from "../assets/products/kain-katun/kain-katun-1.jpg";
import kainKatun2 from "../assets/products/kain-katun/kain-katun-2.jpg";
import kainKatun3 from "../assets/products/kain-katun/kain-katun-3.jpg";
import kainKatun4 from "../assets/products/kain-katun/kain-katun-4.jpg";
import kainKatun5 from "../assets/products/kain-katun/kain-katun-5.jpg";

// Kertas Art Paper
import kertas1 from "../assets/products/kertas-art-paper/kertas-art-paper-1.jpg";
import kertas2 from "../assets/products/kertas-art-paper/kertas-art-paper-2.jpg";
import kertas3 from "../assets/products/kertas-art-paper/kertas-art-paper-3.jpg";
import kertas4 from "../assets/products/kertas-art-paper/kertas-art-paper-4.jpg";
import kertas5 from "../assets/products/kertas-art-paper/kertas-art-paper-5.jpg";

// Akrilik
import akrilik1 from "../assets/products/akrilik/akrilik-1.jpg";
import akrilik2 from "../assets/products/akrilik/akrilik-2.jpg";
import akrilik3 from "../assets/products/akrilik/akrilik-3.jpg";
import akrilik4 from "../assets/products/akrilik/akrilik-4.jpg";
import akrilik5 from "../assets/products/akrilik/akrilik-5.jpg";

// Kayu Mahoni
import kayu1 from "../assets/products/kayu-mahoni/kayu-mahoni-1.jpg";
import kayu2 from "../assets/products/kayu-mahoni/kayu-mahoni-2.jpg";
import kayu3 from "../assets/products/kayu-mahoni/kayu-mahoni-3.jpg";
import kayu4 from "../assets/products/kayu-mahoni/kayu-mahoni-4.jpg";
import kayu5 from "../assets/products/kayu-mahoni/kayu-mahoni-5.jpg";

// Plat Logam
import logam1 from "../assets/products/plat-logam/plat-logam-1.jpg";
import logam2 from "../assets/products/plat-logam/plat-logam-2.jpg";
import logam3 from "../assets/products/plat-logam/plat-logam-3.jpg";
import logam4 from "../assets/products/plat-logam/plat-logam-4.jpg";
import logam5 from "../assets/products/plat-logam/plat-logam-5.jpg";

// Kain Denim
import denim1 from "../assets/products/kain-denim/kain-denim-1.jpg";
import denim2 from "../assets/products/kain-denim/kain-denim-2.jpg";
import denim3 from "../assets/products/kain-denim/kain-denim-3.jpg";
import denim4 from "../assets/products/kain-denim/kain-denim-4.jpg";
import denim5 from "../assets/products/kain-denim/kain-denim-5.jpg";

// Kain Satin
import satin1 from "../assets/products/kain-satin/kain-satin-1.jpg";
import satin2 from "../assets/products/kain-satin/kain-satin-2.jpg";
import satin3 from "../assets/products/kain-satin/kain-satin-3.jpg";
import satin4 from "../assets/products/kain-satin/kain-satin-4.jpg";
import satin5 from "../assets/products/kain-satin/kain-satin-5.jpg";

// Foto item contoh keranjang & pesanan
import fotoKainKatun from '../assets/mock/kain-katun-perca.jpg';
import fotoKertasArtCarton from '../assets/mock/kertas-art-carton.jpg';

// ===============================
// DATA KATEGORI
// ===============================

export const mockCategories = [
  { id: 1, name: "Kain Konveksi", slug: "kain-konveksi" },
  { id: 2, name: "Kertas Percetakan", slug: "kertas-percetakan" },
  { id: 3, name: "Akrilik", slug: "akrilik" },
  { id: 4, name: "Kayu", slug: "kayu" },
  { id: 5, name: "Logam", slug: "logam" },
];

// ===============================
// DATA SELLER / MITRA
// ===============================

export const mockSellers = [
  {
    id: 1,
    name: "Rumah Jahit Melati",
    type: "Penjahitan dan Konveksi",
    description:
      "Usaha penjahitan mikro yang menghasilkan berbagai sisa bahan kain dari proses pemesanan dan produksi jahitan.",
    image: null,
    verified: false,
    kelurahan: "Pemurus Dalam",
    kecamatan: "Banjarmasin Selatan",
    city: "Banjarmasin",
    province: "Kalimantan Selatan",
    source: "Berdasarkan wawancara",
  },
  {
    id: 2,
    name: "Konveksi Maju Jaya",
    type: "Konveksi dan Sisa Produksi",
    description:
      "Mitra konveksi yang menyediakan berbagai bahan sisa produksi untuk dimanfaatkan kembali.",
    image: null,
    verified: false,
    kelurahan: "Pelambuan",
    kecamatan: "Banjarmasin Barat",
    city: "Banjarmasin",
    province: "Kalimantan Selatan",
    source: "Data dummy",
  },
];

// ===============================
// DATA MATERIAL / PRODUK
// ===============================

export const mockMaterials = [
  // --------------------------------
  // SELLER 1: RUMAH JAHIT MELATI
  // --------------------------------

  {
    id: 1,
    sellerId: 1,
    sellerName: "Rumah Jahit Melati",
    name: "Kain Katun Sisa Jahitan",
    categoryId: 1,
    category: "Kain Konveksi",
    condition: "Kondisi Baik",
    conditionLabel: "Potongan Rapi",
    price: 18000,
    unit: "kg",
    minimumOrder: 1,
    stock: 20,
    location: "Pemurus Dalam",
    kelurahan: "Pemurus Dalam",
    kecamatan: "Banjarmasin Selatan",
    wasteSaved: 30,
    description:
      "Sisa kain katun dari proses penjahitan yang masih layak digunakan untuk berbagai kebutuhan kerajinan dan produk kreatif.",
    specifications: {
      jenisBahan: "Katun",
      warna: "Campuran",
      bentuk: "Potongan kain",
      kondisi: "Bersih dan masih layak digunakan",
      pemanfaatan: "Kerajinan kain, patchwork, dan aksesori",
    },
    image: kainKatun1,
    images: [kainKatun1, kainKatun2, kainKatun3, kainKatun4, kainKatun5],
    status: "available",
  },

  {
    id: 6,
    sellerId: 1,
    sellerName: "Rumah Jahit Melati",
    name: "Kain Denim Sisa Jahitan",
    categoryId: 1,
    category: "Kain Konveksi",
    condition: "Kondisi Campuran",
    conditionLabel: "Perca Kecil",
    price: 22000,
    unit: "kg",
    minimumOrder: 1,
    stock: 12,
    location: "Pemurus Dalam",
    kelurahan: "Pemurus Dalam",
    kecamatan: "Banjarmasin Selatan",
    wasteSaved: 35,
    description:
      "Sisa potongan kain denim dari proses jahitan yang masih dapat dimanfaatkan untuk pembuatan aksesori dan kerajinan.",
    specifications: {
      jenisBahan: "Denim",
      warna: "Biru denim",
      bentuk: "Potongan kecil hingga sedang",
      kondisi: "Sisa kain jahitan",
      pemanfaatan: "Tas kecil, dompet, dan kerajinan",
    },
    image: denim1,
    images: [denim1, denim2, denim3, denim4, denim5],
    status: "available",
  },

  {
    id: 7,
    sellerId: 1,
    sellerName: "Rumah Jahit Melati",
    name: "Kain Perca Katun Campuran",
    categoryId: 1,
    category: "Kain Konveksi",
    condition: "Kondisi Campuran",
    conditionLabel: "Potongan Kecil",
    price: 15000,
    unit: "kg",
    minimumOrder: 1,
    stock: 10,
    location: "Pemurus Dalam",
    kelurahan: "Pemurus Dalam",
    kecamatan: "Banjarmasin Selatan",
    wasteSaved: 20,
    description:
      "Kumpulan sisa kain katun dengan motif dan warna beragam. Potongan masih cukup besar untuk dimanfaatkan kembali sebagai bahan kerajinan.",
    specifications: {
      jenisBahan: "Katun",
      warna: "Motif dan warna campuran",
      bentuk: "Potongan kecil hingga sedang",
      kondisi: "Bersih dan masih dapat diolah",
      pemanfaatan: "Patchwork, aksesori, dan kerajinan kain",
    },
    image: kainKatun2,
    images: [kainKatun1, kainKatun2, kainKatun3, kainKatun4, kainKatun5],
    status: "available",
  },

  {
    id: 8,
    sellerId: 1,
    sellerName: "Rumah Jahit Melati",
    name: "Kain Satin Sisa Jahitan",
    categoryId: 1,
    category: "Kain Konveksi",
    condition: "Kondisi Baik",
    conditionLabel: "Potongan Rapi",
    price: 20000,
    unit: "kg",
    minimumOrder: 1,
    stock: 8,
    location: "Pemurus Dalam",
    kelurahan: "Pemurus Dalam",
    kecamatan: "Banjarmasin Selatan",
    wasteSaved: 15,
    description:
      "Sisa kain satin dari proses penjahitan yang masih layak dimanfaatkan untuk aksesori dan kebutuhan kerajinan.",
    specifications: {
      jenisBahan: "Satin",
      warna: "Campuran",
      bentuk: "Potongan kain",
      kondisi: "Bersih dan masih layak digunakan",
      pemanfaatan: "Aksesori, hiasan, dan kerajinan",
    },
    image: satin1,
    images: [satin1, satin2, satin3, satin4, satin5],
    status: "available",
  },

  // --------------------------------
  // SELLER 2: KONVEKSI MAJU JAYA
  // --------------------------------

  {
    id: 2,
    sellerId: 2,
    sellerName: "Konveksi Maju Jaya",
    name: "Sisa Kertas Art Paper 260gsm",
    categoryId: 2,
    category: "Kertas Percetakan",
    condition: "Kondisi Campuran",
    conditionLabel: "Sisa Percetakan",
    price: 45000,
    unit: "bundle",
    weightPerUnitKg: 6,
    minimumOrder: 1,
    stock: 100,
    location: "Pelambuan",
    kelurahan: "Pelambuan",
    kecamatan: "Banjarmasin Barat",
    wasteSaved: 20,
    description:
      "Sisa bahan kertas art paper dari proses percetakan dengan ukuran yang beragam dan masih dapat digunakan kembali.",
    specifications: {
      jenisBahan: "Art Paper",
      ketebalan: "260 gsm",
      ukuran: "Campuran",
      kondisi: "Sisa percetakan",
      pemanfaatan: "Kerajinan, prakarya, dan kebutuhan cetak",
    },
    image: kertas1,
    images: [kertas1, kertas2, kertas3, kertas4, kertas5],
    status: "available",
  },

  {
    id: 3,
    sellerId: 2,
    sellerName: "Konveksi Maju Jaya",
    name: "Potongan Akrilik Bening 3mm",
    categoryId: 3,
    category: "Akrilik",
    condition: "Kondisi Sangat Baik",
    conditionLabel: "Potongan Rapi",
    price: 85000,
    unit: "kg",
    minimumOrder: 1,
    stock: 15,
    location: "Pelambuan",
    kelurahan: "Pelambuan",
    kecamatan: "Banjarmasin Barat",
    wasteSaved: 15,
    description:
      "Sisa potongan akrilik bening dengan ketebalan 3 mm dari proses produksi yang masih dapat dimanfaatkan untuk berbagai kebutuhan kreatif.",
    specifications: {
      jenisBahan: "Akrilik",
      warna: "Bening",
      ketebalan: "3 mm",
      bentuk: "Potongan lembaran",
      kondisi: "Bersih",
      pemanfaatan: "Kerajinan, miniatur, dan dekorasi",
    },
    image: akrilik1,
    images: [akrilik1, akrilik2, akrilik3, akrilik4, akrilik5],
    status: "available",
  },

  {
    id: 4,
    sellerId: 2,
    sellerName: "Konveksi Maju Jaya",
    name: "Potongan Kayu Mahoni",
    categoryId: 4,
    category: "Kayu",
    condition: "Kondisi Campuran",
    conditionLabel: "Potongan Kecil",
    price: 12000,
    unit: "kg",
    minimumOrder: 3,
    stock: 10,
    location: "Pelambuan",
    kelurahan: "Pelambuan",
    kecamatan: "Banjarmasin Barat",
    wasteSaved: 25,
    description:
      "Sisa potongan kayu mahoni dari proses pemotongan yang masih dapat dimanfaatkan untuk kerajinan dan produk kayu berukuran kecil.",
    specifications: {
      jenisBahan: "Kayu Mahoni",
      warna: "Cokelat kemerahan",
      bentuk: "Potongan kecil",
      kondisi: "Sisa pemotongan",
      pemanfaatan: "Kerajinan kayu dan dekorasi",
    },
    image: kayu1,
    images: [kayu1, kayu2, kayu3, kayu4, kayu5],
    status: "available",
  },

  {
    id: 5,
    sellerId: 2,
    sellerName: "Konveksi Maju Jaya",
    name: "Sisa Plat Logam",
    categoryId: 5,
    category: "Logam",
    condition: "Kondisi Baik",
    conditionLabel: "Potongan Rapi",
    price: 28000,
    unit: "kg",
    minimumOrder: 2,
    stock: 25,
    location: "Pelambuan",
    kelurahan: "Pelambuan",
    kecamatan: "Banjarmasin Barat",
    wasteSaved: 40,
    description:
      "Sisa potongan plat logam dari proses produksi yang masih dapat dimanfaatkan untuk kebutuhan kerajinan dan pengerjaan logam.",
    specifications: {
      jenisBahan: "Plat Logam",
      warna: "Silver",
      bentuk: "Potongan plat",
      kondisi: "Sisa produksi",
      pemanfaatan: "Kerajinan dan kebutuhan pengerjaan logam",
    },
    image: logam1,
    images: [logam1, logam2, logam3, logam4, logam5],
    status: "available",
  },
];

// ===============================
// OPSI FILTER LOKASI
// ===============================

export const locationOptions = [
  "Semua",
  "Banjarmasin Tengah",
  "Banjarmasin Barat",
  "Banjarmasin Timur",
  "Banjarmasin Selatan",
  "Banjarmasin Utara",
];

// ===============================
// DATA KERANJANG & PESANAN (FE 3)
// ===============================

// Tanggal dibuat relatif terhadap hari ini supaya demo selalu terlihat segar
const hoursAgo = (hours) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
const hoursFromNow = (hours) =>
  new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

export const MOCK_CART_ITEMS = [
  {
    id: 1,
    material_id: 101,
    seller_id: 2, // sama dengan mockSellers id 2
    seller_name: 'Konveksi Maju Jaya',
    seller_verified: true,
    seller_city: 'Pelambuan, Banjarmasin Barat',
    nama_bahan: 'Kain Katun Combed 30s Perca Warna Earth Tone',
    kategori: 'Kain Konveksi',
    harga: 18000,
    satuan: 'kg',
    stok: 45,
    min_order: 1,
    qty: 2,
    berat_per_unit_kg: 1, // 2 kg x 1 kg = 2 kg
    foto: fotoKainKatun,
  },
  {
    id: 2,
    material_id: 102,
    seller_id: 12,
    seller_name: 'Percetakan Nusantara',
    seller_verified: false,
    seller_city: 'Banjarmasin Tengah',
    nama_bahan: 'Sisa Kertas Art Carton 260gsm - 100 Lembar',
    kategori: 'Kertas Percetakan',
    harga: 45000,
    satuan: 'bundle',
    stok: 20,
    min_order: 1,
    qty: 1,
    berat_per_unit_kg: 6, // 1 bundle x 6 kg = 6 kg (Total bersama item 1 = 8 kg)
    foto: fotoKertasArtCarton,
  },
];

export const MOCK_SHIPPING_ADDRESS = {
  id: 1,
  penerima: 'Kinaya Arsara',
  telepon: '0812-3456-7890',
  alamat_lengkap: 'Jl. Melati No.123, Banjarmasin, Kalimantan Selatan, 70123',
};

export const COURIER_OPTIONS = [
  {
    id: 'pickup',
    nama: 'Ambil di Tempat / Pick-up',
    estimasi: 'Langsung ambil di lokasi seller',
    ongkir: 0,
    badge: 'Gratis',
  },
  {
    id: 'local_instant',
    nama: 'Kurir Lokal Instan',
    estimasi: '1–2 hari',
    ongkir: 25000,
    badge: null,
  },
  {
    id: 'cargo',
    nama: 'Kargo Ekonomis',
    estimasi: '3–7 hari',
    ongkir: 15000,
    badge: null,
  },
];

export const MOCK_ORDERS = [
  {
    id: 'ORD-20261117-001',
    created_at: hoursAgo(2),
    status: 'pending_payment', // pending_payment | confirmed | preparing | shipped | completed
    metode_pembayaran: 'QRIS',
    batas_bayar: hoursFromNow(22),
    kurir: 'Kurir Lokal Instan',
    no_resi: null,
    alamat: MOCK_SHIPPING_ADDRESS,
    items: MOCK_CART_ITEMS,
    subtotal: 81000,
    ongkir: 25000,
    total_bayar: 106000,
    total_berat_kg: 8,
  },
  {
    id: 'ORD-20261114-002',
    created_at: hoursAgo(72),
    status: 'shipped',
    metode_pembayaran: 'Virtual Account BCA',
    batas_bayar: null,
    kurir: 'Kargo Ekonomis',
    no_resi: 'KRG-8829104412',
    alamat: MOCK_SHIPPING_ADDRESS,
    items: [MOCK_CART_ITEMS[0]],
    subtotal: 36000,
    ongkir: 15000,
    total_bayar: 51000,
    total_berat_kg: 2,
  },
  {
    id: 'ORD-20261110-003',
    created_at: hoursAgo(96),
    status: 'pending_payment',
    metode_pembayaran: 'Virtual Account',
    batas_bayar: hoursAgo(72), // sudah lewat batas -> tampil Kedaluwarsa
    kurir: 'Kargo Ekonomis',
    no_resi: null,
    alamat: MOCK_SHIPPING_ADDRESS,
    items: [MOCK_CART_ITEMS[1]],
    subtotal: 45000,
    ongkir: 15000,
    total_bayar: 60000,
    total_berat_kg: 6,
  },
];
