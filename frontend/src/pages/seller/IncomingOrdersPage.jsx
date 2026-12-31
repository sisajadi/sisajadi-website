import { useState } from "react";
import { CheckCircle2, ClipboardList, MapPin, PackageCheck, Truck } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import CancelOrderModal from "../../components/orders/CancelOrderModal";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { formatDateTime, formatRupiah, formatUnit } from "../../utils/formatters";
import {
  ORDER_STATUS_CONFIG,
  canSellerCancel,
  getStatusKey,
  getStatusLabel,
  isPickupOrder,
} from "../../utils/orderStatus";
import { getSellerId, getSellerOrders } from "../../utils/seller";

const TABS = [
  { key: "confirmed", label: "Pesanan Baru" },
  { key: "preparing", label: "Disiapkan" },
  { key: "shipped", label: "Dikirim / Siap Diambil" },
  { key: "completed", label: "Selesai" },
  { key: "pending_payment", label: "Belum Dibayar" },
  { key: "cancelled", label: "Dibatalkan" },
];

export default function IncomingOrdersPage() {
  const { user } = useAuth();
  const { allOrders, updateOrderStatus } = useCart();
  const [tab, setTab] = useState("confirmed");
  const [shipping, setShipping] = useState(null);
  const [resi, setResi] = useState("");
  const [orderToCancel, setOrderToCancel] = useState(null);

  const orders = getSellerOrders(allOrders, getSellerId(user));
  const inTab = (key) => orders.filter((order) => getStatusKey(order) === key);
  const shown = inTab(tab);

  const handleShip = (event) => {
    event.preventDefault();
    updateOrderStatus(shipping.id, "shipped", { no_resi: resi.trim() });
    setShipping(null);
    setResi("");
  };

  const renderAction = (order) => {
    if (order.status === "confirmed") {
      return (
        <Button onClick={() => updateOrderStatus(order.id, "preparing")}>
          <CheckCircle2 size={18} /> Terima & Siapkan
        </Button>
      );
    }
    if (order.status === "preparing") {
      return isPickupOrder(order) ? (
        <Button onClick={() => updateOrderStatus(order.id, "shipped")}>
          <PackageCheck size={18} /> Tandai Siap Diambil
        </Button>
      ) : (
        <Button onClick={() => setShipping(order)}>
          <Truck size={18} /> Input Resi & Kirim
        </Button>
      );
    }
    const note = {
      pending_payment: "Menunggu pembeli membayar",
      shipped: "Menunggu konfirmasi pembeli",
      completed: "Pesanan selesai",
      cancelled: `Dibatalkan ${order.dibatalkan_oleh === "seller" ? "olehmu" : "pembeli"}: ${order.alasan_batal || "-"}`,
    }[order.status];
    return <p className="text-sm text-slate-500">{note}</p>;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">Pesanan Masuk</h1>
        <p className="mt-1 text-sm text-slate-500">Terima pesanan, siapkan bahan, lalu kirim atau tandai siap diambil.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ key, label }) => {
          const count = inTab(key).length;
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(key)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${
                active ? "border-forest bg-forest text-white" : "border-slate-200 bg-white text-slate-700 hover:border-forest"
              }`}
            >
              {label}{count > 0 && ` (${count})`}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">Belum ada pesanan di tahap ini.</p>
        </div>
      ) : (
        shown.map((order) => {
          const status = ORDER_STATUS_CONFIG[getStatusKey(order)];
          return (
            <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-bold text-slate-800">{order.pembeli?.name}</h2>
                  <p className="text-xs text-slate-500">{order.id} · {formatDateTime(order.created_at)}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${status.badgeClass}`}>
                  <status.icon size={14} /> {getStatusLabel(order)}
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <img src={item.foto} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{item.nama_bahan}</p>
                      <p className="text-xs text-slate-500">
                        {formatUnit(item.qty, item.satuan)} × {formatRupiah(item.harga)}
                        {item.nego && " (hasil nego)"}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-slate-800">{formatRupiah(item.harga * item.qty)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
                <div className="space-y-1 text-sm text-slate-600">
                  <p className="flex items-start gap-2">
                    <Truck size={16} className="mt-0.5 shrink-0 text-forest" />
                    <span>{order.kurir}{order.no_resi && ` · Resi ${order.no_resi}`}</span>
                  </p>
                  {!isPickupOrder(order) && (
                    <p className="flex items-start gap-2">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-forest" />
                      <span>{order.alamat?.penerima} ({order.alamat?.telepon}), {order.alamat?.alamat_lengkap}</span>
                    </p>
                  )}
                </div>
                <div className="ml-auto flex flex-wrap items-center justify-end gap-4">
                  <p className="text-right text-xs text-slate-500">
                    {formatUnit(order.sellerWeightKg, "kg")}
                    <span className="block text-lg font-extrabold text-forest">{formatRupiah(order.sellerTotal)}</span>
                  </p>
                  {canSellerCancel(order) && (
                    <Button
                      variant="outline"
                      className="!border-red-200 !text-red-700 hover:!bg-red-50"
                      onClick={() => setOrderToCancel(order)}
                    >
                      {order.status === "confirmed" ? "Tolak" : "Batalkan"}
                    </Button>
                  )}
                  {renderAction(order)}
                </div>
              </div>
            </article>
          );
        })
      )}

      {orderToCancel && (
        <CancelOrderModal order={orderToCancel} side="seller" onClose={() => setOrderToCancel(null)} />
      )}

      <Modal open={Boolean(shipping)} onClose={() => setShipping(null)} title="Kirim Pesanan" maxWidth="max-w-md">
        <form onSubmit={handleShip} className="space-y-4">
          <p>Pesanan {shipping?.id} untuk {shipping?.pembeli?.name}, dikirim lewat {shipping?.kurir}.</p>
          <Input label="Nomor Resi" name="resi" value={resi} onChange={(e) => setResi(e.target.value)} placeholder="Contoh: KRG-1234567890" maxLength={40} pattern=".*\S.*" title="Isi nomor resi" required autoFocus />
          <Button type="submit" className="w-full">Simpan & Kirim</Button>
        </form>
      </Modal>
    </div>
  );
}
