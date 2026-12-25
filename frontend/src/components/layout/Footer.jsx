import { Link } from "react-router-dom";
import logoIcon from "../../assets/logo-icon.png";
import { Mail, MapPin, Recycle } from "lucide-react";

export default function Footer({ onOpenAssistant }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <img src={logoIcon} alt="Logo SisaJadi" className="h-10 w-auto" />
            <span className="text-xl font-bold text-forest">SisaJadi</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
            Marketplace bahan sisa produksi berkelanjutan. Ubah sisa jadi karya baru
            bersama ekosistem ekonomi sirkular.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest/10 px-3 py-1.5 text-xs font-semibold text-forest">
            <Recycle size={14} className="text-orange" />
            <span>Selamatkan sisa produksi, ciptakan nilai baru</span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-800">Navigasi</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link to="/" className="hover:text-forest">Beranda</Link></li>
            <li><Link to="/cart" className="hover:text-forest">Keranjang</Link></li>
            <li><Link to="/orders" className="hover:text-forest">Pesanan</Link></li>
            <li><Link to="/chat" className="hover:text-forest">Chat & Negosiasi</Link></li>
            {onOpenAssistant && (
              <li>
                <button type="button" onClick={onOpenAssistant} className="hover:text-forest">
                  Bantuan
                </button>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-800">Kontak</h3>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <Mail size={16} className="mt-0.5 text-orange" />
              <span>halo@sisajadi.id</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 text-orange" />
              <span>Indonesia</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} SisaJadi. Semua hak dilindungi.</p>
          <p>
            <span className="text-forest font-medium">Eco</span>
            <span className="text-orange font-medium">Circular</span> Marketplace
          </p>
        </div>
      </div>
    </footer>
  );
}
