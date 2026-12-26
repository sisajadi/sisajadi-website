import { useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, CircleHelp, Leaf, X } from "lucide-react";

const types = ["Kain", "Kertas", "Kayu", "Akrilik", "Plastik", "Logam", "Lainnya"];
const conditions = ["Sangat baik", "Baik", "Ada sedikit cacat"];
const aliases = { "Kain Konveksi": "Kain", "Kertas Percetakan": "Kertas" };
const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

// Menggambar foto ke canvas berukuran maksimal 640 px agar hemat penyimpanan.
function toJpeg(source, width, height) {
  const scale = Math.min(1, 640 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-bold">
      <span className="mb-2 block">{label} <span className="text-[#e87d25]">*</span></span>
      {children}
    </label>
  );
}

function MaterialFormPage({ initialData = null, onSave, onCancel }) {
  const unit = initialData?.unit ?? "kg";
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    category: aliases[initialData?.category] ?? initialData?.category ?? "",
    stock: String(initialData?.stock ?? ""),
    condition: initialData?.condition ?? "",
    price: String(initialData?.price ?? ""),
    image: initialData?.image ?? "",
  });
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const [stream, setStream] = useState(null);
  const video = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  // Sambungkan kamera ke video, lalu matikan saat jendela ditutup.
  useEffect(() => {
    if (!stream) return undefined;
    if (video.current) video.current.srcObject = stream;
    return () => stream.getTracks().forEach((t) => t.stop());
  }, [stream]);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setError(""); };
  const bind = (key) => ({ required: true, value: form[key], onChange: (e) => set(key, e.target.value), className: inputClass });

  const openCamera = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true });
      if (alive.current) setStream(media);
      else media.getTracks().forEach((t) => t.stop());
    } catch {
      setError("Kamera tidak bisa dibuka. Izinkan akses kamera atau pilih dari galeri.");
    }
  };

  const capture = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    set("image", toJpeg(v, v.videoWidth, v.videoHeight));
    setStream(null);
  };

  const pickFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Pilih file gambar dengan ukuran maksimal 5 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { set("image", toJpeg(img, img.width, img.height)); URL.revokeObjectURL(url); };
    img.onerror = () => { setError("Gambar tidak bisa dibaca. Coba file JPG atau PNG."); URL.revokeObjectURL(url); };
    img.src = url;
  };

  const submit = (event) => {
    event.preventDefault();
    const stock = Number(form.stock);
    const price = Number(form.price);
    if (!(price > 0)) return setError("Harga harus lebih dari 0.");
    const keepVariant = initialData?.variant && !initialData.variant.startsWith("Kondisi");
    const soldOut = stock === 0 || (initialData?.status === "Habis" && stock === Number(initialData.stock));
    onSave?.({
      ...form,
      name: form.name.trim() || `Sisa ${form.category}`,
      variant: keepVariant ? initialData.variant : `Kondisi: ${form.condition}`,
      unit,
      stock,
      price,
      status: soldOut ? "Habis" : stock <= 15 ? "Stok Menipis" : "Tersedia",
    });
  };

  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-slate-50 text-left text-slate-800">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <button type="button" onClick={onCancel} aria-label="Kembali"><ChevronLeft /></button>
        <h1 className="text-lg font-bold">{initialData ? "Edit Sisa Bahan" : "Upload Sisa Bahan"}</h1>
        <button type="button" onClick={() => setHelp(!help)} aria-label="Bantuan"><CircleHelp /></button>
      </header>

      <form onSubmit={submit} className="mx-auto grid max-w-5xl items-start gap-6 p-6 lg:grid-cols-2">
        {help && (
          <p className="rounded-xl bg-emerald-50 p-4 text-sm lg:col-span-2">
            Tambahkan foto yang terang, pilih jenis dan kondisi bahan, lalu isi jumlah dan harga per satuan.
          </p>
        )}

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <div aria-hidden="true" className="relative mx-auto flex h-40 max-w-xs items-center justify-center rounded-[45%] bg-emerald-50 text-forest">
            <Camera size={110} strokeWidth={1.5} />
            <Leaf size={46} className="absolute bottom-3 left-3 -rotate-90" />
            <Leaf size={32} className="absolute bottom-6 right-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold">Unggah Foto Bahan</h2>
            <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">Ambil foto atau pilih dari galeri untuk menambahkan stok bahan sisa Anda.</p>
          </div>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}
            className="rounded-2xl border-2 border-dashed border-slate-300 p-5"
          >
            {form.image && <img src={form.image} alt="Pratinjau bahan" className="mx-auto mb-3 max-h-48 rounded-xl object-contain" />}
            <button type="button" onClick={openCamera} className="mx-auto flex flex-col items-center font-bold text-forest">
              <Camera size={32} /> Ambil Foto
            </button>
            <label className="mt-1 block cursor-pointer text-sm text-slate-600 underline focus-within:text-forest">
              atau pilih dari galeri
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { pickFile(e.target.files[0]); e.target.value = ""; }} />
            </label>
            {form.image && <button type="button" onClick={() => set("image", "")} className="mt-3 text-sm text-red-600">Hapus foto</button>}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <Field label="Jenis Bahan">
            <select {...bind("category")}>
              <option value="">Pilih jenis bahan</option>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <label className="block text-sm font-bold">
            <span className="mb-2 block">Nama Bahan (opsional)</span>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={80} placeholder="Contoh: Kain Katun Perca" className={inputClass} />
          </label>
          <Field label={unit === "kg" ? "Berat (kg)" : `Jumlah (${unit})`}>
            <input {...bind("stock")} type="number" min="0" step="any" placeholder="Contoh: 5" />
          </Field>
          <Field label="Kondisi Bahan">
            <select {...bind("condition")}>
              <option value="">Pilih kondisi</option>
              {conditions.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label={`Harga per ${unit} (Rp)`}>
            <input {...bind("price")} type="number" min="1" placeholder="Contoh: 15000" />
          </Field>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="w-full rounded-full bg-forest py-4 font-bold text-white hover:brightness-110">
            {initialData ? "Simpan Perubahan" : "Upload Sekarang"}
          </button>
        </section>
      </form>

      {stream && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div role="dialog" aria-label="Kamera" className="w-full max-w-lg rounded-2xl bg-white p-4">
            <button type="button" onClick={() => setStream(null)} aria-label="Tutup kamera" className="mb-2 ml-auto block"><X /></button>
            <video ref={video} autoPlay playsInline muted className="w-full rounded-xl bg-black" />
            <button type="button" onClick={capture} className="mt-4 w-full rounded-full bg-forest py-3 font-bold text-white">Jepret</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaterialFormPage;