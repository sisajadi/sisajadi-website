import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Store, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "buyer",
    storeName: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    if (form.password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (form.role === "seller" && !form.storeName.trim()) {
      setError("Nama usaha/toko wajib diisi untuk Mitra Usaha.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    };
    if (form.role === "seller") {
      payload.storeName = form.storeName.trim();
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

  const roleOption = (value, title, desc) => {
    const active = form.role === value;
    return (
      <button
        type="button"
        onClick={() => handleRoleChange(value)}
        className={`rounded-xl border p-3 text-left transition-colors ${
          active
            ? "border-forest bg-forest/5 ring-1 ring-forest/30"
            : "border-slate-200 bg-white hover:border-slate-300"
        }`}
      >
        <p className={`text-sm font-semibold ${active ? "text-forest" : "text-slate-800"}`}>
          {title}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
      </button>
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-forest text-sm font-bold text-white">
              SJ
            </span>
            <span className="text-2xl font-bold text-forest">SisaJadi</span>
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-slate-800">Buat Akun Baru</h1>
          <p className="mt-1 text-sm text-slate-600">
            Bergabung dalam ekosistem ekonomi sirkular SisaJadi.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="mb-2 block text-sm font-medium text-slate-700">Daftar sebagai</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {roleOption("buyer", "Pembeli / Crafter", "Cari bahan sisa untuk karya")}
              {roleOption("seller", "Mitra Usaha", "Jual sisa produksi Anda")}
            </div>
          </div>

          <Input
            label="Nama Lengkap"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Nama lengkap Anda"
            icon={User}
            autoComplete="name"
            required
          />

          {form.role === "seller" && (
            <Input
              label="Nama Usaha / Toko"
              name="storeName"
              type="text"
              value={form.storeName}
              onChange={handleChange}
              placeholder="Contoh: Percetakan Maju Jaya"
              icon={Store}
              required
            />
          )}

          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            icon={Mail}
            autoComplete="email"
            required
          />
          <Input
            label="Kata Sandi"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimal 6 karakter"
            icon={Lock}
            autoComplete="new-password"
            required
          />
          <Input
            label="Konfirmasi Kata Sandi"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Ulangi kata sandi"
            icon={Lock}
            autoComplete="new-password"
            required
          />

          <Button type="submit" className="w-full" loading={loading}>
            <UserPlus size={18} />
            Daftar
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link to="/login" className="font-semibold text-orange hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
