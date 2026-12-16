import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  Save,
  ImagePlus,
  CheckCircle2,
} from "lucide-react";

const initialForm = {
  name: "",
  category: "",
  description: "",
  stock: "",
  unit: "kg",
  price: "",
  location: "",
};

const categories = [
  "Kain Konveksi",
  "Kertas Percetakan",
  "Kayu",
  "Akrilik",
  "Plastik",
  "Logam",
  "Lainnya",
];

function MaterialFormPage({
  initialData = null,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (initialData) {
      setForm({
        ...initialForm,
        ...initialData,
        stock: String(initialData.stock ?? ""),
        price: String(initialData.price ?? ""),
      });
    } else {
      setForm(initialForm);
    }
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const materialData = {
      ...form,
      stock: Number(form.stock),
      price: Number(form.price),
      status:
        Number(form.stock) === 0
          ? "Habis"
          : Number(form.stock) <= 15
            ? "Stok Menipis"
            : "Tersedia",
    };

    onSave?.(materialData);
  };

  return (
    <div className="min-h-screen bg-cream p-5 md:p-8">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={onCancel}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-forest hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Kembali ke Dashboard
        </button>

        <div className="mb-7">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-white">
            <Package size={24} />
          </div>

          <h1 className="text-2xl font-extrabold text-forest md:text-3xl">
            {initialData ? "Edit Bahan Produksi" : "Tambah Bahan Produksi"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Lengkapi informasi bahan sisa produksi yang ingin ditawarkan.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-8"
        >
          <div>
            <h2 className="font-bold text-forest">Informasi Bahan</h2>
            <p className="mt-1 text-xs text-slate-500">
              Tanda * menunjukkan kolom wajib diisi.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Nama Bahan *
              </label>
              <input
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Contoh: Kain Katun Perca"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Kategori *
              </label>
              <select
                required
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest"
              >
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Deskripsi Bahan *
            </label>
            <textarea
              required
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Jelaskan kondisi dan kualitas bahan..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Jumlah Stok *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                placeholder="Contoh: 50"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Satuan *
              </label>
              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-forest"
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="gram">Gram (g)</option>
                <option value="lembar">Lembar</option>
                <option value="meter">Meter</option>
                <option value="pcs">Pcs</option>
                <option value="karung">Karung</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Harga per Satuan (Rp) *
              </label>
              <input
                required
                type="number"
                min="1"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Contoh: 25000"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Lokasi Bahan *
              </label>
              <input
                required
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Contoh: Banjarmasin"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Foto Bahan
            </label>
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <ImagePlus size={30} className="mb-3 text-slate-400" />
              <p className="text-sm font-semibold text-slate-600">
                Unggah foto akan diintegrasikan dengan backend.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Fitur foto belum aktif.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900"
            >
              <Save size={18} />
              {initialData ? "Simpan Perubahan" : "Simpan Bahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MaterialFormPage;
