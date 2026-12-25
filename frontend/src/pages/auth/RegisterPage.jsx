import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Mail, MapPin, Phone, Scissors, Store, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import PasswordInput from "../../components/common/PasswordInput";
import Select from "../../components/common/Select";
import AuthSidePanel from "../../components/auth/AuthSidePanel";
import { CITIES } from "../../utils/cities";
import logoIcon from "../../assets/logo-icon.png";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    // /register?role=seller langsung memilih Mitra Penjual
    role: searchParams.get("role") === "seller" ? "seller" : "buyer",
    storeName: "",
    agreeTerms: false,
  });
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
        aria-pressed={active}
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
      <AuthSidePanel
        title="Bergabung dalam Ekosistem Ekonomi Sirkular"
        text="Sisa produksi bukan akhir, tapi awal dari peluang baru. Bersama SisaJadi, kreasikan nilai, dukung lingkungan, dan tumbuhkan ekonomi yang berkelanjutan."
      />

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

            <Select
              label="Kota / Domisili"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Pilih kota / domisili Anda"
              options={CITIES}
              icon={MapPin}
              required
            />

            <PasswordInput
              label="Buat Password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
              minLength={6}
              required
            />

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
