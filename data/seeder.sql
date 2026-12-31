-- SisaJadi Dummy Seeder (PostgreSQL)
-- Jalankan setelah data/schema.sql

BEGIN;

-- Users (contoh password plain untuk dokumentasi lokal: Password123!)
INSERT INTO users (name, email, password_hash, role, phone, address, city)
VALUES
  (
    'Rumah Jahit Uswah',
    'seller.tekstil@sisajadi.local',
    '$2b$10$CwTycUXWue0N6NicStup..O6T6pQ7n7J5qQ8vQ9W3xY1zA2bC3dE4',
    'seller',
    '081234567801',
    'Jl. Sultan Adam No. 12',
    'Banjarmasin'
  ),
  (
    'Percetakan Karya Mandiri',
    'seller.kertas@sisajadi.local',
    '$2b$10$CwTycUXWue0N6NicStup..O6T6pQ7n7J5qQ8vQ9W3xY1zA2bC3dE4',
    'seller',
    '081234567802',
    'Jl. Ahmad Yani KM 4.5',
    'Banjarmasin'
  ),
  (
    'Studio Kriya Nazwa',
    'buyer.kriya@sisajadi.local',
    '$2b$10$CwTycUXWue0N6NicStup..O6T6pQ7n7J5qQ8vQ9W3xY1zA2bC3dE4',
    'buyer',
    '081234567803',
    'Jl. Brigjen H. Hasan Basri',
    'Banjarmasin'
  )
ON CONFLICT (email) DO NOTHING;

-- Categories
INSERT INTO categories (name, slug, description, eco_factor)
VALUES
  ('Sisa Kain & Tekstil', 'sisa-kain-tekstil', 'Perca katun, linen, denim, dan sisa potongan konveksi', 1.800),
  ('Kertas & Karton', 'kertas-karton', 'Potongan art paper, duplex, dan sisa kemasan percetakan', 1.200),
  ('Kayu & Triplek', 'kayu-triplek', 'Potongan kayu pinus, MDF, dan sisa workshop', 1.500),
  ('Plastik & Kemasan', 'plastik-kemasan', 'Lembaran PVC, akrilik, dan sisa kemasan bersih', 2.100)
ON CONFLICT (slug) DO NOTHING;

-- Materials
INSERT INTO materials (
  seller_id, category_id, title, description, price, stock, unit, weight_per_unit_kg, condition_note, location_city, status
)
SELECT
  u.id,
  c.id,
  'Perca Katun Motif Earth Tone',
  'Sisa potongan produksi kemeja, bersih dan siap untuk totebag atau patchwork.',
  15000.00,
  25,
  'kg',
  1.000,
  'Bersih, belum dicuci, ukuran campuran',
  'Banjarmasin',
  'available'
FROM users u, categories c
WHERE u.email = 'seller.tekstil@sisajadi.local' AND c.slug = 'sisa-kain-tekstil'
  AND NOT EXISTS (SELECT 1 FROM materials WHERE title = 'Perca Katun Motif Earth Tone');

INSERT INTO materials (
  seller_id, category_id, title, description, price, stock, unit, weight_per_unit_kg, condition_note, location_city, status
)
SELECT
  u.id,
  c.id,
  'Sisa Art Carton 260gsm',
  'Potongan pinggir cetak brosur, cocok untuk hangtag, packaging kecil, dan sketsa.',
  8000.00,
  40,
  'kg',
  1.000,
  'Rapi, diikat per 5 kg',
  'Banjarmasin',
  'available'
FROM users u, categories c
WHERE u.email = 'seller.kertas@sisajadi.local' AND c.slug = 'kertas-karton'
  AND NOT EXISTS (SELECT 1 FROM materials WHERE title = 'Sisa Art Carton 260gsm');

-- Material Images
INSERT INTO material_images (material_id, image_url, is_primary)
SELECT m.id, 'https://res.cloudinary.com/demo/image/upload/sample.jpg', TRUE
FROM materials m
WHERE m.title = 'Perca Katun Motif Earth Tone'
  AND NOT EXISTS (SELECT 1 FROM material_images WHERE material_id = m.id);

-- Sample Order
INSERT INTO orders (
  order_code, buyer_id, seller_id, total_amount, shipping_address, shipping_notes,
  shipping_status, total_weight_kg, co2_saved_kg, eco_impact_score
)
SELECT
  'SJ-20261231-0001',
  b.id,
  s.id,
  30000.00,
  'Jl. Brigjen H. Hasan Basri, Banjarmasin',
  'Hubungi via chat sebelum kirim',
  'confirmed',
  2.000,
  3.600,
  72.00
FROM users b, users s
WHERE b.email = 'buyer.kriya@sisajadi.local'
  AND s.email = 'seller.tekstil@sisajadi.local'
  AND NOT EXISTS (SELECT 1 FROM orders WHERE order_code = 'SJ-20261231-0001');

INSERT INTO order_items (order_id, material_id, quantity, unit_price, subtotal)
SELECT o.id, m.id, 2, 15000.00, 30000.00
FROM orders o, materials m
WHERE o.order_code = 'SJ-20261231-0001'
  AND m.title = 'Perca Katun Motif Earth Tone'
  AND NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = o.id AND material_id = m.id);

-- Sample Chat Message
INSERT INTO messages (sender_id, receiver_id, material_id, body, offer_price, is_read)
SELECT b.id, s.id, m.id, 'Halo kak, kalau ambil 10 kg bisa nego di 13.000/kg?', 13000.00, FALSE
FROM users b, users s, materials m
WHERE b.email = 'buyer.kriya@sisajadi.local'
  AND s.email = 'seller.tekstil@sisajadi.local'
  AND m.title = 'Perca Katun Motif Earth Tone'
  AND NOT EXISTS (SELECT 1 FROM messages WHERE body LIKE 'Halo kak, kalau ambil 10 kg%');

COMMIT;
