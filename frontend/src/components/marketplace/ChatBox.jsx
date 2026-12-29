import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, HandCoins, ImagePlus, Package, Send, ShoppingCart } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import { formatRupiah, formatUnit } from "../../utils/formatters";
import { fileToJpeg } from "../../utils/image";

const OFFER_STATUS = {
  pending: "Menunggu jawaban",
  accepted: "Disepakati",
  rejected: "Ditolak",
};
const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

function OfferCard({ message, mine, side, onRespond, onAddDeal }) {
  const { qty, price, unit, status, materialName } = message.offer;
  return (
    <div className="w-64 max-w-full rounded-2xl border border-orange/30 bg-white p-4 text-slate-800">
      <p className="flex items-center gap-2 text-xs font-bold text-orange">
        <HandCoins size={16} /> Penawaran Harga Borongan
      </p>
      {materialName && <p className="mt-2 text-sm font-semibold">{materialName}</p>}
      <p className="mt-1 text-sm">{formatUnit(qty, unit)} × {formatRupiah(price)}/{unit}</p>
      <p className="text-lg font-extrabold text-forest">{formatRupiah(qty * price)}</p>

      {status === "pending" && !mine ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="sm" variant="outline" onClick={() => onRespond(message.id, "rejected")}>Tolak</Button>
          <Button size="sm" onClick={() => onRespond(message.id, "accepted")}>Terima</Button>
        </div>
      ) : (
        <p className={`mt-2 text-xs font-semibold ${status === "accepted" ? "text-forest" : status === "rejected" ? "text-red-600" : "text-slate-500"}`}>
          {OFFER_STATUS[status]}
        </p>
      )}
      {status === "accepted" && side === "buyer" && (
        <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={() => onAddDeal(message.offer)}>
          <ShoppingCart size={16} /> Masukkan Keranjang
        </Button>
      )}
    </div>
  );
}

export default function ChatBox({ conversation, side, onBack, onSend, onRespondOffer, onAddDeal }) {
  const { material, messages } = conversation;
  const partner = side === "seller" ? conversation.buyer : conversation.seller;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offer, setOffer] = useState({ qty: "", price: "" });
  const listRef = useRef(null);

  // Selalu tampilkan pesan terbaru
  const scrollToLatest = () => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  };
  useEffect(scrollToLatest, [messages]);

  const sendText = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend({ type: "text", text });
    setDraft("");
  };

  const sendPhoto = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      onSend({ type: "image", image: await fileToJpeg(file) });
    } catch (err) {
      setError(err.message);
    }
  };

  const openOffer = () => {
    setOffer({ qty: String(material.minimumOrder || 1), price: String(material.price) });
    setOfferOpen(true);
  };

  const sendOffer = (event) => {
    event.preventDefault();
    onSend({
      type: "offer",
      offer: {
        qty: Number(offer.qty),
        price: Number(offer.price),
        unit: material.unit,
        materialId: material.id,
        materialName: material.name,
        status: "pending",
      },
    });
    setOfferOpen(false);
  };

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col" aria-label={`Chat dengan ${partner.name}`}>
      <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Kembali ke daftar chat" className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 md:hidden">
          <ChevronLeft size={22} />
        </button>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest/10 font-bold text-forest">{partner.name.charAt(0)}</span>
        <div className="min-w-0">
          <h2 className="truncate font-bold text-slate-800">{partner.name}</h2>
          <p className="text-xs text-slate-500">{side === "seller" ? "Pembeli" : "Mitra"}</p>
        </div>
      </header>

      {material && (
        <Link to={`/material/${material.id}`} className="flex items-center gap-3 border-b border-slate-200 bg-emerald-50/60 px-4 py-2.5 hover:bg-emerald-50">
          {material.image ? (
            <img src={material.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
          ) : (
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-slate-400"><Package size={20} /></span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-slate-800">{material.name}</span>
            <span className="block text-xs text-slate-600">{formatRupiah(material.price)}/{material.unit} · Stok {formatUnit(material.stock, material.unit)}</span>
          </span>
          <span className="shrink-0 text-xs font-semibold text-forest">Lihat</span>
        </Link>
      )}

      <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">Belum ada pesan. Tanyakan kondisi bahan atau ajukan harga.</p>
        )}
        {messages.map((message) => {
          const mine = message.from === side;
          return (
            <div key={message.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              {message.type === "offer" ? (
                <OfferCard message={message} mine={mine} side={side} onRespond={onRespondOffer} onAddDeal={onAddDeal} />
              ) : message.type === "image" ? (
                <img src={message.image} alt="Foto bahan yang dikirim" onLoad={scrollToLatest} className="max-h-64 max-w-[75%] rounded-2xl border border-slate-200 object-contain" />
              ) : (
                <p className={`max-w-[80%] whitespace-pre-line break-words rounded-2xl px-4 py-2.5 text-sm ${mine ? "rounded-br-md bg-forest text-white" : "rounded-bl-md border border-slate-200 bg-white text-slate-800"}`}>
                  {message.text}
                </p>
              )}
              <time className="mt-1 text-[11px] text-slate-400">{formatTime(message.at)}</time>
            </div>
          );
        })}
      </div>

      {error && <p role="alert" className="px-4 pt-2 text-sm text-red-600">{error}</p>}
      <form onSubmit={sendText} className="flex items-center gap-2 border-t border-slate-200 p-3">
        <label className="shrink-0 cursor-pointer rounded-full p-2.5 text-slate-500 focus-within:ring-2 focus-within:ring-forest/20 hover:bg-slate-100 hover:text-forest">
          <ImagePlus size={20} />
          <span className="sr-only">Kirim foto</span>
          <input type="file" accept="image/*" className="sr-only" onChange={sendPhoto} />
        </label>
        {material && (
          <button type="button" onClick={openOffer} aria-label="Ajukan harga borongan" className="flex shrink-0 items-center gap-1.5 rounded-full border border-orange/40 px-3 py-2 text-xs font-semibold text-orange hover:bg-orange/5">
            <HandCoins size={18} /> <span className="hidden sm:inline">Ajukan Harga</span>
          </button>
        )}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={1000}
          placeholder="Tulis pesan..."
          aria-label="Tulis pesan"
          className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-forest focus:bg-white md:text-sm"
        />
        <button type="submit" disabled={!draft.trim()} aria-label="Kirim pesan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-white disabled:opacity-40">
          <Send size={18} />
        </button>
      </form>

      <Modal open={offerOpen} onClose={() => setOfferOpen(false)} title="Ajukan Harga Borongan" maxWidth="max-w-md">
        <form onSubmit={sendOffer} className="space-y-4">
          <p>{material?.name}, harga normal {formatRupiah(material?.price)}/{material?.unit}.</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label={`Jumlah (${material?.unit})`} name="offerQty" type="number" min={material?.minimumOrder || 1} max={material?.stock} step="1" value={offer.qty} onChange={(e) => setOffer((prev) => ({ ...prev, qty: e.target.value }))} required />
            <Input label={`Harga per ${material?.unit}`} name="offerPrice" type="number" min="1" step="1" value={offer.price} onChange={(e) => setOffer((prev) => ({ ...prev, price: e.target.value }))} required />
          </div>
          <p className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-forest">
            Total penawaran: {formatRupiah(Number(offer.qty) * Number(offer.price))}
          </p>
          <Button type="submit" variant="secondary" className="w-full">Kirim Penawaran</Button>
        </form>
      </Modal>
    </section>
  );
}
