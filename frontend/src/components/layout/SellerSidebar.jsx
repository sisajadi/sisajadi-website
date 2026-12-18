import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  MessageCircle,
  LogOut,
  Home,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  { to: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/seller/materials", label: "Kelola Bahan", icon: Package },
  { to: "/seller/orders", label: "Pesanan Masuk", icon: ClipboardList },
  { to: "/seller/chat", label: "Chat Negosiasi", icon: MessageCircle },
];

export default function SellerSidebar({ mobileOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-forest text-white"
        : "text-slate-700 hover:bg-forest/10 hover:text-forest"
    }`;

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <Link to="/" className="flex items-center gap-2" onClick={onClose}>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-sm font-bold text-white">
            SJ
          </span>
          <div>
            <p className="text-base font-bold text-forest">SisaJadi</p>
            <p className="text-[11px] font-medium text-orange">Panel Mitra</p>
          </div>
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

      <div className="border-b border-slate-100 px-4 py-4">
        <p className="text-xs text-slate-500">Masuk sebagai</p>
        <p className="truncate text-sm font-semibold text-slate-800">
          {user?.name || "Mitra Usaha"}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {menuItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClass} onClick={onClose}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-slate-200 px-3 py-4">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          <Home size={18} />
          <span>Kembali ke Beranda</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut size={18} />
          <span>Keluar</span>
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
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
