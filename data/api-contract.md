# Kontrak API SisaJadi

Dipakai bersama oleh `backend`, `frontend`, dan `sisajadi-mobile`. Nama field di sini sama persis dengan yang dibaca kode frontend, termasuk huruf besar-kecilnya.

**Base URL lokal:** `http://localhost:5000/api/v1`

## Urutan pengerjaan yang disarankan

1. Skema database, seeder, dan `GET /health`
2. Auth (`register`, `login`, `profile`), karena frontend sudah siap memakainya
3. Kategori, mitra, bahan, dan upload foto
4. Pesanan
5. Chat dan Socket.io

## 1. Aturan umum

**Respons berhasil**

```json
{
  "success": true,
  "message": "Daftar bahan sisa berhasil dimuat",
  "data": [],
  "meta": { "page": 1, "limit": 12, "total_items": 48 }
}
```

`meta` hanya ada di endpoint berhalaman.

**Respons gagal.** Isi `message` ditampilkan langsung ke pengguna, jadi tulis dalam bahasa Indonesia yang jelas.

```json
{ "success": false, "message": "Email sudah terdaftar. Silakan masuk.", "data": null }
```

| Kode | Dipakai saat |
| --- | --- |
| 200 / 201 | Berhasil / data baru dibuat |
| 400 | Input tidak valid |
| 401 | Token tidak ada, salah, atau kedaluwarsa. Frontend otomatis menghapus sesi |
| 403 | Role salah, atau data milik orang lain |
| 404 | Data tidak ditemukan |
| 409 | Bentrok, misalnya email sudah dipakai atau stok tidak cukup |

- Endpoint yang butuh login memakai header `Authorization: Bearer <token>`.
- Harga, stok, dan berat berupa `number`, bukan string. Field kosong dikirim `null`.
- Tanggal memakai ISO 8601 UTC, contoh `2026-12-29T02:30:00.000Z`.
- Field bahan memakai camelCase (`minimumOrder`), field pesanan memakai snake_case (`no_resi`). Ini mengikuti kode frontend yang sudah jadi, jangan diseragamkan.

## 2. Auth

### POST `/auth/register`

```json
{
  "name": "Kinaya Arsara",
  "email": "kinaya@example.com",
  "password": "minimal6",
  "role": "buyer",
  "phone": "081234567890",
  "city": "Banjarmasin"
}
```

- `role` hanya boleh `buyer` atau `seller`. Jika `seller`, ada tambahan `"storeName"`.
- `password` minimal 6 karakter dan disimpan sebagai hash (bcrypt).

### POST `/auth/login`

```json
{ "email": "kinaya@example.com", "password": "minimal6" }
```

**Respons `register` dan `login` sama:**

```json
{
  "success": true,
  "message": "Berhasil masuk",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": 1,
      "name": "Kinaya Arsara",
      "email": "kinaya@example.com",
      "phone": "081234567890",
      "city": "Banjarmasin",
      "role": "buyer",
      "storeName": null
    }
  }
}
```

Jangan pernah mengirim `password` atau hash-nya. Jika login gagal, pakai pesan yang sama untuk email salah dan kata sandi salah.

### GET `/auth/profile` (login)

Mengembalikan `data.user` seperti di atas. Dipanggil setiap halaman dibuka.

### PUT `/auth/profile` (login)

Isi: `name`, `email`, `phone`, `city`, dan `storeName` untuk mitra. `role` tidak boleh diubah. Respons: `data.user` terbaru.

## 3. Kategori dan mitra

### GET `/categories`

```json
{ "success": true, "message": "OK", "data": [{ "id": 1, "name": "Kain Konveksi", "slug": "kain-konveksi" }] }
```

Isi seeder: Kain Konveksi, Kertas Percetakan, Akrilik, Kayu, Logam.

### GET `/sellers/:id`

`id` mitra sama dengan `users.id`. Dipakai halaman etalase.

```json
{
  "success": true,
  "message": "OK",
  "data": {
    "id": 2,
    "name": "Konveksi Maju Jaya",
    "type": "Konveksi dan Sisa Produksi",
    "description": "Mitra konveksi yang menyediakan bahan sisa produksi.",
    "verified": false,
    "kelurahan": "Pelambuan",
    "kecamatan": "Banjarmasin Barat",
    "city": "Banjarmasin"
  }
}
```

`name` diisi dari `store_name`. Jangan kirim email atau nomor telepon di sini, karena endpoint ini publik.

## 4. Bahan sisa

### Bentuk data bahan

```json
{
  "id": 3,
  "sellerId": 2,
  "sellerName": "Konveksi Maju Jaya",
  "name": "Potongan Akrilik Bening 3mm",
  "category": "Akrilik",
  "condition": "Kondisi Baik",
  "conditionLabel": "Potongan Rapi",
  "price": 85000,
  "unit": "kg",
  "weightPerUnitKg": 1,
  "minimumOrder": 1,
  "stock": 15,
  "wasteSaved": 15,
  "location": "Pelambuan",
  "kelurahan": "Pelambuan",
  "kecamatan": "Banjarmasin Barat",
  "description": "Sisa potongan akrilik bening.",
  "specifications": { "jenisBahan": "Akrilik", "ketebalan": "3 mm", "warna": "Bening" },
  "image": "https://contoh.com/akrilik-1.jpg",
  "images": ["https://contoh.com/akrilik-1.jpg", "https://contoh.com/akrilik-2.jpg"],
  "status": "available",
  "createdAt": "2026-12-29T02:30:00.000Z"
}
```

| Field | Nilai yang dipakai frontend |
| --- | --- |
| `condition` | `Kondisi Sangat Baik`, `Kondisi Baik`, `Kondisi Campuran` |
| `conditionLabel` | `Potongan Rapi`, `Potongan Kecil`, `Perca Kecil`, `Roll Sisa`, `Sisa Percetakan` |
| `unit` | `kg`, `lembar`, `roll`, `meter`, `bundle` |
| `status` | `available` atau `habis` |
| `weightPerUnitKg` | Berat 1 satuan dalam kg. Jika `unit` = `kg`, isinya 1 |
| `wasteSaved` | `stock` × `weightPerUnitKg`, dihitung server |
| `image` | Foto pertama dari `images` |
| `specifications` | Boleh `null`. Kunci: `jenisBahan`, `gramasi`, `ketebalan`, `ukuran`, `bentuk`, `warna`, `kondisi`, `pemanfaatan` |

### Endpoint

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/materials` | Publik | Daftar bahan |
| GET | `/materials/:id` | Publik | Satu bahan |
| POST | `/materials` | Mitra | Tambah bahan |
| PUT | `/materials/:id` | Mitra pemilik | Ubah sebagian atau semua field |
| DELETE | `/materials/:id` | Mitra pemilik | Hapus dari katalog |

**Query `GET /materials`** (semua opsional): `q`, `category`, `condition`, `kecamatan`, `minOrder` (tampilkan bahan dengan `minimumOrder` ≤ nilai ini), `sellerId`, `page`, `limit`.

- Tanpa `sellerId`, kirim hanya bahan dengan `status` = `available` dan `stock` > 0.
- Dengan `sellerId` milik mitra yang sedang login, kirim semua termasuk yang habis.

**Isi `POST` dan `PUT`:** `name`, `category`, `condition`, `conditionLabel`, `price`, `unit`, `weightPerUnitKg`, `minimumOrder`, `stock`, `description`, `images` (1 sampai 5 URL), `status`.

- `sellerId`, `sellerName`, dan lokasi diambil dari akun yang login. Abaikan jika dikirim dari frontend.
- Tolak jika `price` ≤ 0, `stock` < 0, atau `minimumOrder` > `stock` (kecuali stok 0).
- Hapus cukup ditandai (`deleted_at`), karena bahan bisa masih tercatat di pesanan lama.

### POST `/uploads` (login)

`multipart/form-data`, field `image`, JPG/PNG/WebP maksimal 5 MB. Periksa tipe file di server.

```json
{ "success": true, "message": "Foto terunggah", "data": { "url": "https://contoh.com/foto.jpg" } }
```

## 5. Pesanan

### Status

```text
pending_payment → confirmed → preparing → shipped → completed
       └──────────────┴────────────┴──→ cancelled
```

| Dari | Ke | Siapa | Catatan |
| --- | --- | --- | --- |
| `pending_payment` | `confirmed` | Sistem pembayaran | Lihat bagian 8 |
| `confirmed` | `preparing` | Mitra | Tombol "Terima & Siapkan" |
| `preparing` | `shipped` | Mitra | `no_resi` wajib, kecuali Pick-up |
| `shipped` | `completed` | Pembeli | Tombol "Pesanan Diterima" |
| `pending_payment`, `confirmed` | `cancelled` | Pembeli | `alasan_batal` wajib |
| `confirmed`, `preparing` | `cancelled` | Mitra | `alasan_batal` wajib |

Perubahan lain ditolak dengan 400. Status "Kedaluwarsa" tidak disimpan: frontend menampilkannya sendiri jika `pending_payment` sudah melewati `batas_bayar`.

### Kurir

| `kurir_id` | `kurir` (disimpan dan dikirim balik) | `ongkir` |
| --- | --- | --- |
| `pickup` | `Ambil di Tempat / Pick-up` | 0 |
| `local_instant` | `Kurir Lokal Instan` | 25000 |
| `cargo` | `Kargo Ekonomis` | 15000 |

Teks `Pick-up` jangan diubah, karena frontend mengenali pesanan ambil sendiri dari kata itu.

### POST `/orders` (pembeli)

```json
{
  "kurir_id": "local_instant",
  "metode_pembayaran": "QRIS",
  "alamat": {
    "penerima": "Kinaya Arsara",
    "telepon": "0812-3456-7890",
    "alamat_lengkap": "Jl. Melati No.123, Banjarmasin"
  },
  "items": [
    { "material_id": 3, "qty": 4, "offer_id": null }
  ]
}
```

- `metode_pembayaran`: `QRIS` atau `Virtual Account`.
- **Harga, ongkir, dan total dihitung server.** Jangan memakai harga dari frontend, karena bisa diubah pengguna.
- `offer_id` diisi ID pesan penawaran jika barang berasal dari hasil nego. Server memastikan penawaran itu `accepted`, milik pembeli yang sama, dan belum pernah dipakai, lalu memakai harga dan jumlahnya.
- Cek stok dan minimal order, lalu kurangi stok dalam satu transaksi database. Jika stok kurang, balas 409.
- `batas_bayar` = 24 jam setelah pesanan dibuat. Kembalikan stok jika lewat batas tanpa dibayar.

### Bentuk data pesanan

```json
{
  "id": "ORD-20261229-421",
  "pembeli": { "id": 1, "name": "Kinaya Arsara" },
  "created_at": "2026-12-29T02:30:00.000Z",
  "status": "pending_payment",
  "metode_pembayaran": "QRIS",
  "batas_bayar": "2026-12-30T02:30:00.000Z",
  "kurir": "Kurir Lokal Instan",
  "no_resi": null,
  "alamat": {
    "penerima": "Kinaya Arsara",
    "telepon": "0812-3456-7890",
    "alamat_lengkap": "Jl. Melati No.123, Banjarmasin"
  },
  "items": [
    {
      "id": 1,
      "material_id": 3,
      "seller_id": 2,
      "seller_name": "Konveksi Maju Jaya",
      "seller_verified": false,
      "seller_city": "Pelambuan, Banjarmasin Barat",
      "nama_bahan": "Potongan Akrilik Bening 3mm",
      "kategori": "Akrilik",
      "harga": 70000,
      "satuan": "kg",
      "qty": 4,
      "berat_per_unit_kg": 1,
      "foto": "https://contoh.com/akrilik-1.jpg",
      "nego": true
    }
  ],
  "subtotal": 280000,
  "ongkir": 25000,
  "total_bayar": 305000,
  "total_berat_kg": 4
}
```

ID memakai format `ORD-YYYYMMDD-NNN` (3 angka) dan harus unik. Nama, harga, dan foto di `items` disalin saat pesanan dibuat, supaya riwayat tidak berubah ketika mitra mengedit bahannya.

### Endpoint lain

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/orders` | Login | Pembeli: pesanan miliknya. Mitra: pesanan berisi bahannya, `items` hanya bagian mitra itu. Terbaru di atas |
| GET | `/orders/:id` | Pembeli atau mitra terkait | Orang lain mendapat 404 |
| PATCH | `/orders/:id/status` | Sesuai tabel status | Respons: data pesanan terbaru |

```json
{ "status": "shipped", "no_resi": "KRG-1234567890" }
```

**Pembatalan**

```json
{ "status": "cancelled", "alasan_batal": "Tidak jadi membeli" }
```

Server mengembalikan stok, lalu menambahkan field ini ke data pesanan:

| Field | Isi |
| --- | --- |
| `dibatalkan_oleh` | `buyer` atau `seller`, ditentukan dari token |
| `alasan_batal` | Teks alasan |
| `dibatalkan_pada` | Waktu pembatalan |
| `sudah_dibayar` | `true` jika pesanan sudah dibayar saat dibatalkan |

Pesanan yang dibatalkan tidak dihitung di pendapatan dan eco-impact.

## 6. Chat dan negosiasi

Satu percakapan untuk setiap pasangan pembeli dan mitra. ID-nya `<id pembeli>-<id mitra>`, contoh `1-2`.

### GET `/chats` (login)

Semua percakapan milik pengguna, terbaru di atas.

```json
{
  "success": true,
  "message": "OK",
  "data": [
    {
      "id": "1-2",
      "buyer": { "id": 1, "name": "Kinaya Arsara" },
      "seller": { "id": 2, "name": "Konveksi Maju Jaya" },
      "material": {
        "id": 3,
        "name": "Potongan Akrilik Bening 3mm",
        "price": 85000,
        "unit": "kg",
        "stock": 15,
        "minimumOrder": 1,
        "image": "https://contoh.com/akrilik-1.jpg"
      },
      "unread": { "buyer": 0, "seller": 1 },
      "messages": [
        { "id": "a1", "from": "buyer", "type": "text", "text": "Bisa nego?", "at": "2026-12-29T02:30:00.000Z" },
        { "id": "a2", "from": "seller", "type": "image", "image": "https://contoh.com/foto.jpg", "at": "2026-12-29T02:31:00.000Z" },
        {
          "id": "a3",
          "from": "buyer",
          "type": "offer",
          "offer": {
            "qty": 4,
            "price": 70000,
            "unit": "kg",
            "materialId": 3,
            "materialName": "Potongan Akrilik Bening 3mm",
            "status": "pending"
          },
          "at": "2026-12-29T02:32:00.000Z"
        }
      ]
    }
  ]
}
```

- `material` adalah bahan terakhir yang dibahas, boleh `null`.
- `offer.price` adalah harga **per satuan**, bukan total.
- `offer.status`: `pending`, `accepted`, `rejected`.

### PATCH `/chats/:id/read` (login)

Mengosongkan `unread` untuk sisi pengguna yang login.

### Socket.io

Server berjalan di alamat yang sama dengan API, tanpa `/api/v1`. Token dikirim lewat `socket.handshake.auth.token`. Tolak koneksi jika token tidak valid.

| Event | Isi |
| --- | --- |
| `chat:message` | `{ conversation: { id, buyer, seller, material }, message }` |
| `chat:offer` | `{ conversationId, messageId, status }` |

Kedua event dipakai dua arah dengan isi yang sama: frontend mengirim, server menyimpan, lalu meneruskan ke pembeli dan mitra di percakapan itu.

- Masukkan setiap pengguna ke room `user:<id>` saat tersambung, lalu kirim hanya ke room pembeli dan mitra terkait. Jangan `io.emit` ke semua orang.
- `message.id` dibuat frontend. Simpan apa adanya, dan abaikan jika ID itu sudah ada.
- Pengirim, `from`, dan nama ditentukan dari token, bukan dari isi pesan.
- Penawaran hanya boleh dijawab pihak yang **tidak** mengirimnya, dan hanya selama masih `pending`.

## 7. Tabel database

| Tabel | Kolom utama |
| --- | --- |
| `users` | id, name, email (unik), password_hash, role, phone, city, store_name, store_type, description, verified, kelurahan, kecamatan, created_at |
| `categories` | id, name, slug |
| `materials` | id, seller_id, category_id, name, condition, condition_label, price, unit, weight_per_unit_kg, minimum_order, stock, description, specifications (JSON), status, created_at, deleted_at |
| `material_images` | id, material_id, url, sort_order |
| `orders` | id, buyer_id, status, metode_pembayaran, batas_bayar, kurir, no_resi, penerima, telepon, alamat_lengkap, subtotal, ongkir, total_bayar, total_berat_kg, dibatalkan_oleh, alasan_batal, dibatalkan_pada, sudah_dibayar, created_at |
| `order_items` | id, order_id, material_id, seller_id, offer_id (unik, boleh null), nama_bahan, kategori, harga, satuan, qty, berat_per_unit_kg, foto |
| `messages` | id, buyer_id, seller_id, material_id, sender_role, type, text, image_url, offer_qty, offer_price, offer_status, read_at, created_at |

`condition` adalah kata khusus di MySQL, jadi tulis dengan backtick atau ganti nama kolomnya menjadi `item_condition`. Harga disimpan sebagai INT, sedangkan stok, qty, dan berat sebagai DECIMAL(10,2). Pastikan DECIMAL dikirim sebagai `number`, karena driver MySQL biasanya mengembalikannya sebagai string.

## 8. Perlu diputuskan tim

1. **Pembayaran.** Belum ada payment gateway. Usulan untuk demo: `POST /orders/:id/pay` (pembeli) yang mengubah status menjadi `confirmed`, diberi label simulasi.
2. **Satu checkout berisi beberapa mitra.** Saat ini menjadi satu pesanan dengan satu status, sehingga perubahan dari satu mitra berlaku untuk semua. Usulan: pecah menjadi satu pesanan per mitra. Tentukan juga apakah ongkir dihitung sekali atau per mitra.
3. **Lokasi mitra.** Form daftar baru meminta kota. Kelurahan dan kecamatan perlu ditambahkan supaya bahan mitra baru ikut di filter lokasi.

## 9. Menyambungkan ke frontend

Salin `frontend/.env.example` menjadi `frontend/.env`, lalu jalankan ulang `npm run dev`. Mode demo mati otomatis.

| Bagian | Kondisi di frontend |
| --- | --- |
| Auth dan profil | Siap, langsung memakai API |
| Socket.io chat | Siap. Riwayat dari `GET /chats` belum dipanggil |
| Bahan, mitra, kategori, upload | Masih data contoh, di `services/materialService.js` |
| Keranjang dan pesanan | Masih data contoh, di `context/CartContext.jsx` |

Backend perlu mengizinkan CORS dari `CLIENT_URL` (`http://localhost:5173`).
