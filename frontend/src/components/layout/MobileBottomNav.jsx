import { NavLink } from "react-router-dom";
import { Home, MessageCircle, ShoppingCart, ClipboardList, User } from "lucide-react";

const items = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/cart", label: "Keranjang", icon: ShoppingCart },
  { to: "/orders", label: "Pesanan", icon: ClipboardList },
  { to: "/chat", label: "Chat", icon: MessageCircle },
  { to: "/profile", label: "Profil", icon: User },
];

export default function MobileBottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors ${
                isActive ? "text-forest" : "text-slate-500 hover:text-forest"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={20} className={isActive ? "text-forest" : "text-slate-500"} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
