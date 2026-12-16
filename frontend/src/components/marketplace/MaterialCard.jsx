import { Package, Pencil, Trash2 } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import { formatRupiah } from "../../utils/mockSellerData";

export default function MaterialCard({
  material,
  onEdit,
  onDelete,
}) {
  const statusVariant = {
    Tersedia: "green",
    "Stok Menipis": "orange",
    Habis: "red",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <Package size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              {material.name}
            </h3>
            <p className="text-sm text-slate-500">
              {material.category}
            </p>
          </div>
        </div>

        <Badge variant={statusVariant[material.status] || "gray"}>
          {material.status}
        </Badge>
      </div>

      <div className="my-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Stok</p>
          <p className="font-bold text-slate-800">
            {material.stock} {material.unit}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Harga</p>
          <p className="font-bold text-green-700">
            {formatRupiah(material.price)}
          </p>
        </div>
      </div>

      <div className="flex gap-2 border-t border-slate-100 pt-4">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onEdit?.(material)}
        >
          <Pencil size={15} />
          Edit
        </Button>

        <Button
          variant="danger"
          size="sm"
          className="flex-1"
          onClick={() => onDelete?.(material.id)}
        >
          <Trash2 size={15} />
          Hapus
        </Button>
      </div>
    </div>
  );
}
