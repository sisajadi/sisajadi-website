// ID mitra yang dipakai di katalog, pesanan, dan chat.
// Akun demo punya sellerId sendiri karena datanya sudah ada di mockSellers.
export const getSellerId = (user) => user?.sellerId ?? user?.id ?? null;

export const getStoreName = (user) =>
  user?.storeName || user?.store_name || user?.name || "Mitra Usaha";

const PAID_STATUSES = ["confirmed", "preparing", "shipped", "completed"];
export const isPaidOrder = (order) => PAID_STATUSES.includes(order.status);

// Pesanan yang memuat bahan milik mitra ini, dengan item & total bagian mitra saja
export const getSellerOrders = (orders, sellerId) =>
  orders
    .map((order) => {
      const items = order.items.filter(
        (item) => String(item.seller_id) === String(sellerId)
      );
      return {
        ...order,
        items,
        sellerTotal: items.reduce((sum, i) => sum + i.harga * i.qty, 0),
        sellerWeightKg: items.reduce(
          (sum, i) => sum + (i.berat_per_unit_kg || 1) * i.qty,
          0
        ),
      };
    })
    .filter((order) => order.items.length > 0);

// Yang masih harus dikerjakan mitra
export const needsAction = (order) =>
  order.status === "confirmed" || order.status === "preparing";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

// Total penjualan 30 hari terakhir dari hasil getSellerOrders
export const getRecentSales = (sellerOrders) =>
  sellerOrders
    .filter(
      (order) =>
        isPaidOrder(order) &&
        Date.now() - new Date(order.created_at).getTime() <= THIRTY_DAYS_MS
    )
    .reduce(
      (sum, order) => ({
        weightKg: sum.weightKg + order.sellerWeightKg,
        revenue: sum.revenue + order.sellerTotal,
      }),
      { weightKg: 0, revenue: 0 }
    );
