import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FlaskConical,
  Leaf,
  MapPin,
  PackageCheck,
  QrCode,
  ReceiptText,
  Sparkles,
  Store,
  Timer,
  Truck,
  XCircle,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import CancelOrderModal from '../../components/orders/CancelOrderModal';
import {
  formatDateTime,
  formatRupiah,
  formatUnit,
} from '../../utils/formatters';
import {
  ORDER_STATUS_CONFIG,
  ORDER_STATUS_FLOW,
  canBuyerCancel,
  getStatusKey,
  getStatusLabel,
  isOrderExpired,
  isPickupOrder,
} from '../../utils/orderStatus';

// Hitung sisa waktu bayar dalam format HH:MM:SS
const getTimeLeft = (deadline) => {
  const diff = new Date(deadline).getTime() - Date.now();
  if (!deadline || diff <= 0) return '00:00:00';
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
};

function CopyButton({ text, label, copiedKey, onCopy, idleText = 'Salin' }) {
  const copied = copiedKey === label;
  return (
    <button
      type="button"
      onClick={() => onCopy(text, label)}
      className="inline-flex items-center gap-1 rounded-lg bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest transition-colors hover:bg-forest/20"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? 'Tersalin' : idleText}
    </button>
  );
}

export default function OrderTrackingPage() {
  const { id } = useParams();
  const { orders, confirmOrderReceived, advanceOrderStatus } = useCart();
  const order = orders.find((item) => item.id === id);

  const [copiedKey, setCopiedKey] = useState('');
  const [timeLeft, setTimeLeft] = useState(() =>
    getTimeLeft(order?.batas_bayar),
  );
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const status = order?.status;

  // Hitung mundur batas waktu pembayaran
  useEffect(() => {
    if (!order?.batas_bayar || status !== 'pending_payment') return undefined;
    const tick = () => setTimeLeft(getTimeLeft(order.batas_bayar));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [order?.batas_bayar, status]);

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Clipboard tidak tersedia (misal bukan HTTPS); abaikan saja
    }
  };

  const handleConfirmReceived = () => {
    confirmOrderReceived(order.id);
    setIsConfirmOpen(false);
  };

  if (!order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
        <AlertCircle className="mb-3 h-12 w-12 text-slate-400" />
        <h1 className="mb-1 text-xl font-bold text-slate-800">
          Pesanan Tidak Ditemukan
        </h1>
        <p className="mb-5 text-sm text-slate-500">
          ID pesanan <span className="font-semibold">{id}</span> tidak ada di
          akunmu.
        </p>
        <Link
          to="/orders"
          className="text-sm font-semibold text-forest hover:underline"
        >
          Kembali ke Riwayat Pesanan
        </Link>
      </div>
    );
  }

  const isPickup = isPickupOrder(order);
  const isExpired = isOrderExpired(order);
  const isCancelled = status === 'cancelled';
  const isPaid =
    status !== 'pending_payment' && (!isCancelled || order.sudah_dibayar);
  // pending_payment = -1, confirmed = 0, ... completed = 3
  const activeStepIndex = ORDER_STATUS_FLOW.indexOf(status) - 1;
  const statusConfig =
    ORDER_STATUS_CONFIG[getStatusKey(order)] ||
    ORDER_STATUS_CONFIG.pending_payment;

  const steps = [
    {
      title: 'Pembayaran Dikonfirmasi',
      desc: 'Dana terverifikasi sistem SisaJadi',
      icon: CheckCircle2,
    },
    {
      title: 'Disiapkan Mitra',
      desc: 'Mitra menimbang & mengemas bahan',
      icon: PackageCheck,
    },
    {
      title: isPickup ? 'Siap Diambil' : 'Dikirim Kargo',
      desc: isPickup
        ? 'Ambil di workshop mitra'
        : `Dalam pengiriman via ${order.kurir}`,
      icon: Truck,
    },
    {
      title: 'Selesai',
      desc: 'Pesanan diterima & eco-impact tercatat',
      icon: Sparkles,
    },
  ];

  // Log aktivitas, terbaru di atas
  const trackingLogs = [
    isCancelled && {
      time: formatDateTime(order.dibatalkan_pada),
      title: 'Pesanan Dibatalkan',
      detail: `Dibatalkan oleh ${
        order.dibatalkan_oleh === 'seller' ? 'mitra' : 'pembeli'
      }. Alasan: ${order.alasan_batal || '-'}`,
    },
    activeStepIndex >= 3 && {
      time: 'Baru saja',
      title: 'Pesanan Selesai',
      detail: `Pembeli mengonfirmasi bahan diterima. ${formatUnit(
        order.total_berat_kg,
        'kg',
      )} limbah produksi resmi terselamatkan.`,
    },
    activeStepIndex >= 2 && {
      time: 'Hari ini, 14:20 WIB',
      title: isPickup
        ? 'Siap Diambil di Workshop Mitra'
        : `Paket Diserahkan ke ${order.kurir}`,
      detail: isPickup
        ? 'Tunjukkan ID pesanan saat mengambil bahan di lokasi mitra.'
        : `Nomor resi: ${order.no_resi || '-'}`,
    },
    activeStepIndex >= 1 && {
      time: 'Hari ini, 10:05 WIB',
      title: 'Mitra Menyiapkan Bahan Sisa',
      detail: 'Mitra sedang menimbang dan mengemas bahan.',
    },
    isPaid
      ? {
          time: formatDateTime(order.created_at),
          title: 'Pembayaran Berhasil Dikonfirmasi',
          detail: `Pembayaran via ${order.metode_pembayaran} sebesar ${formatRupiah(
            order.total_bayar,
          )} telah diterima.`,
        }
      : {
          time: formatDateTime(order.created_at),
          title: 'Menunggu Pembayaran',
          detail: isCancelled
            ? `Pesanan dibuat dengan metode ${order.metode_pembayaran}.`
            : `Selesaikan pembayaran melalui ${order.metode_pembayaran} sebelum batas waktu berakhir.`,
        },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header navigasi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Riwayat Pesanan
        </Link>
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="text-slate-500">ID Pesanan:</span>
          <span className="font-bold text-slate-800">{order.id}</span>
          <CopyButton
            text={order.id}
            label="orderId"
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
        </div>
      </div>

      {isCancelled && (
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <XCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-600" />
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                Pesanan Dibatalkan{' '}
                {order.dibatalkan_oleh === 'seller' && 'oleh Mitra'}
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Alasan: {order.alasan_batal || '-'}
              </p>
              {order.sudah_dibayar && (
                <p className="mt-0.5 text-sm text-slate-500">
                  Pembayaran {formatRupiah(order.total_bayar)} dikembalikan
                  penuh.
                </p>
              )}
            </div>
          </div>
          <Link to="/">
            <Button variant="outline">Belanja Lagi</Button>
          </Link>
        </section>
      )}

      {/* Instruksi pembayaran + countdown */}
      {isExpired && (
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Timer className="mt-0.5 h-6 w-6 flex-shrink-0 text-slate-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Batas Pembayaran Telah Berakhir
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Pesanan ini kedaluwarsa pada {formatDateTime(order.batas_bayar)}
                . Stok dikembalikan ke mitra, silakan pesan ulang bila masih
                membutuhkan bahan ini.
              </p>
            </div>
          </div>
          <Link to="/">
            <Button variant="outline">Belanja Lagi</Button>
          </Link>
        </section>
      )}

      {status === 'pending_payment' && !isExpired && (
        <section className="overflow-hidden rounded-2xl border border-orange/30 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 bg-orange px-6 py-5 text-white md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-6 w-6 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                  Menunggu Pembayaran
                </p>
                <h2 className="text-lg font-bold">
                  Selesaikan pembayaran via {order.metode_pembayaran}
                </h2>
                <p className="mt-0.5 text-xs text-white/80">
                  Batas akhir: {formatDateTime(order.batas_bayar)}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 text-center">
              <span className="block text-[11px] font-semibold text-white/80">
                Sisa Waktu Bayar
              </span>
              <span className="font-mono text-2xl font-extrabold tabular-nums">
                {timeLeft}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 p-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-500">Total Tagihan</span>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-2xl font-extrabold text-forest">
                    {formatRupiah(order.total_bayar)}
                  </span>
                  <CopyButton
                    text={String(order.total_bayar)}
                    label="nominal"
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                  />
                </div>
              </div>

              {order.metode_pembayaran === 'QRIS' ? (
                <p className="text-sm leading-relaxed text-slate-600">
                  Pindai kode QRIS dengan aplikasi m-Banking atau e-Wallet
                  (GoPay, OVO, DANA, ShopeePay). Pembayaran terverifikasi
                  otomatis dalam 1–2 menit.
                </p>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <span className="block text-xs text-slate-500">
                    Nomor Virtual Account (BCA / Mandiri / BNI)
                  </span>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold tracking-wider text-slate-800">
                      8801 0812 3456 7890
                    </span>
                    <CopyButton
                      text="8801081234567890"
                      label="va"
                      copiedKey={copiedKey}
                      onCopy={handleCopy}
                      idleText="Salin VA"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
              {order.metode_pembayaran === 'QRIS' ? (
                <>
                  <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
                    <QrCode className="h-32 w-32 text-slate-800" />
                  </div>
                  <span className="mt-2.5 text-xs font-bold text-slate-700">
                    NMID: ID1026000918273 • SisaJadi
                  </span>
                </>
              ) : (
                <>
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-forest/10 text-forest">
                    <CreditCard className="h-8 w-8" />
                  </div>
                  <span className="text-sm font-bold text-slate-800">
                    {order.metode_pembayaran}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    Verifikasi otomatis
                  </span>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stepper status 4 tahap */}
      {!isCancelled && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                Status Pelacakan Pesanan
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Dipesan pada {formatDateTime(order.created_at)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusConfig.badgeClass}`}
            >
              <statusConfig.icon className="h-3.5 w-3.5" />
              {getStatusLabel(order)}
            </span>
          </div>

          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-4 sm:gap-0">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isDone = index <= activeStepIndex;
              const isCurrent = index === activeStepIndex;
              const isLast = index === steps.length - 1;
              return (
                <li
                  key={step.title}
                  className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center"
                >
                  {/* Garis penghubung ke tahap berikutnya */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-5 top-11 -bottom-5 w-0.5 -translate-x-1/2 sm:bottom-auto sm:left-1/2 sm:top-5 sm:h-0.5 sm:w-full sm:translate-x-0 ${
                        index < activeStepIndex ? 'bg-forest' : 'bg-slate-200'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                      isDone
                        ? 'bg-forest text-white'
                        : 'border-2 border-slate-200 bg-white text-slate-400'
                    } ${isCurrent ? 'ring-4 ring-forest/15' : ''}`}
                  >
                    <StepIcon className="h-5 w-5" />
                  </div>
                  <div className="sm:mt-3 sm:px-3">
                    <h3
                      className={`text-sm font-bold ${
                        isDone ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      {step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {status === 'shipped' && (
            <div className="mt-7 flex flex-col items-start justify-between gap-3 rounded-xl bg-[#EAF4EE] p-4 sm:flex-row sm:items-center">
              <p className="text-sm font-semibold text-forest">
                {isPickup
                  ? 'Sudah mengambil bahan di workshop mitra?'
                  : 'Paket sudah sampai di alamatmu?'}
              </p>
              <Button onClick={() => setIsConfirmOpen(true)}>
                <CheckCircle2 className="h-4 w-4" />
                Konfirmasi Pesanan Diterima
              </Button>
            </div>
          )}

          {canBuyerCancel(order) && (
            <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Pesanan bisa dibatalkan sebelum mitra menyiapkan bahan.
              </p>
              <Button
                variant="outline"
                className="!border-red-200 !text-red-700 hover:!bg-red-50"
                onClick={() => setIsCancelOpen(true)}
              >
                Batalkan Pesanan
              </Button>
            </div>
          )}

          {/* Hanya muncul saat `npm run dev`, untuk demo tanpa backend */}
          {import.meta.env.DEV && status !== 'completed' && !isExpired && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-500">
              <FlaskConical className="h-4 w-4" />
              <span>Mode demo (mock data):</span>
              <button
                type="button"
                onClick={() => advanceOrderStatus(order.id)}
                className="font-semibold text-forest underline hover:text-[#15442c]"
              >
                Lanjutkan ke tahap berikutnya
              </button>
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kolom kiri: logistik & log */}
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-forest" />
                <h2 className="text-base font-bold text-slate-800">
                  Informasi Logistik & Resi
                </h2>
              </div>
              <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest">
                {order.kurir}
              </span>
            </div>

            {!isPickup && order.no_resi && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <span className="block text-xs text-slate-500">
                    Nomor Resi Pengiriman
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-800">
                    {order.no_resi}
                  </span>
                </div>
                <CopyButton
                  text={order.no_resi}
                  label="resi"
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                  idleText="Salin Resi"
                />
              </div>
            )}

            <div className="flex items-start gap-3 pt-1">
              <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-forest" />
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  {isPickup ? 'Penerima' : 'Alamat Tujuan'}
                </span>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  {order.alamat?.penerima} ({order.alamat?.telepon})
                </p>
                {isPickup ? (
                  <p className="mt-0.5 text-sm text-slate-600">
                    Diambil langsung di workshop mitra.
                  </p>
                ) : (
                  <p className="mt-0.5 text-sm text-slate-600">
                    {order.alamat?.alamat_lengkap}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-base font-bold text-slate-800">
              Log Aktivitas Pesanan
            </h2>
            <ol className="ml-2.5 space-y-5 border-l-2 border-forest/20 pl-5">
              {trackingLogs.map((log, idx) => (
                <li key={log.title} className="relative">
                  <span
                    className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white ${
                      idx === 0 ? 'bg-forest' : 'bg-slate-300'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-400">
                    {log.time}
                  </span>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-800">
                    {log.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {log.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Kolom kanan: rincian item & biaya */}
        <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ReceiptText className="h-5 w-5 text-forest" />
            <h2 className="text-base font-bold text-slate-800">
              Rincian Bahan Sisa
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {order.items?.map((item) => (
              <div key={item.id} className="flex gap-3 py-3 first:pt-0">
                <img
                  src={item.foto}
                  alt={item.nama_bahan}
                  className="h-14 w-14 flex-shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover text-[0px]"
                />
                <div className="min-w-0 flex-grow">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-forest">
                    <Store className="h-3 w-3" />
                    <span className="truncate">{item.seller_name}</span>
                  </div>
                  <h3 className="mt-0.5 truncate text-sm font-bold text-slate-800">
                    {item.nama_bahan}
                  </h3>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {item.qty} {item.satuan} × {formatRupiah(item.harga)}
                    </span>
                    <span className="font-bold text-slate-800">
                      {formatRupiah(item.harga * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {!isCancelled && (
            <div className="flex items-center gap-3 rounded-xl border border-forest/15 bg-[#EAF4EE] p-3.5">
              <Leaf className="h-5 w-5 flex-shrink-0 text-forest" />
              <p className="text-xs font-bold text-forest">
                Limbah produksi terselamatkan:{' '}
                {formatUnit(order.total_berat_kg, 'kg')}
              </p>
            </div>
          )}

          <div className="space-y-2 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal Bahan</span>
              <span className="font-semibold text-slate-800">
                {formatRupiah(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Ongkos Kirim</span>
              <span className="font-semibold text-slate-800">
                {order.ongkir === 0 ? 'Gratis' : formatRupiah(order.ongkir)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
              <span className="text-slate-800">Total Bayar</span>
              <span className="text-forest">
                {formatRupiah(order.total_bayar)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {isCancelOpen && (
        <CancelOrderModal
          order={order}
          side="buyer"
          onClose={() => setIsCancelOpen(false)}
        />
      )}

      <Modal
        open={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Konfirmasi Pesanan Diterima"
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleConfirmReceived}>Ya, Sudah Diterima</Button>
          </>
        }
      >
        Pastikan semua bahan sudah kamu terima dan sesuai pesanan. Setelah
        dikonfirmasi, dana diteruskan ke mitra dan pesanan tidak bisa dikomplain
        lagi.
      </Modal>
    </div>
  );
}
