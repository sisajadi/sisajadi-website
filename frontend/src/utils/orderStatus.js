import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Sparkles,
  Truck,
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
  completed: {
    label: 'Selesai',
    badgeClass: 'bg-[#EAF4EE] text-forest border-forest/25',
    icon: Sparkles,
  },
};

export const getStatusLabel = (order) => {
  const config =
    ORDER_STATUS_CONFIG[order?.status] || ORDER_STATUS_CONFIG.pending_payment;
  return isPickupOrder(order) && config.pickupLabel
    ? config.pickupLabel
    : config.label;
};
