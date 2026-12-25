import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import PasswordInput from "../../components/common/PasswordInput";
import AuthSidePanel from "../../components/auth/AuthSidePanel";
import { DEMO_ACCOUNTS, IS_DEMO_AUTH } from "../../services/authService";
import Button from "../../components/common/Button";
import logoIcon from "../../assets/logo-icon.png";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitLogin = async (credentials) => {
    setError("");
    setLoading(true);
    try {
      const result = await login(credentials);
      const home = result?.user?.role === "seller" ? "/seller/dashboard" : "/";
      navigate(location.state?.from || home, { replace: true });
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

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(form);
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <AuthSidePanel
        title="Selamat Datang Kembali"
        text="Lanjutkan belanja bahan sisa, pantau pesanan, atau kelola stok usahamu di SisaJadi."
      />

      <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <Link to="/" className="inline-block">
              <img src={logoIcon} alt="Logo SisaJadi" className="mx-auto h-14 w-auto object-contain" />
              <span className="mt-2 block text-2xl font-bold tracking-tight text-forest">SisaJadi</span>
            </Link>
            <h1 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">Masuk ke Akun</h1>
            <p className="mt-2 text-sm text-slate-600">
              Kelola dan temukan bahan sisa produksi dengan mudah.
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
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
            <PasswordInput
              label="Kata Sandi"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              required
            />
            <Button type="submit" className="w-full" loading={loading}>
              <LogIn size={18} />
              Masuk
            </Button>
          </form>

          {IS_DEMO_AUTH && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">Mode demo</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                Backend belum terhubung, jadi kata sandi tidak diperiksa. Jangan
                pakai kata sandi aslimu.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <Button
                    key={account.id}
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={() => submitLogin({ email: account.email })}
                  >
                    {account.role === "seller" ? "Coba Mitra" : "Coba Pembeli"}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            Belum punya akun?{" "}
            <Link to="/register" className="font-semibold text-orange hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
