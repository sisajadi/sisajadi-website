import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Store,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  Leaf,
  Handshake,
  Sprout,
  Check,
  Scissors,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import logoIcon from "../../assets/logo-icon.png";
import registerTop from "../../assets/register-top.jpg.jpg";
import registerBottom from "../../assets/register-bottom.jpg.jpg";

const CITIES = [
  "Bandung",
  "Jakarta",
  "Surabaya",
  "Yogyakarta",
  "Semarang",
  "Medan",
  "Makassar",
  "Denpasar",
  "Palembang",
  "Lainnya",
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    role: "buyer",
    storeName: "",
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Nama lengkap / nama usaha wajib diisi.");
      return;
    }
    if (!form.email.trim()) {
      setError("Email wajib diisi.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }
    if (!form.city) {
      setError("Kota / domisili wajib dipilih.");
      return;
    }
    if (form.password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (form.role === "seller" && !form.name.trim()) {
      setError("Nama usaha/toko wajib diisi untuk Mitra Penjual.");
      return;
    }
    if (!form.agreeTerms) {
      setError("Anda harus menyetujui Syarat & Ketentuan serta Kebijakan Privasi.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
      phone: form.phone.trim(),
      city: form.city,
    };
    if (form.role === "seller") {
      payload.storeName = form.name.trim();
    }

    setLoading(true);
    try {
      const result = await register(payload);
      const role = result?.user?.role || form.role;
      setSuccess("Pendaftaran berhasil. Mengalihkan...");
      const target = role === "seller" ? "/seller/dashboard" : "/";
      if (result?.token && result?.user) {
        navigate(target, { replace: true });
      } else {
        setTimeout(() => navigate("/login", { replace: true }), 800);
      }
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Gagal mendaftar. Silakan coba lagi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const roleOption = (value, title, desc, Icon) => {
    const active = form.role === value;
    return (
      <button
        type="button"
        onClick={() => handleRoleChange(value)}
        className={`relative flex min-h-[118px] w-full flex-col items-center justify-center rounded-xl border px-3 py-4 text-center transition-all ${
          active
            ? "border-2 border-[#1B5E3A] bg-white"
            : "border border-slate-200 bg-white hover:border-slate-300"
        }`}
      >
        {active && (
          <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1B5E3A] text-white">
            <Check size={12} strokeWidth={3} aria-hidden="true" />
          </span>
        )}
        <span
          className={`mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full ${
            active ? "bg-[#1B5E3A]/10 text-[#1B5E3A]" : "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
        <p className={`text-sm font-semibold leading-snug ${active ? "text-[#1B5E3A]" : "text-slate-800"}`}>
          {title}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{desc}</p>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#1A5235] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="relative flex h-1/2 w-full">
          <img
            src={registerTop}
            alt="Proses produksi dan kerajinan"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="relative flex h-1/2 w-full">
          <img
            src={registerBottom}
            alt="Hasil kerajinan bahan sisa"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/80" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

        <div className="absolute inset-0 z-10 flex flex-col justify-center px-10 py-10 xl:px-16">
          <p className="mb-3 inline-flex w-fit items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
            Ekonomi Sirkular untuk Semua
          </p>
          <h2 className="max-w-lg text-3xl font-bold leading-tight text-white drop-shadow-sm xl:text-[42px] xl:leading-[1.15]">
            Bergabung dalam Ekosistem Ekonomi Sirkular
          </h2>
          <div className="mt-5 flex items-center gap-3">
            <span className="h-px w-12 bg-orange" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#7FBF9A]" />
            <span className="h-px w-20 bg-white/30" />
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-sm xl:text-base">
            Sisa produksi bukan akhir, tapi awal dari peluang baru. Bersama SisaJadi,
            kreasikan nilai, dukung lingkungan, dan tumbuhkan ekonomi yang berkelanjutan.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A7E3C1] ring-1 ring-white/15 backdrop-blur-sm">
                <Leaf size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white drop-shadow-sm">Ramah Lingkungan</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">Kurangi limbah dengan memberi bahan sisa kesempatan kedua.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F6C28B] ring-1 ring-white/15 backdrop-blur-sm">
                <Handshake size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white drop-shadow-sm">Dukung UMKM Lokal</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">Perkuat pelaku usaha dan pengrajin di sekitar Anda.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A7E3C1] ring-1 ring-white/15 backdrop-blur-sm">
                <Sprout size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white drop-shadow-sm">Ciptakan Peluang Baru</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">Ubah sisa produksi jadi produk bernilai dan sumber penghasilan.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <Link to="/" className="inline-block">
              <img src={logoIcon} alt="Logo SisaJadi" className="mx-auto h-14 w-auto object-contain" />
              <span className="mt-2 block text-2xl font-bold tracking-tight text-forest">SisaJadi</span>
            </Link>
            <h1 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">Daftar Akun Baru</h1>
            <p className="mt-2 text-sm text-slate-600">
              Buat akun untuk mulai berbelanja atau berjualan bahan sisa.
            </p>
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              {roleOption(
                "buyer",
                "Pembeli / Crafter",
                "Saya ingin membeli bahan sisa untuk kebutuhan kreasi",
                Scissors
              )}
              {roleOption(
                "seller",
                "Mitra Penjual (Konveksi/Percetakan)",
                "Saya ingin menjual bahan sisa produksi usaha saya",
                Store
              )}
            </div>

            <Input
              label="Nama Lengkap / Nama Usaha"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Masukkan nama lengkap atau nama usaha"
              icon={form.role === "seller" ? Store : User}
              autoComplete="name"
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Masukkan email aktif"
              icon={Mail}
              autoComplete="email"
              required
            />

            <Input
              label="Nomor WhatsApp"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="08xxxxxxxxxx"
              icon={Phone}
              autoComplete="tel"
              required
            />

            <div className="w-full">
              <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-slate-700">
                Kota / Domisili
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <MapPin size={18} aria-hidden="true" />
                </span>
                <select
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
                >
                  <option value="">Pilih kota / domisili Anda</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                  </svg>
                </span>
              </div>
            </div>

            <div className="w-full">
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Buat Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock size={18} aria-hidden="true" />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={form.agreeTerms}
                onChange={handleChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-forest focus:ring-forest/30"
                required
              />
              <span className="leading-snug">
                Saya setuju dengan{" "}
                <span className="font-semibold text-[#1B5E3A]">Syarat &amp; Ketentuan</span>{" "}
                serta{" "}
                <span className="font-semibold text-[#D96B27]">Kebijakan Privasi</span> SisaJadi
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D96B27] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#c25d1f] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  aria-hidden="true"
                />
              )}
              Daftar Sekarang
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Sudah punya akun?{" "}
            <Link to="/login" className="font-semibold text-[#D96B27] hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
