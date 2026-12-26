import { useEffect, useState } from "react";
import {
  Home, Package, Plus, ClipboardList, MessageCircle, BarChart3, LogOut, Search,
  Tag, ShoppingCart, User, Menu, X, Leaf, Wallet, Box, Star, Calendar, Store,
  BadgeCheck, MoreHorizontal, ChevronLeft, ChevronRight, Eye, Pencil, Trash2,
  ArrowUp, ArrowRight, Send, Recycle,
} from "lucide-react";

import { formatRupiah } from "../../utils/mockSellerData";
import MaterialFormPage from "./MaterialFormPage";

// Data contoh sesuai desain. Isi "image" dengan path foto, mis. "/images/kain.jpg".
const seedMaterials = [
  { id: 1, name: "Kain Katun Combed 30s Perca", variant: "Warna Earth Tone", category: "Kain", stock: 20, unit: "kg", price: 18000, status: "Tersedia", createdAt: "2026-10-20T14:30", image: "" },
  { id: 2, name: "Sisa Kertas Art Carton 260gsm", variant: "Ukuran A4", category: "Kertas", stock: 100, unit: "bundle", price: 45000, status: "Tersedia", createdAt: "2026-10-18T09:15", image: "" },
  { id: 3, name: "Potongan Akrilik Bening 3mm", category: "Akrilik", stock: 15, unit: "kg", price: 85000, status: "Tersedia", createdAt: "2026-10-16T16:20", image: "" },
  { id: 4, name: "Potongan Kayu Mahoni", category: "Kayu", stock: 10, unit: "kg", price: 12000, status: "Habis", createdAt: "2026-10-10T11:45", image: "" },
];

const seedOrders = [
  { id: "SJ-104", buyer: "Rina Craft", item: "Kain Katun Perca, 5 kg", total: 90000, sent: false },
  { id: "SJ-103", buyer: "Studio Kertas", item: "Art Carton, 4 bundle", total: 180000, sent: false },
  { id: "SJ-102", buyer: "Akrilik Kreasi", item: "Akrilik 3mm, 3 kg", total: 255000, sent: false },
  { id: "SJ-101", buyer: "Budi Woodwork", item: "Kayu Mahoni, 6 kg", total: 72000, sent: false },
];

const periods = {
  "2026-10": { label: "1 – 31 Okt 2026", sold: 320, revenue: 5760000, soldUp: 12, revenueUp: 18 },
  "2026-09": { label: "1 – 30 Sep 2026", sold: 286, revenue: 4880000, soldUp: 7, revenueUp: 9 },
  "2026-08": { label: "1 – 31 Agu 2026", sold: 267, revenue: 4475000, soldUp: 5, revenueUp: 4 },
};

const menuItems = [
  ["Ringkasan", Home],
  ["Stok Sisa Bahan", Package],
  ["Tambah Bahan Baru", Plus],
  ["Pesanan Masuk", ClipboardList],
  ["Chat Pembeli", MessageCircle],
  ["Laporan Limbah Terselamatkan", BarChart3],
];

const PER_PAGE = 4;
const card = "rounded-2xl border border-slate-200 bg-white";

// Data disimpan di browser agar tidak hilang saat halaman dimuat ulang.
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // penyimpanan penuh atau diblokir: data tetap ada selama halaman terbuka
    }
  }, [key, value]);
  return [value, setValue];
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div role="dialog" aria-label={title} className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Tutup"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Photo({ material }) {
  const [failed, setFailed] = useState(false);
  const src = material.image || material.photo;
  return src && !failed ? (
    <img src={src} alt={material.name} onError={() => setFailed(true)} className="h-14 w-24 rounded-lg object-cover" />
  ) : (
    <div className="flex h-14 w-24 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><Package size={26} /></div>
  );
}

function SellerDashboardPage({ onLogout }) {
  const [materials, setMaterials] = useStored("sisajadi-materials", seedMaterials);
  const [orders, setOrders] = useStored("sisajadi-orders", seedOrders);
  const [messages, setMessages] = useStored("sisajadi-chat", [{ me: false, text: "Halo, apakah kain perca masih tersedia?" }]);
  const [cart, setCart] = useState(["Lem kain 500 ml", "Karung kemasan"]);
  const [view, setView] = useState("Ringkasan");
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState("2026-10");
  const [sidebar, setSidebar] = useState(false);
  const [rowMenu, setRowMenu] = useState(null);
  const [popup, setPopup] = useState(null); // "cart" | "profile"
  const [modal, setModal] = useState(null); // { type, material }
  const [draft, setDraft] = useState("");

  const filtered = materials.filter((m) =>
    `${m.name} ${m.variant ?? ""} ${m.category}`.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PER_PAGE;
  const rows = filtered.slice(start, start + PER_PAGE);
  const pending = orders.filter((o) => !o.sent).length;
  const data = periods[period];

  const go = (name) => {
    setSidebar(false);
    setPopup(null);
    if (name === "Tambah Bahan Baru") setEditing(null);
    setView(name);
  };

  const save = (values) => {
    const stock = Number(values.stock ?? editing?.stock ?? 0);
    const item = {
      ...editing,
      ...values,
      stock,
      price: Number(values.price ?? editing?.price ?? 0),
      status: values.status || editing?.status || (stock > 0 ? "Tersedia" : "Habis"),
    };
    setMaterials((list) =>
      editing
        ? list.map((m) => (m.id === editing.id ? { ...item, id: editing.id } : m))
        : [{ ...item, id: Date.now(), createdAt: new Date().toISOString() }, ...list]
    );
    setEditing(null);
    setPage(1);
    setSearch("");
    setView("Ringkasan");
  };

  const toggle = (id) =>
    setMaterials((list) =>
      list.map((m) => (m.id === id ? { ...m, status: m.status === "Habis" ? "Tersedia" : "Habis" } : m))
    );

  const send = () => {
    if (!draft.trim()) return;
    setMessages((list) => [...list, { me: true, text: draft.trim() }]);
    setDraft("");
  };

  if (view === "Tambah Bahan Baru") {
    return <MaterialFormPage initialData={editing} onSave={save} onCancel={() => { setEditing(null); setView("Ringkasan"); }} />;
  }

  const stats = [
    { title: "Total Sisa Terjual", value: `${data.sold} kg`, note: `+${data.soldUp}% dari bulan lalu`, icon: Leaf, up: true, to: "Laporan Limbah Terselamatkan" },
    { title: "Pendapatan Bulan Ini", value: formatRupiah(data.revenue), note: `+${data.revenueUp}% dari bulan lalu`, icon: Wallet, up: true, warm: true, to: "Laporan Limbah Terselamatkan" },
    { title: "Pesanan Perlu Dikirim", value: pending, note: "Lihat pesanan", icon: Box, link: true, to: "Pesanan Masuk" },
    { title: "Rating Mitra", value: "4.9", note: "dari 5.0 (120 ulasan)", icon: Star, warm: true },
  ];

  const table = (
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <h2 className="flex items-center gap-3 text-xl font-bold"><Package className="text-forest" /> Stok Sisa Bahan Aktif</h2>
        <button onClick={() => go("Tambah Bahan Baru")} className="flex items-center gap-2 rounded-xl bg-[#e87d25] px-3 py-3 text-sm font-semibold text-white hover:brightness-95">
          <Plus size={18} /> Upload Sisa Bahan
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>{["Foto", "Nama Produk", "Sisa Stok", "Status", "Harga", "Tanggal Unggah", "Aksi"].map((h) => <th key={h} className="px-3 py-4 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((m) => {
              const on = m.status !== "Habis";
              const date = m.createdAt ? new Date(m.createdAt) : null;
              return (
                <tr key={m.id}>
                  <td className="px-3 py-2"><Photo material={m} /></td>
                  <td className="px-3 py-3"><p className="font-semibold">{m.name}</p><p className="text-slate-500">{m.variant}</p></td>
                  <td className="whitespace-nowrap px-3 font-semibold">{m.stock} {m.unit}</td>
                  <td className="px-3">
                    <button role="switch" aria-checked={on} onClick={() => toggle(m.id)} className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold ${on ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                      <span className={`flex h-5 w-9 items-center rounded-full p-0.5 ${on ? "justify-end bg-forest" : "justify-start bg-slate-400"}`}><span className="h-4 w-4 rounded-full bg-white" /></span>
                      {on ? m.status : "Habis"}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-3 font-semibold">{formatRupiah(m.price)} / {m.unit}</td>
                  <td className="whitespace-nowrap px-3 text-slate-600">
                    {date ? <>{date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}<br />{date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</> : "-"}
                  </td>
                  <td className="px-3">
                    <button aria-label={`Aksi untuk ${m.name}`} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setRowMenu({ material: m, top: Math.min(r.bottom + 4, window.innerHeight - 140), left: r.right - 160 }); }}>
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan="7" className="py-12 text-center text-slate-500">Bahan tidak ditemukan. Coba kata kunci lain.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-500">
        <p>Menampilkan {filtered.length ? start + 1 : 0}–{start + rows.length} dari {filtered.length} data</p>
        <div className="flex gap-2">
          <button aria-label="Sebelumnya" disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeft size={18} /></button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)} className={`h-9 w-9 rounded-lg ${current === i + 1 ? "bg-forest text-white" : "border"}`}>{i + 1}</button>
          ))}
          <button aria-label="Berikutnya" disabled={current === totalPages} onClick={() => setPage(current + 1)} className="rounded-lg border p-2 disabled:opacity-40"><ChevronRight size={18} /></button>
        </div>
      </div>
    </section>
  );

  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-slate-50 text-left text-slate-800">
      {sidebar && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebar(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col overflow-y-auto border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${sidebar ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-center gap-2 border-b border-slate-200 py-4 text-2xl font-extrabold text-forest">
          <Recycle size={38} className="text-[#e87d25]" /> SisaJadi
        </div>
        <div className="flex flex-col items-center py-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-forest"><Store size={26} /></div>
          <p className="mt-2 flex items-center gap-1 font-bold">Konveksi Maju Jaya <BadgeCheck size={17} className="text-forest" /></p>
          <span className="mt-1 rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-forest">Mitra Industri</span>
        </div>
        <nav className="space-y-1 px-4">
          {menuItems.map(([label, Icon]) => (
            <button key={label} onClick={() => go(label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm ${view === label ? "border-l-4 border-forest bg-emerald-50 font-bold text-forest" : "hover:bg-slate-50"}`}>
              <Icon size={22} className="shrink-0" /> <span className="flex-1">{label}</span>
              {label === "Pesanan Masuk" && pending > 0 && <span className="rounded-full bg-[#e87d25] px-2 text-xs font-bold text-white">{pending}</span>}
            </button>
          ))}
        </nav>
        <div aria-hidden="true" className="relative mt-auto h-20 shrink-0 overflow-hidden">
          <div className="absolute -bottom-20 left-20 h-32 w-64 rounded-full bg-[#e87d25]" />
          <div className="absolute -bottom-16 -left-16 h-36 w-52 rounded-full bg-forest" />
          <Leaf size={76} className="absolute bottom-8 left-24 text-forest" />
        </div>
        <button onClick={() => setModal({ type: "logout" })} className="flex items-center gap-4 border-t border-slate-200 px-7 py-3 text-sm"><LogOut size={22} /> Keluar</button>
      </aside>

      <div className="lg:ml-60">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <button onClick={() => setSidebar(true)} className="lg:hidden" aria-label="Buka menu"><Menu /></button>
          <label className="relative min-w-0 max-w-2xl flex-1">
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); if (view !== "Ringkasan") setView("Stok Sisa Bahan"); }} placeholder="Cari di SisaJadi..." className="w-full rounded-full border border-slate-200 py-3 pl-5 pr-11 text-sm outline-none focus:border-forest" />
            <Search size={20} className="absolute right-4 top-3" />
          </label>
          <button onClick={() => go("Tambah Bahan Baru")} className="ml-auto hidden items-center gap-2 rounded-xl bg-forest px-3 py-3 text-sm font-semibold text-white sm:flex"><Tag size={20} className="text-[#f59a45]" /> Jual Sisa Bahan</button>
          <div className="relative flex gap-4 border-l border-slate-200 pl-4">
            <button aria-label="Keranjang" className="relative" onClick={() => setPopup(popup === "cart" ? null : "cart")}>
              <ShoppingCart />
              {cart.length > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-[#e87d25] px-1.5 text-xs text-white">{cart.length}</span>}
            </button>
            <button aria-label="Profil" onClick={() => setPopup(popup === "profile" ? null : "profile")}><User /></button>
            {popup && (
              <div className="absolute right-0 top-10 w-64 rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-lg">
                {popup === "cart" ? (
                  cart.length ? cart.map((c) => (
                    <div key={c} className="flex justify-between py-2">{c}<button className="text-red-600" onClick={() => setCart(cart.filter((x) => x !== c))}>Hapus</button></div>
                  )) : <p>Keranjang kosong.</p>
                ) : (
                  <>
                    <p className="font-bold">Konveksi Maju Jaya</p>
                    <p className="mb-3 text-slate-500">Mitra Industri</p>
                    <button className="text-red-600" onClick={() => { setPopup(null); setModal({ type: "logout" }); }}>Keluar</button>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="space-y-6 p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">{view === "Ringkasan" ? "Dashboard Mitra Industri" : view}</h1>
              <p className="mt-1 text-slate-500">Pantau performa bisnis Anda di SisaJadi</p>
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <Calendar size={20} className="text-forest" />
              <select aria-label="Periode" value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-transparent outline-none">
                {Object.entries(periods).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
          </div>

          {view === "Ringkasan" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map(({ title, value, note, icon: Icon, warm, up, link, to }) => (
                <button key={title} onClick={() => (to ? go(to) : setModal({ type: "rating" }))} className={`flex gap-3 rounded-2xl border p-3 text-left ${warm ? "border-[#fbe3cf] bg-[#fef3ea]" : "border-emerald-100 bg-emerald-50"}`}>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${warm ? "bg-[#fde3cc] text-[#e87d25]" : "bg-emerald-100 text-forest"}`}><Icon size={24} /></span>
                  <span>
                    <span className="block text-sm font-semibold">{title}</span>
                    <span className={`my-1 block text-xl font-extrabold ${title.startsWith("Total") || link ? "text-forest" : ""}`}>{value}</span>
                    <span className="flex items-center gap-1 text-xs">{up && <ArrowUp size={13} />}{note}{link && <ArrowRight size={13} />}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {(view === "Ringkasan" || view === "Stok Sisa Bahan") && table}

          {view === "Pesanan Masuk" && (
            <div className={`${card} divide-y`}>
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div><p className="font-bold">{o.id}, {o.buyer}</p><p className="text-sm text-slate-500">{o.item}, {formatRupiah(o.total)}</p></div>
                  <button disabled={o.sent} onClick={() => setOrders(orders.map((x) => (x.id === o.id ? { ...x, sent: true } : x)))} className="rounded-xl bg-forest px-4 py-2 text-sm text-white disabled:bg-slate-300">{o.sent ? "Terkirim" : "Tandai dikirim"}</button>
                </div>
              ))}
            </div>
          )}

          {view === "Chat Pembeli" && (
            <div className={`${card} p-5`}>
              <p className="mb-4 font-bold">Rina Craft</p>
              <div className="mb-4 flex max-h-80 flex-col gap-2 overflow-y-auto">
                {messages.map((m, i) => <p key={i} className={`max-w-[75%] break-words rounded-xl px-4 py-2 text-sm ${m.me ? "self-end bg-forest text-white" : "self-start bg-slate-100"}`}>{m.text}</p>)}
              </div>
              <div className="flex gap-2">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Tulis pesan..." className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm" />
                <button aria-label="Kirim" onClick={send} className="rounded-xl bg-forest px-4 text-white"><Send size={18} /></button>
              </div>
            </div>
          )}

          {view === "Laporan Limbah Terselamatkan" && (
            <div className={`${card} space-y-4 p-6`}>
              <p className="font-bold">Sisa bahan terjual per bulan</p>
              {Object.entries(periods).reverse().map(([k, v]) => (
                <div key={k}>
                  <p className="mb-1 text-sm">{v.label}: {v.sold} kg, {formatRupiah(v.revenue)}</p>
                  <div className={`h-4 rounded-full ${k === period ? "bg-[#e87d25]" : "bg-forest"}`} style={{ width: `${(v.sold / 320) * 100}%` }} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {rowMenu && (
        <div className="fixed inset-0 z-[60]" onClick={() => setRowMenu(null)}>
          <div className="fixed w-40 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg" style={{ top: rowMenu.top, left: rowMenu.left }}>
            {[["Lihat", Eye, () => setModal({ type: "view", material: rowMenu.material })],
              ["Edit", Pencil, () => { setEditing(rowMenu.material); setView("Tambah Bahan Baru"); }],
              ["Hapus", Trash2, () => setModal({ type: "delete", material: rowMenu.material })]].map(([label, Icon, run]) => (
              <button key={label} onClick={run} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-50"><Icon size={16} />{label}</button>
            ))}
          </div>
        </div>
      )}

      {modal?.type === "view" && (
        <Modal title={modal.material.name} onClose={() => setModal(null)}>
          <Photo material={modal.material} />
          <p className="mt-3 text-sm">Kategori: {modal.material.category}<br />Stok: {modal.material.stock} {modal.material.unit}<br />Harga: {formatRupiah(modal.material.price)} / {modal.material.unit}</p>
        </Modal>
      )}
      {(modal?.type === "delete" || modal?.type === "logout") && (
        <Modal title={modal.type === "delete" ? "Hapus bahan?" : "Keluar dari akun?"} onClose={() => setModal(null)}>
          <p className="mb-5 text-sm">{modal.type === "delete" ? `${modal.material.name} akan dihapus dari daftar.` : "Anda perlu masuk lagi untuk membuka dashboard."}</p>
          <button className="w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white"
            onClick={() => {
              if (modal.type === "delete") setMaterials((list) => list.filter((m) => m.id !== modal.material.id));
              else if (onLogout) onLogout();
              else window.location.assign("/");
              setModal(null);
            }}>
            {modal.type === "delete" ? "Hapus" : "Keluar"}
          </button>
        </Modal>
      )}
      {modal?.type === "rating" && (
        <Modal title="Rating Mitra" onClose={() => setModal(null)}>
          <p className="text-sm">Nilai rata-rata 4.9 dari 5.0, berdasarkan 120 ulasan.</p>
        </Modal>
      )}
    </div>
  );
}

export default SellerDashboardPage;