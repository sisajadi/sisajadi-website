import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Eye, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { getStockLabel, isAvailable } from "../../hooks/useSellerMaterials";
import { deleteMaterial, updateMaterial } from "../../services/materialService";
import { formatDate, formatRupiah, formatUnit } from "../../utils/formatters";

const PER_PAGE = 5;
const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40";

export default function StockTable({ materials }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState("");

  const filtered = materials.filter((item) =>
    `${item.name} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PER_PAGE;
  const rows = filtered.slice(start, start + PER_PAGE);

  const run = async (action) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStatus = (material) =>
    run(() => updateMaterial(material.id, { status: isAvailable(material) ? "habis" : "available" }));

  const handleDelete = () => {
    run(() => deleteMaterial(toDelete.id));
    setToDelete(null);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 p-5">
        <h2 className="mr-auto flex items-center gap-3 text-lg font-bold text-slate-800">
          <Package className="text-forest" /> Stok Sisa Bahan
        </h2>
        <label className="relative w-full sm:w-60">
          <span className="sr-only">Cari bahan</span>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari bahan..."
            className="w-full rounded-full border border-slate-200 py-2 pl-4 pr-10 text-sm outline-none focus:border-forest"
          />
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </label>
        <Link
          to="/seller/materials/new"
          className="inline-flex items-center gap-2 rounded-lg bg-orange px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c45f20]"
        >
          <Plus size={18} /> Upload Sisa Bahan
        </Link>
      </div>

      {error && <p role="alert" className="px-5 pb-4 text-sm text-red-600">{error}</p>}

      {rows.length === 0 ? (
        <p className="border-t border-slate-100 px-5 py-12 text-center text-sm text-slate-500">
          {materials.length === 0
            ? "Belum ada bahan. Upload sisa bahan pertamamu."
            : "Bahan tidak ditemukan. Coba kata kunci lain."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {["Bahan", "Stok", "Harga", "Min. Order", "Status", "Diunggah", "Aksi"].map((head) => (
                  <th key={head} className="px-4 py-3 font-semibold first:pl-5">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((material) => {
                const available = isAvailable(material);
                const label = getStockLabel(material);
                return (
                  <tr key={material.id}>
                    <td className="py-3 pl-5 pr-4">
                      <div className="flex items-center gap-3">
                        {material.image ? (
                          <img src={material.image} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                            <Package size={22} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800">{material.name}</p>
                          <p className="text-xs text-slate-500">{material.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 font-semibold">{formatUnit(material.stock, material.unit)}</td>
                    <td className="whitespace-nowrap px-4 font-semibold">{formatRupiah(material.price)}/{material.unit}</td>
                    <td className="whitespace-nowrap px-4">{formatUnit(material.minimumOrder || 1, material.unit)}</td>
                    <td className="px-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={available}
                        aria-label={`Status ${material.name}: ${label}`}
                        disabled={Number(material.stock) <= 0}
                        title={Number(material.stock) <= 0 ? "Isi stok lewat Edit untuk mengaktifkan" : undefined}
                        onClick={() => toggleStatus(material)}
                        className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold disabled:cursor-not-allowed ${
                          available ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span className={`flex h-5 w-9 items-center rounded-full p-0.5 ${available ? "justify-end bg-forest" : "justify-start bg-slate-400"}`}>
                          <span className="h-4 w-4 rounded-full bg-white" />
                        </span>
                        {label}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 text-slate-600">{formatDate(material.createdAt)}</td>
                    <td className="px-4">
                      <div className="flex gap-1.5">
                        <Link to={`/material/${material.id}`} className={iconButton} aria-label={`Lihat ${material.name}`}><Eye size={16} /></Link>
                        <Link to={`/seller/materials/${material.id}/edit`} className={iconButton} aria-label={`Edit ${material.name}`}><Pencil size={16} /></Link>
                        <button type="button" onClick={() => setToDelete(material)} className={`${iconButton} hover:text-red-600`} aria-label={`Hapus ${material.name}`}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          <p>Menampilkan {start + 1}–{start + rows.length} dari {filtered.length} bahan</p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Sebelumnya" disabled={current === 1} onClick={() => setPage(current - 1)} className={iconButton}><ChevronLeft size={18} /></button>
              <span>{current} / {totalPages}</span>
              <button type="button" aria-label="Berikutnya" disabled={current === totalPages} onClick={() => setPage(current + 1)} className={iconButton}><ChevronRight size={18} /></button>
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Hapus bahan?"
        maxWidth="max-w-sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setToDelete(null)}>Batal</Button>
            <Button variant="danger" onClick={handleDelete}>Hapus</Button>
          </>
        }
      >
        {toDelete?.name} akan dihapus dari stok dan tidak tampil lagi di katalog.
      </Modal>
    </section>
  );
}
