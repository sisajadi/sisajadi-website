import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ClipboardList,
  Home,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Store,
  User,
  Undo2,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useChat } from "../../context/ChatContext";
import { getSellerId, getSellerOrders, getStoreName, needsAction } from "../../utils/seller";
import Button from "../common/Button";
import Modal from "../common/Modal";
import logoIcon from "../../assets/logo-icon.png";

export default function SellerSidebar({ mobileOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const { allOrders } = useCart();
  const { unreadCount } = useChat();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const pendingCount = getSellerOrders(allOrders, getSellerId(user)).filter(needsAction).length;

  const menuItems = [
    { to: "/seller/dashboard", label: "Ringkasan", icon: Home },
    { to: "/seller/materials", label: "Stok Sisa Bahan", icon: Package, end: true },
    { to: "/seller/materials/new", label: "Tambah Bahan Baru", icon: Plus },
    { to: "/seller/orders", label: "Pesanan Masuk", icon: ClipboardList, count: pendingCount },
    { to: "/seller/chat", label: "Chat Pembeli", icon: MessageCircle, count: unreadCount },
    { to: "/seller/reports", label: "Laporan Limbah Terselamatkan", icon: BarChart3 },
    { to: "/seller/profile", label: "Profil Usaha", icon: User },
  ];

  const handleLogout = () => {
    setConfirmLogout(false);
    onClose?.();
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl border-l-4 px-3 py-2.5 text-sm transition-colors ${
      isActive
        ? "border-forest bg-emerald-50 font-bold text-forest"
        : "border-transparent text-slate-700 hover:bg-slate-50"
    }`;

  const content = (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <Link to="/seller/dashboard" className="flex items-center gap-2" onClick={onClose}>
          <img src={logoIcon} alt="" className="h-10 w-auto" />
          <span className="text-xl font-extrabold text-forest">SisaJadi</span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 md:hidden"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center px-4 py-5 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-forest">
          <Store size={26} />
        </span>
        <p className="mt-2 w-full truncate font-bold text-slate-800">{getStoreName(user)}</p>
        <span className="mt-1 rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-forest">
          Mitra Industri
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 pb-4">
        {menuItems.map(({ to, label, icon: Icon, count, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
            <Icon size={20} className="shrink-0" />
            <span className="flex-1">{label}</span>
            {count > 0 && (
              <span className="rounded-full bg-orange px-2 text-xs font-bold leading-5 text-white">
                {count}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-slate-200 px-3 py-3">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <Undo2 size={18} />
          Lihat Beranda
        </Link>
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:block">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl">
            {content}
          </aside>
        </div>
      )}

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Keluar dari akun?"
        maxWidth="max-w-sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmLogout(false)}>Batal</Button>
            <Button variant="danger" onClick={handleLogout}>Keluar</Button>
          </>
        }
      >
        Kamu perlu masuk lagi untuk membuka panel mitra.
      </Modal>
    </>
  );
}
