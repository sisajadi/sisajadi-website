import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, MapPin, Phone, Store, LogOut, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import { CITIES } from "../../utils/cities";

export default function BuyerProfilePage() {
  const { user, role, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    storeName: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        city: user.city || "",
        storeName: user.storeName || user.store_name || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city,
      };
      if (role === "seller") payload.storeName = form.storeName.trim();
      await updateProfile(payload);
      setSuccess("Profil berhasil diperbarui.");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Gagal memperbarui profil.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const roleLabel = role === "seller" ? "Mitra Usaha" : "Pembeli / Crafter";
  const roleVariant = role === "seller" ? "orange" : "green";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-forest">Profil Saya</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola informasi akun SisaJadi Anda.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
              <User size={28} />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-800">
                {user?.name || "Pengguna"}
              </p>
              <p className="text-sm text-slate-500">{user?.email || "-"}</p>
              <div className="mt-2">
                <Badge variant={roleVariant}>{roleLabel}</Badge>
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} className="self-start">
            <LogOut size={16} />
            Keluar
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Edit Profil</h2>
        <p className="mt-1 text-sm text-slate-500">Perbarui informasi dasar akun Anda.</p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="Nama Lengkap"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            icon={User}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            icon={Mail}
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
          />
          <Select
            label="Kota / Domisili"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Pilih kota / domisili"
            options={CITIES}
            icon={MapPin}
          />
          {role === "seller" && (
            <Input
              label="Nama Usaha / Toko"
              name="storeName"
              type="text"
              value={form.storeName}
              onChange={handleChange}
              icon={Store}
            />
          )}
          <div className="pt-2">
            <Button type="submit" loading={saving}>
              <Save size={16} />
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
