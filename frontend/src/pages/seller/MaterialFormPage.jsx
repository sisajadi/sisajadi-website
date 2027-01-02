import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Camera, ChevronLeft, ImagePlus, X } from "lucide-react";
import MaterialCard from "../../components/marketplace/MaterialCard";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import { useAuth } from "../../context/AuthContext";
import { useSellerMaterials } from "../../hooks/useSellerMaterials";
import { IS_DEMO_AUTH } from "../../services/authService";
import { createMaterial, updateMaterial } from "../../services/materialService";
import { fileToJpeg, toJpeg } from "../../utils/image";
import { mockSellers } from "../../utils/mockData";
import { getStoreName } from "../../utils/seller";

const MAX_PHOTOS = 5;
const CONDITIONS = ["Kondisi Sangat Baik", "Kondisi Baik", "Kondisi Campuran"];
const CUTS = ["Potongan Rapi", "Potongan Kecil", "Perca Kecil", "Roll Sisa", "Sisa Percetakan"];
const UNITS = ["kg", "lembar", "roll", "meter", "bundle"];
const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

function Field({ label, required = true, hint, children }) {
  return (
    <label className="block text-sm font-bold text-slate-700">
      <span className="mb-1.5 block">
        {label} {required && <span className="text-orange">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

function CameraModal({ stream, onClose, onCapture }) {
  const video = useRef(null);

  // Sambungkan kamera ke video, lalu matikan saat jendela ditutup.
  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
    return () => stream.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const capture = () => {
    const el = video.current;
    if (!el?.videoWidth) return;
    onCapture(toJpeg(el, el.videoWidth, el.videoHeight));
  };

  return (
    <Modal open onClose={onClose} title="Ambil Foto">
      <video ref={video} autoPlay playsInline muted className="w-full rounded-xl bg-black" />
      <Button onClick={capture} className="mt-4 w-full">Jepret</Button>
    </Modal>
  );
}

function MaterialForm({ material, categories, sellerId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: material?.name ?? "",
    category: material?.category ?? "",
    condition: material?.condition ?? "",
    conditionLabel: material?.conditionLabel ?? "",
    stock: String(material?.stock ?? ""),
    unit: material?.unit ?? "kg",
    weightPerUnitKg: String(material?.weightPerUnitKg ?? ""),
    minimumOrder: String(material?.minimumOrder ?? "1"),
    price: String(material?.price ?? ""),
    description: material?.description ?? "",
  });
  const [images, setImages] = useState(material?.images ?? (material?.image ? [material.image] : []));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [stream, setStream] = useState(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };
  const bind = (key) => ({
    value: form[key],
    onChange: (e) => set(key, e.target.value),
    className: inputClass,
  });

  const addImages = (list) => setImages((prev) => [...prev, ...list].slice(0, MAX_PHOTOS));

  const pickFiles = async (files) => {
    setError("");
    try {
      addImages(await Promise.all([...files].map(fileToJpeg)));
    } catch (err) {
      setError(err.message);
    }
  };

  const openCamera = async () => {
    setError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (alive.current) setStream(media);
      else media.getTracks().forEach((track) => track.stop());
    } catch {
      setError("Kamera tidak bisa dibuka. Izinkan akses kamera atau pilih dari galeri.");
    }
  };

  const isKg = form.unit === "kg";
  const stock = Number(form.stock) || 0;
  const weightPerUnitKg = isKg ? 1 : Number(form.weightPerUnitKg) || 0;
  const shop = IS_DEMO_AUTH
    ? mockSellers.find((item) => item.id === sellerId)
    : material;
  // Backend belum bisa menghapus foto yang sudah tersimpan
  const savedImages = (!IS_DEMO_AUTH && material?.images) || [];

  const values = {
    ...form,
    name: form.name.trim(),
    description: form.description.trim(),
    stock,
    weightPerUnitKg,
    minimumOrder: Number(form.minimumOrder) || 1,
    price: Number(form.price) || 0,
    wasteSaved: Math.round(stock * weightPerUnitKg * 100) / 100,
    image: images[0] ?? null,
    images,
    newImages: images.filter((image) => !savedImages.includes(image)),
    sellerId,
    sellerName: getStoreName(user),
    location: shop?.kelurahan ?? user?.city ?? "",
    kelurahan: shop?.kelurahan,
    kecamatan: shop?.kecamatan,
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (images.length === 0) return setError("Tambahkan minimal satu foto bahan.");
    if (values.minimumOrder > stock) return setError("Minimal order tidak boleh lebih besar dari stok.");

    setSaving(true);
    try {
      if (material) {
        // Stok yang diisi ulang otomatis aktif lagi
        const restocked = Number(material.stock) <= 0;
        await updateMaterial(material.id, {
          ...values,
          status: restocked ? "available" : material.status,
        });
      } else {
        await createMaterial({ ...values, status: "available" });
      }
      navigate("/seller/materials");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
    return undefined;
  };

  return (
    <div className="mx-auto max-w-6xl">
      <button type="button" onClick={() => navigate("/seller/materials")} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-forest">
        <ChevronLeft size={18} /> Kembali ke stok
      </button>
      <h1 className="text-2xl font-extrabold text-slate-800">{material ? "Edit Sisa Bahan" : "Upload Sisa Bahan"}</h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_280px]">
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <section>
            <h2 className="text-sm font-bold text-slate-700">Foto Bahan <span className="text-orange">*</span></h2>
            <p className="mt-0.5 text-xs text-slate-500">Maksimal {MAX_PHOTOS} foto. Foto pertama jadi foto utama.</p>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((image, index) => (
                <div key={index} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200">
                  <img src={image} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
                  {!savedImages.includes(image) && <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                    aria-label={`Hapus foto ${index + 1}`}
                    className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow"
                  >
                    <X size={14} />
                  </button>}
                </div>
              ))}
            </div>
            {images.length < MAX_PHOTOS && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  pickFiles(e.dataTransfer.files);
                }}
                className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-emerald-50/40 p-6"
              >
                <Button onClick={openCamera}><Camera size={18} /> Ambil Foto</Button>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-forest px-4 py-2.5 text-sm font-semibold text-forest focus-within:ring-2 focus-within:ring-forest/20 hover:bg-forest/5">
                  <ImagePlus size={18} /> Pilih dari Galeri
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      pickFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            )}
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nama Bahan">
                <input {...bind("name")} required maxLength={80} placeholder="Contoh: Kain Katun Perca" />
              </Field>
            </div>
            <Field label="Kategori">
              <select {...bind("category")} required>
                <option value="">Pilih kategori</option>
                {categories.map((item) => <option key={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Kondisi Bahan">
              <select {...bind("condition")} required>
                <option value="">Pilih kondisi</option>
                {CONDITIONS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Bentuk Potongan">
              <select {...bind("conditionLabel")} required>
                <option value="">Pilih bentuk</option>
                {CUTS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Satuan">
              <select {...bind("unit")} required>
                {UNITS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label={`Stok (${form.unit})`}>
              <input {...bind("stock")} required type="number" min="0" step={isKg && IS_DEMO_AUTH ? "any" : "1"} placeholder="Contoh: 20" />
            </Field>
            <Field label={`Minimal Order (${form.unit})`}>
              <input {...bind("minimumOrder")} required type="number" min="1" step="1" />
            </Field>
            <Field label={`Harga per ${form.unit} (Rp)`}>
              <input {...bind("price")} required type="number" min="1" step="1" placeholder="Contoh: 15000" />
            </Field>
            {!isKg && (
              <Field label={`Berat per ${form.unit} (kg)`} hint="Untuk menghitung limbah terselamatkan.">
                <input {...bind("weightPerUnitKg")} required type="number" min="0.001" step="any" placeholder="Contoh: 0.5" />
              </Field>
            )}
            <div className="sm:col-span-2">
              <Field label="Deskripsi" required={false}>
                <textarea {...bind("description")} rows={3} maxLength={500} placeholder="Ukuran, warna, atau saran pemanfaatan" />
              </Field>
            </div>
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <Button type="submit" size="lg" loading={saving} className="w-full">
            {material ? "Simpan Perubahan" : "Upload Sekarang"}
          </Button>
        </form>

        <aside className="lg:sticky lg:top-6">
          <h2 className="mb-3 text-sm font-bold text-slate-700">Tampilan di Katalog</h2>
          <div className="pointer-events-none max-w-[280px]">
            <MaterialCard material={{ ...values, name: values.name || "Nama bahan" }} />
          </div>
        </aside>
      </div>

      {stream && (
        <CameraModal
          stream={stream}
          onClose={() => setStream(null)}
          onCapture={(image) => {
            addImages([image]);
            setStream(null);
          }}
        />
      )}
    </div>
  );
}

export default function MaterialFormPage() {
  const { id } = useParams();
  const { materials, categories, loading, sellerId } = useSellerMaterials();

  if (!id) return <MaterialForm key="new" categories={categories} sellerId={sellerId} />;
  if (loading) return <Loader text="Memuat bahan..." />;

  const material = materials.find((item) => String(item.id) === id);
  // Mitra hanya bisa mengubah bahan miliknya
  if (!material) return <Navigate to="/seller/materials" replace />;
  return <MaterialForm key={id} material={material} categories={categories} sellerId={sellerId} />;
}
