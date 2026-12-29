import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ChatBox from "../../components/marketplace/ChatBox";
import { useCart } from "../../context/CartContext";
import { useChat } from "../../context/ChatContext";
import { getMaterialById, getSellerById } from "../../services/materialService";
import { formatDate, formatLocation, formatRupiah } from "../../utils/formatters";
import { toChatMaterial } from "../../utils/mockSellerData";

const previewText = (message) => {
  if (!message) return "Belum ada pesan";
  if (message.type === "image") return "Mengirim foto";
  if (message.type === "offer") return `Penawaran ${formatRupiah(message.offer.qty * message.offer.price)}`;
  return message.text;
};

// Dipakai pembeli (/chat) dan mitra (/seller/chat)
export default function ChatPage() {
  const { side, conversations, openConversation, sendMessage, respondOffer, markRead } = useChat();
  const { addDealToCart } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeId, setActiveId] = useState(null);
  const openedRef = useRef(false);

  const sellerParam = searchParams.get("seller");
  const materialParam = searchParams.get("material");

  // /chat?seller=2&material=5 langsung membuka percakapan dengan mitra itu
  useEffect(() => {
    if (side !== "buyer" || !sellerParam || openedRef.current) return;
    openedRef.current = true;
    const open = async () => {
      const [seller, material] = await Promise.all([
        getSellerById(sellerParam),
        materialParam ? getMaterialById(materialParam) : null,
      ]);
      if (seller) {
        setActiveId(
          openConversation({
            seller: { id: seller.id, name: seller.name },
            material: material && toChatMaterial(material),
          })
        );
      }
      setSearchParams({}, { replace: true });
      openedRef.current = false;
    };
    open();
  }, [side, sellerParam, materialParam, openConversation, setSearchParams]);

  const active = conversations.find((item) => item.id === activeId);
  const unread = active?.unread[side] || 0;

  useEffect(() => {
    if (activeId && unread > 0) markRead(activeId);
  }, [activeId, unread, markRead]);

  const handleAddDeal = async (offer) => {
    const material = await getMaterialById(offer.materialId ?? active.material.id);
    if (!material) return;
    addDealToCart({
      material_id: material.id,
      seller_id: active.seller.id,
      seller_name: active.seller.name,
      seller_city: formatLocation(material),
      nama_bahan: material.name,
      kategori: material.category,
      harga: offer.price,
      satuan: offer.unit,
      berat_per_unit_kg: material.weightPerUnitKg || 1,
      foto: material.image,
      qty: offer.qty,
    });
    navigate("/cart");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-4 text-2xl font-extrabold text-slate-800">
        {side === "seller" ? "Chat Pembeli" : "Chat & Negosiasi"}
      </h1>
      <div className="flex h-[calc(100dvh-230px)] min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <aside className={`w-full shrink-0 overflow-y-auto border-slate-200 md:block md:w-72 md:border-r ${active ? "hidden" : ""}`}>
          {conversations.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-slate-500">
              {side === "seller"
                ? "Belum ada pembeli yang menghubungi."
                : "Belum ada percakapan. Buka halaman bahan lalu tekan Chat / Negosiasi."}
            </p>
          ) : (
            conversations.map((item) => {
              const partner = side === "seller" ? item.buyer : item.seller;
              const last = item.messages.at(-1);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-current={item.id === activeId}
                  className={`flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 ${item.id === activeId ? "bg-emerald-50" : ""}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest/10 font-bold text-forest">{partner.name.charAt(0)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-800">{partner.name}</span>
                      {last && <span className="shrink-0 text-[11px] text-slate-400">{formatDate(last.at)}</span>}
                    </span>
                    <span className="block truncate text-xs text-slate-500">{previewText(last)}</span>
                  </span>
                  {item.unread[side] > 0 && (
                    <span className="rounded-full bg-orange px-2 text-xs font-bold leading-5 text-white">{item.unread[side]}</span>
                  )}
                </button>
              );
            })
          )}
        </aside>

        {active ? (
          <ChatBox
            key={active.id}
            conversation={active}
            side={side}
            onBack={() => setActiveId(null)}
            onSend={(content) => sendMessage(active, content)}
            onRespondOffer={(messageId, status) => respondOffer(active.id, messageId, status)}
            onAddDeal={handleAddDeal}
          />
        ) : (
          <div className="hidden flex-1 flex-col items-center justify-center bg-slate-50 text-slate-400 md:flex">
            <MessageCircle size={44} />
            <p className="mt-3 text-sm">Pilih percakapan di sebelah kiri</p>
          </div>
        )}
      </div>
    </div>
  );
}
