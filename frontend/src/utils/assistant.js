/*
|--------------------------------------------------------------------------
| ASISTEN SISAJADI (tanya jawab, tanpa AI)
|--------------------------------------------------------------------------
| Jawaban dicocokkan dari kata kunci di bawah. Untuk menambah topik, cukup
| tambah satu objek di ASSISTANT_TOPICS.
| Nanti bila backend siap, isi getAssistantReply bisa diganti panggilan API
| tanpa mengubah tampilan.
*/

import { COURIER_OPTIONS } from "./mockData";
import { formatLocation, formatRupiah } from "./formatters";
import { getStatusLabel } from "./orderStatus";

export const SUPPORT_EMAIL = "halo@sisajadi.id";

const courierList = COURIER_OPTIONS.map(
  (courier) =>
    `• ${courier.nama}: ${
      courier.ongkir === 0 ? "gratis" : formatRupiah(courier.ongkir)
    } (${courier.estimasi})`
).join("\n");

// `quick: true` tampil sebagai tombol pertanyaan cepat
export const ASSISTANT_TOPICS = [
  {
    id: "belanja",
    question: "Cara belanja",
    quick: true,
    keywords: ["cara beli", "cara belanja", "cara pesan", "belanja", "beli", "checkout", "keranjang", "pesan bahan"],
    answer:
      "1. Pilih bahan di Beranda.\n2. Atur jumlahnya, lalu tekan Tambah ke Keranjang.\n3. Buka Keranjang, cek alamat, pilih kurir dan metode pembayaran.\n4. Tekan Lanjut ke Pembayaran.",
    links: [{ label: "Lihat semua bahan", to: "/#semua-bahan" }],
  },
  {
    id: "pengiriman",
    question: "Pengiriman & ongkir",
    quick: true,
    keywords: ["ongkir", "ongkos", "kirim", "kurir", "kargo", "ekspedisi", "pickup", "pick-up", "ambil di tempat", "ambil sendiri"],
    answer: `Ada ${COURIER_OPTIONS.length} pilihan pengiriman:\n${courierList}`,
    links: [{ label: "Buka keranjang", to: "/cart" }],
  },
  {
    id: "pembayaran",
    question: "Cara bayar",
    quick: true,
    keywords: ["bayar", "qris", "virtual account", "va", "transfer", "kedaluwarsa", "kadaluarsa", "batas waktu"],
    answer:
      "Kamu bisa bayar lewat QRIS atau Virtual Account. Instruksinya muncul setelah checkout, dan batas waktunya 24 jam. Kalau lewat dari itu, pesanan kedaluwarsa dan perlu dipesan ulang.",
    links: [{ label: "Lihat pesanan", to: "/orders" }],
  },
  {
    id: "lacak",
    question: "Lacak pesanan",
    quick: true,
    keywords: ["lacak", "status", "resi", "sampai mana", "tracking", "pesanan saya", "pesananku", "riwayat"],
    answer:
      "Ketik ID pesananmu di sini (contoh: ORD-20261117-001), atau buka halaman Pesanan untuk melihat semuanya.",
    links: [{ label: "Buka halaman Pesanan", to: "/orders" }],
  },
  {
    id: "mitra",
    question: "Jual sisa bahan",
    quick: true,
    keywords: ["jual", "jadi mitra", "mitra", "seller", "penjual", "buka toko", "daftar usaha"],
    answer:
      "Kalau usahamu punya sisa produksi, daftar akun lalu pilih peran Mitra Penjual dan isi nama usahamu.",
    links: [{ label: "Daftar jadi mitra", to: "/register?role=seller" }],
  },
  {
    id: "nego",
    question: "Nego harga",
    keywords: ["nego", "tawar", "borongan", "diskon", "potongan harga", "grosir"],
    answer:
      "Harga bisa dibicarakan langsung dengan mitra. Buka halaman bahannya, lalu tekan Chat / Negosiasi.",
    links: [{ label: "Lihat semua bahan", to: "/#semua-bahan" }],
  },
  {
    id: "batal",
    question: "Batalkan pesanan",
    keywords: ["batal", "membatalkan", "batalkan pesanan", "cancel"],
    answer:
      "Pesanan bisa dibatalkan sebelum mitra mulai menyiapkan bahan. Buka halaman Pesanan, lalu tekan Batalkan dan pilih alasannya.",
    links: [{ label: "Buka halaman Pesanan", to: "/orders" }],
  },
  {
    id: "kendala",
    question: "Bahan rusak / tidak sesuai",
    keywords: ["rusak", "cacat", "tidak sesuai", "ga sesuai", "gak sesuai", "salah kirim", "refund", "retur", "komplain", "kembalikan"],
    answer:
      "Jangan tekan Konfirmasi Pesanan Diterima dulu. Foto kondisi bahannya, lalu hubungi kami lewat email dengan menyertakan ID pesanan.",
    email: true,
  },
  {
    id: "minimal",
    question: "Minimal order & stok",
    keywords: ["minimal", "minimum", "min order", "stok"],
    answer:
      "Minimal order dan stok tiap bahan berbeda, dan keduanya tertulis di halaman detail bahan.",
    links: [{ label: "Lihat semua bahan", to: "/#semua-bahan" }],
  },
  {
    id: "dampak",
    question: "Dampak lingkungan",
    keywords: ["limbah", "emisi", "lingkungan", "eco", "dampak"],
    answer:
      "Setiap pembelian menghitung berat limbah yang terselamatkan. Totalnya ada di halaman Pesanan. Angkanya perkiraan, bukan hasil audit resmi.",
    links: [{ label: "Lihat pesanan", to: "/orders" }],
  },
  {
    id: "akun",
    question: "Akun & masuk",
    keywords: ["akun", "login", "masuk", "daftar", "register", "password", "kata sandi"],
    answer:
      "Kamu bisa masuk atau membuat akun baru di halaman berikut. Jangan pernah membagikan kata sandimu, termasuk di chat ini.",
    links: [
      { label: "Masuk", to: "/login" },
      { label: "Daftar", to: "/register" },
    ],
  },
  {
    id: "kontak",
    question: "Hubungi kami",
    keywords: ["kontak", "hubungi", "email", "admin", "cs", "customer service", "orang asli", "manusia"],
    answer: "Kamu bisa menghubungi tim SisaJadi lewat email.",
    email: true,
  },
  {
    id: "lokasi",
    question: "Lokasi mitra",
    keywords: ["lokasi", "alamat", "dimana", "di mana", "daerah", "banjarmasin"],
    answer:
      "Saat ini bahan berasal dari mitra di Banjarmasin. Gunakan filter Semua Lokasi di Beranda untuk memilih kecamatan.",
    links: [{ label: "Lihat semua bahan", to: "/#semua-bahan" }],
  },
  {
    id: "terima-kasih",
    keywords: ["makasih", "terima kasih", "terimakasih", "thanks", "thank you"],
    answer: "Sama-sama! Senang bisa membantu.",
  },
  {
    id: "salam",
    keywords: ["halo", "hai", "hi", "hello", "pagi", "siang", "sore", "malam", "assalamualaikum", "permisi"],
    answer: "Halo! Mau tanya soal apa? Ketik saja, atau pilih salah satu di bawah.",
    showQuick: true,
  },
];

export const QUICK_QUESTIONS = ASSISTANT_TOPICS.filter((topic) => topic.quick).map(
  (topic) => topic.question
);

export const WELCOME_MESSAGE = {
  text: "Halo, aku Asisten SisaJadi. Aku menjawab otomatis soal belanja, pengiriman, pembayaran, dan pesanan. Kamu juga bisa menanyakan bahan, misalnya “ada kain denim?”",
  showQuick: true,
};

const ORDER_ID_PATTERN = /ord-\d{8}-\d{3}/i;
const AVAILABILITY_WORDS = ["ada", "cari", "punya", "stok", "butuh"];
const GENERIC_WORDS = ["sisa", "potongan", "jahitan", "campuran", "bahan", "bening", "percetakan", "konveksi"];

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\bjeans?\b/g, "denim")
    .replace(/\bacrylic\b/g, "akrilik")
    .replace(/\s+/g, " ")
    .trim();

// Kata pendek harus sama persis ("va" tidak cocok dengan "variasi"),
// kata panjang boleh berimbuhan ("kirim" cocok dengan "pengiriman")
const hasKeyword = (text, words, keyword) =>
  keyword.length <= 4 && !keyword.includes(" ")
    ? words.includes(keyword)
    : text.includes(keyword);

const findTopic = (text, words) => {
  let best = null;
  let bestScore = 0;
  ASSISTANT_TOPICS.forEach((topic) => {
    const score = topic.keywords
      .filter((keyword) => hasKeyword(text, words, keyword))
      .reduce((sum, keyword) => sum + keyword.length, 0);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  });
  return best;
};

const findMaterials = (words, materials) => {
  const scored = materials
    .map((material) => {
      const names = normalize(`${material.name} ${material.category}`)
        .split(" ")
        .filter((word) => word.length > 2 && !GENERIC_WORDS.includes(word));
      const score = new Set(words.filter((word) => names.includes(word))).size;
      return { material, score };
    })
    .filter((item) => item.score > 0);
  const top = Math.max(0, ...scored.map((item) => item.score));
  return scored.filter((item) => item.score === top).map((item) => item.material);
};

export function getAssistantReply(input, { orders = [], materials = [] } = {}) {
  // 1. ID pesanan
  const orderId = input.match(ORDER_ID_PATTERN)?.[0].toUpperCase();
  if (orderId) {
    const order = orders.find((item) => item.id === orderId);
    if (!order) {
      return {
        text: `Pesanan ${orderId} tidak ditemukan. Coba cek lagi ID-nya di halaman Pesanan.`,
        links: [{ label: "Buka halaman Pesanan", to: "/orders" }],
      };
    }
    return {
      text: `Status pesanan ${order.id}: ${getStatusLabel(order)}.${
        order.no_resi ? `\nNomor resi: ${order.no_resi}` : ""
      }`,
      links: [{ label: "Lihat detail pesanan", to: `/orders/${order.id}` }],
    };
  }

  const text = normalize(input);
  const words = text.split(" ");
  const topic = findTopic(text, words);
  const found = findMaterials(words, materials);
  const asksAvailability = AVAILABILITY_WORDS.some((word) => words.includes(word));

  // 2. Bahan di katalog
  if (found.length > 0 && (!topic || asksAvailability)) {
    const shown = found.slice(0, 3);
    return {
      text: `Ada ${found.length} bahan yang cocok${
        found.length > shown.length ? `, ini ${shown.length} di antaranya` : ""
      }:`,
      materials: shown.map((material) => ({
        id: material.id,
        name: material.name,
        image: material.image,
        price: `${formatRupiah(material.price)}/${material.unit}`,
        location: formatLocation(material),
      })),
    };
  }

  // 3. Topik umum
  if (topic) {
    return {
      text: topic.answer,
      links: topic.links,
      email: topic.email,
      showQuick: topic.showQuick,
    };
  }

  // 4. Tidak paham
  return {
    text: "Maaf, aku belum paham pertanyaannya. Coba kata lain, pilih topik di bawah, atau hubungi kami lewat email.",
    email: true,
    showQuick: true,
  };
}
