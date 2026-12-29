import { Link } from "react-router-dom";
import { ArrowRight, Box, Leaf, Package, Wallet } from "lucide-react";
import StockTable from "../../components/seller/StockTable";
import { useCart } from "../../context/CartContext";
import { isAvailable, useSellerMaterials } from "../../hooks/useSellerMaterials";
import { formatRupiah, formatUnit } from "../../utils/formatters";
import { getRecentSales, getSellerOrders, needsAction } from "../../utils/seller";

export default function SellerDashboardPage() {
  const { allOrders } = useCart();
  const { materials, sellerId } = useSellerMaterials();
  const orders = getSellerOrders(allOrders, sellerId);
  const sales = getRecentSales(orders);

  const stats = [
    { title: "Limbah Tersalurkan", value: formatUnit(sales.weightKg, "kg"), note: "30 hari terakhir", icon: Leaf, to: "/seller/reports" },
    { title: "Pendapatan", value: formatRupiah(sales.revenue), note: "30 hari terakhir", icon: Wallet, warm: true, to: "/seller/reports" },
    { title: "Pesanan Perlu Dikirim", value: orders.filter(needsAction).length, note: "Lihat pesanan", icon: Box, to: "/seller/orders" },
    { title: "Bahan Aktif", value: materials.filter(isAvailable).length, note: "Tampil di katalog", icon: Package, warm: true, to: "/seller/materials" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">Dashboard Mitra Industri</h1>
        <p className="mt-1 text-sm text-slate-500">Pantau performa bisnismu di SisaJadi</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, note, icon: Icon, warm, to }) => (
          <Link
            key={title}
            to={to}
            className={`flex gap-3 rounded-2xl border p-4 transition hover:shadow-md ${
              warm ? "border-orange/20 bg-orange/5" : "border-emerald-100 bg-emerald-50"
            }`}
          >
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${warm ? "bg-orange/15 text-orange" : "bg-emerald-100 text-forest"}`}>
              <Icon size={24} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-slate-700">{title}</span>
              <span className="my-0.5 block text-xl font-extrabold text-slate-800">{value}</span>
              <span className="flex items-center gap-1 text-xs text-slate-500">{note} <ArrowRight size={13} /></span>
            </span>
          </Link>
        ))}
      </div>

      <StockTable materials={materials} />
    </div>
  );
}
