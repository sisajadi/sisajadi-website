import { Leaf } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { formatRupiah, formatUnit } from "../../utils/formatters";
import { MOCK_SALES_HISTORY } from "../../utils/mockSellerData";
import { getRecentSales, getSellerId, getSellerOrders } from "../../utils/seller";

export default function SellerReportPage() {
  const { user } = useAuth();
  const { allOrders } = useCart();
  const sellerId = getSellerId(user);
  const periods = [
    ...(MOCK_SALES_HISTORY[sellerId] || []),
    { label: "30 hari terakhir", ...getRecentSales(getSellerOrders(allOrders, sellerId)) },
  ];
  const highest = Math.max(1, ...periods.map((period) => period.weightKg));
  const total = periods.reduce((sum, period) => sum + period.weightKg, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">Laporan Limbah Terselamatkan</h1>
        <p className="mt-1 text-sm text-slate-500">Dihitung dari berat bahan yang sudah dibayar pembeli.</p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-forest"><Leaf size={26} /></span>
        <div>
          <p className="text-2xl font-extrabold text-forest">{formatUnit(total, "kg")}</p>
          <p className="text-sm text-slate-600">limbah produksi tidak jadi dibuang</p>
        </div>
      </div>

      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-800">Berat tersalurkan per 30 hari</h2>
        {periods.map((period, index) => (
          <div key={period.label}>
            <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-slate-600">{period.label}</span>
              <span className="font-semibold text-slate-800">{formatUnit(period.weightKg, "kg")} · {formatRupiah(period.revenue)}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100">
              <div
                className={`h-3 rounded-full ${index === periods.length - 1 ? "bg-orange" : "bg-forest"}`}
                style={{ width: `${(period.weightKg / highest) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
