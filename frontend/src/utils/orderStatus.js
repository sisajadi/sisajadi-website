import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Sparkles,
  Timer,
  Truck,
  XCircle,
} from 'lucide-react';

// Urutan status pesanan (sesuai kolom `status` di tabel orders)
export const ORDER_STATUS_FLOW = [
  'pending_payment',
  'confirmed',
  'preparing',
  'shipped',
  'completed',
];

export const getNextStatus = (status) => {
  const index = ORDER_STATUS_FLOW.indexOf(status);
  if (index === -1 || index === ORDER_STATUS_FLOW.length - 1) return status;
  return ORDER_STATUS_FLOW[index + 1];
};

// Pesanan belum dibayar dan sudah lewat batas waktu pembayaran
export const isOrderExpired = (order) =>
  order?.status === 'pending_payment' &&
  Boolean(order.batas_bayar) &&
  new Date(order.batas_bayar).getTime() <= Date.now();

// Pembeli bisa membatalkan sebelum mitra mulai menyiapkan bahan
export const canBuyerCancel = (order) =>
  (order?.status === 'pending_payment' && !isOrderExpired(order)) ||
  order?.status === 'confirmed';

// Mitra bisa membatalkan selama bahan belum dikirim / siap diambil
export const canSellerCancel = (order) =>
  order?.status === 'confirmed' || order?.status === 'preparing';

export const getStatusKey = (order) =>
  isOrderExpired(order) ? 'expired' : order?.status;

export const isPickupOrder = (order) =>
  Boolean(order?.kurir?.toLowerCase().includes('pick-up'));

// Label & warna badge per status, dipakai halaman riwayat dan tracking
export const ORDER_STATUS_CONFIG = {
  pending_payment: {
    label: 'Menunggu Pembayaran',
    badgeClass: 'bg-orange/10 text-orange border-orange/25',
    icon: Clock,
  },
  confirmed: {
    label: 'Pembayaran Dikonfirmasi',
    badgeClass: 'bg-forest/10 text-forest border-forest/20',
    icon: CheckCircle2,
  },
  preparing: {
    label: 'Disiapkan Mitra',
    badgeClass: 'bg-forest/10 text-forest border-forest/20',
    icon: PackageCheck,
  },
  shipped: {
    label: 'Dikirim Kargo',
    pickupLabel: 'Siap Diambil',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Truck,
  },
  expired: {
    label: 'Kedaluwarsa',
    badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
    icon: Timer,
  },
  cancelled: {
    label: 'Dibatalkan',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  completed: {
    label: 'Selesai',
    badgeClass: 'bg-[#EAF4EE] text-forest border-forest/25',
    icon: Sparkles,
  },
};

export const getStatusLabel = (order) => {
  const config =
    ORDER_STATUS_CONFIG[getStatusKey(order)] ||
    ORDER_STATUS_CONFIG.pending_payment;
  return isPickupOrder(order) && config.pickupLabel
    ? config.pickupLabel
    : config.label;
};
