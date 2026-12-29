import StockTable from "../../components/seller/StockTable";
import { useSellerMaterials } from "../../hooks/useSellerMaterials";

export default function SellerMaterialsPage() {
  const { materials } = useSellerMaterials();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">Stok Sisa Bahan</h1>
        <p className="mt-1 text-sm text-slate-500">Bahan berstatus Habis tidak tampil di katalog pembeli.</p>
      </div>
      <StockTable materials={materials} />
    </div>
  );
}
