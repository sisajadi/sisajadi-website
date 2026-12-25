
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  Tag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import Button from "../common/Button";
import logoSJ from "../../assets/logo-sj.jpg";

const LOGO_SRC = logoSJ;

const navLinks = [
  { to: "/", label: "Beranda" },
  { to: "/cart", label: "Keranjang" },
  { to: "/orders", label: "Pesanan" },
  { to: "/chat", label: "Chat" },
];

/* Search Bar */
function SearchBar({ className = "" }) {
  const navigate = useNavigate();
  const { search } = useLocation();

  const urlQuery = new URLSearchParams(search).get("q") || "";
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative ${className}`}
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Cari kain perca, kertas art paper, akrilik..."
        aria-label="Cari bahan sisa"
        className="h-12 w-full rounded-full border border-slate-200 bg-slate-50 pl-14 pr-12 text-sm outline-none transition focus:border-[#1A5235] focus:bg-white"
      />

      <Search
        size={21}
        className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-700"
      />

      <button
        type="submit"
        aria-label="Cari"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-slate-700 hover:text-[#1A5235]"
      >
        <Search size={19} />
      </button>
    </form>
  );
}

/* Account Menu */
function AccountMenu({ user, isAuthenticated, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, []);

  const itemClass =
    "block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Akun"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition hover:border-[#1A5235] hover:text-[#1A5235]"
      >
        <User size={22} />
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
          onClick={() => setOpen(false)}
        >
          {isAuthenticated ? (
            <>
              <p className="truncate px-3 py-2 text-xs text-slate-500">
                {user?.name || "Profil"}
              </p>

              <Link to="/profile" className={itemClass}>
                Profil Saya
              </Link>

              <Link to="/orders" className={itemClass}>
                Pesanan
              </Link>

              <Link to="/chat" className={itemClass}>
                Chat
              </Link>

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={16} />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={itemClass}>
                Masuk
              </Link>

              <Link to="/register" className={itemClass}>
                Daftar
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* Badge jumlah item keranjang, memantul setiap kali ada bahan masuk */
function CartBadge({ count, totalQty }) {
  const [bump, setBump] = useState(0);
  const prevQty = useRef(totalQty);

  useEffect(() => {
    if (totalQty > prevQty.current) setBump((value) => value + 1);
    prevQty.current = totalQty;
  }, [totalQty]);

  if (count === 0) return null;

  return (
    <span
      key={bump}
      className={`${bump > 0 ? "cart-badge-pop " : ""}absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-white`}
    >
      {count}
    </span>
  );
}

/* Main Navbar */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { cartItems } = useCart();
  const cartCount = cartItems.length;
  const cartQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const sellTo =
    user?.role === "seller" ? "/seller/dashboard" : "/register?role=seller";

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white">
      {/* Navbar Desktop */}
      <div className="mx-auto flex min-h-[76px] max-w-[1600px] items-center gap-5 px-5 py-3 lg:px-10">

        {/* Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center"
          aria-label="SisaJadi"
        >
          <img
            src={LOGO_SRC}
            alt="SisaJadi"
            className="h-12 w-auto max-w-[220px] object-contain"
          />
        </Link>

        {/* Search Desktop */}
        <SearchBar className="hidden flex-1 md:block" />

        {/* Aksi Desktop */}
        <div className="ml-auto hidden shrink-0 items-center gap-4 md:flex">
          <Link
            to={sellTo}
            className="flex h-12 items-center gap-2 rounded-full bg-[#1A5235] px-5 text-sm font-semibold text-white transition hover:bg-[#16452D]"
          >
            <Tag size={19} className="text-[#F0843C]" />
            Jual Sisa Bahan
          </Link>

          <span className="h-9 w-px bg-slate-300" />

          <Link
            to="/cart"
            aria-label="Keranjang"
            className="relative flex h-11 w-11 items-center justify-center text-slate-800 transition hover:text-[#1A5235]"
          >
            <ShoppingCart size={27} />
            <CartBadge count={cartCount} totalQty={cartQty} />
          </Link>

          <AccountMenu
            user={user}
            isAuthenticated={isAuthenticated}
            onLogout={handleLogout}
          />
        </div>

        {/* Aksi Mobile */}
        <div className="ml-auto flex items-center gap-1 md:hidden">
          <Link
            to="/cart"
            aria-label="Keranjang"
            className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          >
            <ShoppingCart size={22} />
            <CartBadge count={cartCount} totalQty={cartQty} />
          </Link>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="Buka menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Search Mobile */}
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>

      {/* Menu Mobile */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-[#1A5235]/10 text-[#1A5235]"
                      : "text-slate-700 hover:bg-slate-50"
                  }`
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to={sellTo}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Jual Sisa Bahan
            </Link>
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User size={18} className="text-[#1A5235]" />
                  <span>{user?.name || "Profil"}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Keluar
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="flex-1"
                  onClick={() => setOpen(false)}
                >
                  <Button variant="outline" size="sm" className="w-full">
                    Masuk
                  </Button>
                </Link>

                <Link
                  to="/register"
                  className="flex-1"
                  onClick={() => setOpen(false)}
                >
                  <Button variant="primary" size="sm" className="w-full">
                    Daftar
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
