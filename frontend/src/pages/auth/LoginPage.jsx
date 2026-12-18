import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(form);
      const role = result?.user?.role;
      navigate(role === "seller" ? "/seller/dashboard" : "/", { replace: true });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Gagal masuk. Periksa email dan kata sandi Anda.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-forest text-sm font-bold text-white">
              SJ
            </span>
            <span className="text-2xl font-bold text-forest">SisaJadi</span>
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-slate-800">Masuk ke Akun</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola dan temukan bahan sisa produksi dengan mudah.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            placeholder="Masukkan kata sandi"
            icon={Lock}
            autoComplete="current-password"
            required
          />
          <Button type="submit" className="w-full" loading={loading}>
            <LogIn size={18} />
            Masuk
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{" "}
          <Link to="/register" className="font-semibold text-orange hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
