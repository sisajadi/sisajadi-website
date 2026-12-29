import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Headset, Mail, Send, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useMaterials } from "../../hooks/useMaterials";
import {
  QUICK_QUESTIONS,
  SUPPORT_EMAIL,
  WELCOME_MESSAGE,
  getAssistantReply,
} from "../../utils/assistant";

const REPLY_DELAY_MS = 600;
const actionClass =
  "inline-flex items-center gap-1.5 rounded-full border border-forest/25 bg-white px-3 py-1.5 text-xs font-semibold text-forest transition hover:bg-forest/5";

function BotMessage({ message, isLast, onAsk, onNavigate }) {
  return (
    <div className="max-w-[88%] space-y-2">
      <p className="w-fit whitespace-pre-line rounded-2xl rounded-tl-md bg-slate-100 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700">
        {message.text}
      </p>

      {message.materials?.map((material) => (
        <Link
          key={material.id}
          to={`/material/${material.id}`}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 transition hover:border-forest/40"
        >
          <img
            src={material.image}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-slate-800">
              {material.name}
            </span>
            <span className="block text-xs font-bold text-forest">
              {material.price}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {material.location}
            </span>
          </span>
        </Link>
      ))}

      {(message.links || message.email) && (
        <div className="flex flex-wrap gap-2">
          {message.links?.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={onNavigate}
              className={actionClass}
            >
              {link.label}
            </Link>
          ))}
          {message.email && (
            <a href={`mailto:${SUPPORT_EMAIL}`} className={actionClass}>
              <Mail size={14} />
              {SUPPORT_EMAIL}
            </a>
          )}
        </div>
      )}

      {message.showQuick && isLast && (
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => onAsk(question)}
              className={actionClass}
            >
              {question}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SupportAssistant({ open, onOpenChange }) {
  const { orders, cartItems } = useCart();
  const { availableMaterials } = useMaterials();
  const { pathname } = useLocation();

  const [messages, setMessages] = useState([
    { id: 0, from: "bot", ...WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const timerRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();

    const handleKey = (event) => {
      if (event.key !== "Escape") return;
      onOpenChange(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange]);

  // Selalu tampilkan pesan terbaru
  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const addMessage = (message) =>
    setMessages((prev) => [...prev, { id: nextId.current++, ...message }]);

  const ask = (question) => {
    const text = question.trim();
    if (!text || typing) return;

    addMessage({ from: "user", text });
    setInput("");
    setTyping(true);
    timerRef.current = setTimeout(() => {
      addMessage({
        from: "bot",
        ...getAssistantReply(text, { orders, materials: availableMaterials }),
      });
      setTyping(false);
    }, REPLY_DELAY_MS);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    ask(input);
  };

  // Di HP panel menutupi halaman, jadi ditutup saat pengguna pindah halaman
  const handleNavigate = () => {
    if (window.matchMedia("(max-width: 767px)").matches) onOpenChange(false);
  };

  // Di keranjang ada bar "Bayar" di bawah layar, tombol dinaikkan agar tidak menutupinya
  const hasCheckoutBar = pathname === "/cart" && cartItems.length > 0;

  // Di halaman chat, tombol ini akan menutupi kolom kirim pesan
  if (pathname === "/chat" && !open) return null;

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Asisten SisaJadi"
          className="fixed inset-x-3 bottom-[72px] z-[45] flex h-[min(560px,calc(100dvh-96px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:inset-x-auto md:bottom-24 md:right-6 md:h-[min(560px,calc(100dvh-190px))] md:w-[380px]"
        >
          <header className="flex items-center gap-3 bg-forest px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <Headset size={20} />
            </span>
            <div className="flex-1">
              <h2 className="text-sm font-bold">Asisten SisaJadi</h2>
              <p className="text-xs text-white/75">Jawaban otomatis</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Tutup asisten"
              className="rounded-full p-2 transition hover:bg-white/15"
            >
              <X size={18} />
            </button>
          </header>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4"
          >
            {messages.map((message, index) =>
              message.from === "user" ? (
                <p
                  key={message.id}
                  className="ml-auto w-fit max-w-[85%] break-words rounded-2xl rounded-br-md bg-forest px-3.5 py-2.5 text-sm text-white"
                >
                  {message.text}
                </p>
              ) : (
                <BotMessage
                  key={message.id}
                  message={message}
                  isLast={index === messages.length - 1}
                  onAsk={ask}
                  onNavigate={handleNavigate}
                />
              )
            )}
            {typing && (
              <p className="w-fit rounded-2xl rounded-tl-md bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500">
                Mengetik...
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={200}
              placeholder="Tulis pertanyaanmu..."
              aria-label="Tulis pertanyaan"
              className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-base outline-none focus:border-forest focus:bg-white md:text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Kirim"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange text-white transition hover:bg-[#c25d1f] disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-label={open ? "Tutup asisten" : "Buka asisten"}
        className={`fixed right-4 z-[35] h-14 w-14 items-center justify-center rounded-full bg-forest text-white shadow-lg transition hover:bg-[#144029] md:right-6 ${
          open ? "hidden md:flex" : "flex"
        } ${
          hasCheckoutBar
            ? "bottom-[148px] md:bottom-24 lg:bottom-6"
            : "bottom-20 md:bottom-6"
        }`}
      >
        {open ? <X size={24} /> : <Headset size={24} />}
      </button>
    </>
  );
}
