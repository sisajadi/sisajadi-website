import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Search,
  Package,
  Store,
  Leaf,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import CancelOrderModal from '../../components/orders/CancelOrderModal';
import { formatDate, formatRupiah, formatUnit } from '../../utils/formatters';
import {
  ORDER_STATUS_CONFIG,
  canBuyerCancel,
  getStatusKey,
  getStatusLabel,
  isOrderExpired,
} from '../../utils/orderStatus';

const STATUS_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'pending_payment', label: 'Belum Bayar' },
  { key: 'processing', label: 'Diproses' },
  { key: 'shipped', label: 'Dikirim' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
];

const matchesTab = (order, tab) => {
  if (tab === 'all') return true;
  if (tab === 'processing')
    return order.status === 'confirmed' || order.status === 'preparing';
  if (tab === 'pending_payment')
    return order.status === 'pending_payment' && !isOrderExpired(order);
  return order.status === tab;
};

export default function OrderHistoryPage() {
  const { orders, confirmOrderReceived } = useCart();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmOrderId, setConfirmOrderId] = useState(null);
  const [orderToCancel, setOrderToCancel] = useState(null);

  // Hitung total limbah terselamatkan dari pesanan yang sudah dibayar / selesai
  const totalSavedWeight = useMemo(() => {
    return orders
      .filter(
        (ord) => ord.status !== 'pending_payment' && ord.status !== 'cancelled',
      )
      .reduce((sum, ord) => sum + (ord.total_berat_kg || 0), 0);
  }, [orders]);

  // Filter daftar pesanan berdasarkan tab status dan pencarian
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (!matchesTab(order, activeTab)) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(q);
      const matchItem = order.items?.some(
        (item) =>
          item.nama_bahan.toLowerCase().includes(q) ||
          item.seller_name.toLowerCase().includes(q),
      );

      return matchId || matchItem;
    });
  }, [orders, activeTab, searchQuery]);

  return (
    <div>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500">
          <Link
            to="/"
            className="hover:text-forest transition-colors flex items-center"
          >
            <Home className="h-4 w-4" />
          </Link>
          <ChevronRight className="h-4 w-4 text-slate-400" />
          <span className="font-semibold text-slate-800">Riwayat Pesanan</span>
        </nav>

        {/* Header & Banner Eco-Impact */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Daftar Pesanan Saya
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Pantau status pengiriman bahan sisa dan catatan kontribusi
              lingkunganmu.
            </p>
          </div>

          <div className="rounded-xl bg-[#EAF4EE] border border-forest/15 px-4 py-3 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-forest text-white flex items-center justify-center flex-shrink-0">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-forest/80 uppercase tracking-wide">
                Total Eco-Impact
              </span>
              <span className="text-base font-extrabold text-forest">
                {formatUnit(totalSavedWeight, 'kg')} Limbah Terselamatkan
              </span>
            </div>
          </div>
        </div>

        {/* Filter Status & Pencarian */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Tab Status */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {STATUS_TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                const count = orders.filter((o) =>
                  matchesTab(o, tab.key),
                ).length;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-forest text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {tab.label}
                    {count > 0 && (
                      <span
                        className={`ml-1.5 rounded-full px-1.5 text-[11px] ${
                          isActive ? 'bg-white/20' : 'bg-white text-slate-500'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Input Pencarian */}
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ID pesanan atau bahan..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-forest"
              />
            </div>
          </div>
        </div>

        {/* Daftar Kartu Pesanan */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-sm">
            <div className="mx-auto h-14 w-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">
              Belum Ada Pesanan
            </h3>
            <p className="text-sm text-slate-500 mb-5">
              Tidak ada transaksi yang sesuai dengan filter saat ini.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-forest text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#144029] transition-colors"
            >
              Mulai Belanja Bahan Sisa
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusInfo =
                ORDER_STATUS_CONFIG[getStatusKey(order)] ||
                ORDER_STATUS_CONFIG.pending_payment;
              const StatusIcon = statusInfo.icon;
              const firstItem = order.items?.[0];
              const extraItemsCount = (order.items?.length || 1) - 1;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm hover:border-forest/30 transition-all"
                >
                  {/* Baris Atas: ID Pesanan, Tanggal & Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                        <Package className="h-4 w-4 text-forest" />
                        {order.id}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500">
                        {formatDate(order.created_at)}
                      </span>
                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <span className="text-slate-500 hidden sm:inline">
                        {order.kurir}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {getStatusLabel(order)}
                    </span>
                  </div>

                  {/* Baris Tengah: Preview Produk & Ringkasan Nominal */}
                  <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {firstItem && (
                      <div className="flex items-start gap-4">
                        <img
                          src={firstItem.foto}
                          alt={firstItem.nama_bahan}
                          className="h-16 w-20 rounded-xl object-cover border border-slate-200 flex-shrink-0 bg-slate-100 text-[0px]"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                            <Store className="h-3.5 w-3.5" />
                            <span>{firstItem.seller_name}</span>
                          </div>
                          <h3 className="font-bold text-slate-800 text-sm sm:text-base mt-0.5">
                            {firstItem.nama_bahan}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {firstItem.qty} {firstItem.satuan} ×{' '}
                            {formatRupiah(firstItem.harga)}
                            {extraItemsCount > 0 && (
                              <span className="ml-2 font-semibold text-forest">
                                (+{extraItemsCount} produk lainnya)
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Total Bayar & Eco-Impact */}
                    <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 flex sm:flex-col justify-between items-center sm:items-end">
                      <div>
                        <span className="block text-xs text-slate-500">
                          Total Pembayaran
                        </span>
                        <span className="text-lg font-extrabold text-forest">
                          {formatRupiah(order.total_bayar)}
                        </span>
                      </div>
                      {order.status !== 'cancelled' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest bg-[#EAF4EE] px-2.5 py-0.5 rounded-full mt-1">
                          <Leaf className="h-3 w-3" />
                          {formatUnit(order.total_berat_kg, 'kg')} terselamatkan
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Baris Bawah: Tombol Aksi */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                    {canBuyerCancel(order) && (
                      <button
                        type="button"
                        onClick={() => setOrderToCancel(order)}
                        className="px-4 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs sm:text-sm font-bold transition-colors"
                      >
                        Batalkan
                      </button>
                    )}

                    {order.status === 'shipped' && (
                      <button
                        type="button"
                        onClick={() => setConfirmOrderId(order.id)}
                        className="px-4 py-2 rounded-xl border border-forest text-forest hover:bg-forest/5 text-xs sm:text-sm font-bold transition-colors"
                      >
                        Pesanan Diterima
                      </button>
                    )}

                    <Link
                      to={`/orders/${order.id}`}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white transition-colors ${
                        isOrderExpired(order) || order.status === 'cancelled'
                          ? 'bg-slate-500 hover:bg-slate-600'
                          : order.status === 'pending_payment'
                            ? 'bg-orange hover:bg-[#c25d1f]'
                            : 'bg-forest hover:bg-[#144029]'
                      }`}
                    >
                      <span>
                        {isOrderExpired(order) || order.status === 'cancelled'
                          ? 'Lihat Detail'
                          : order.status === 'pending_payment'
                            ? 'Bayar Sekarang'
                            : 'Lacak & Detail Pesanan'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {orderToCancel && (
        <CancelOrderModal
          order={orderToCancel}
          side="buyer"
          onClose={() => setOrderToCancel(null)}
        />
      )}

      <Modal
        open={Boolean(confirmOrderId)}
        onClose={() => setConfirmOrderId(null)}
        title="Konfirmasi Pesanan Diterima"
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOrderId(null)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                confirmOrderReceived(confirmOrderId);
                setConfirmOrderId(null);
              }}
            >
              Ya, Sudah Diterima
            </Button>
          </>
        }
      >
        Pastikan semua bahan pesanan {confirmOrderId} sudah kamu terima dan
        sesuai. Setelah dikonfirmasi, dana diteruskan ke mitra.
      </Modal>
    </div>
  );
}
