import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import hero from "./register-hero.jpg";
import logo from "./logo-sisajadi.png";
import "./RegisterPage.css";

const ROLES = [
  { value: "buyer", icon: "✂️", title: "Pembeli / Crafter", desc: "Saya ingin membeli bahan sisa untuk kebutuhan kreasi" },
  { value: "seller", icon: "🏪", title: "Mitra Penjual (Konveksi/Percetakan)", desc: "Saya ingin menjual bahan sisa produksi usaha saya" },
];
const CITIES = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi", "Bandung", "Semarang", "Yogyakarta", "Surakarta", "Surabaya", "Malang", "Denpasar", "Medan", "Palembang", "Pangkalpinang", "Tanjung Pandan", "Makassar"];
const FEATURES = [["🍃", "Ramah Lingkungan"], ["👥", "Dukung UMKM Lokal"], ["📈", "Ciptakan Peluang Baru"]];
const EMPTY = { name: "", email: "", phone: "", city: "", password: "", role: "buyer" };

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [agree, setAgree] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    id: name,
    name,
    required: true,
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { token, user } = await register(form);
      navigate(token && user ? "/" : "/login");
    } catch (err) {
      setError(err.response?.data?.message || "Pendaftaran gagal. Periksa data Anda lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="reg">
      <aside className="reg-hero">
        <div className="reg-intro">
          <h1>Bergabung dalam Ekosistem Ekonomi Sirkular</h1>
          <p>Sisa produksi bukan akhir, tapi awal dari peluang baru. Bersama SisaJadi, kreasikan nilai, dukung lingkungan, dan tumbuhkan ekonomi yang berkelanjutan.</p>
          <ul>
            {FEATURES.map(([icon, text]) => (
              <li key={text}><span aria-hidden="true">{icon}</span>{text}</li>
            ))}
          </ul>
        </div>
        <img src={hero} alt="Pengrajin memotong kain sisa di meja jahit" />
      </aside>

      <section className="reg-panel">
        <form onSubmit={submit}>
          <img className="reg-logo" src={logo} alt="SisaJadi" />
          <h2>Daftar Akun Baru</h2>
          <p className="reg-sub">Buat akun untuk mulai berbelanja atau berjualan bahan sisa</p>

          <div className="reg-roles">
            {ROLES.map((r) => (
              <label key={r.value} className="reg-role">
                <input type="radio" name="role" value={r.value} checked={form.role === r.value}
                  onChange={() => setForm((f) => ({ ...f, role: r.value }))} />
                <span className="reg-icon" aria-hidden="true">{r.icon}</span>
                <strong>{r.title}</strong>
                <small>{r.desc}</small>
              </label>
            ))}
          </div>

          <label htmlFor="name">Nama Lengkap / Nama Usaha</label>
          <input {...bind("name")} placeholder="Masukkan nama lengkap atau nama usaha" />
          <label htmlFor="email">Email</label>
          <input {...bind("email")} type="email" placeholder="Masukkan email aktif" />
          <label htmlFor="phone">Nomor WhatsApp</label>
          <input {...bind("phone")} type="tel" pattern="08[0-9]{8,11}" title="Contoh: 081234567890" placeholder="08xxxxxxxxxx" />
          <label htmlFor="city">Kota / Domisili</label>
          <select {...bind("city")}>
            <option value="" disabled>Pilih kota / domisili Anda</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label htmlFor="password">Buat Password</label>
          <div className="reg-pass">
            <input {...bind("password")} type={show ? "text" : "password"} minLength={8} placeholder="Masukkan password" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan password" : "Tampilkan password"}>
              {show ? "🙈" : "👁️"}
            </button>
          </div>

          <label className="reg-agree">
            <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>Saya setuju dengan <Link to="/syarat">Syarat &amp; Ketentuan</Link> serta <Link to="/privasi">Kebijakan Privasi</Link> SisaJadi</span>
          </label>

          {error && <p className="reg-error" role="alert">{error}</p>}
          <button className="reg-submit" disabled={busy}>{busy ? "Mendaftarkan…" : "Daftar Sekarang"}</button>
          <p className="reg-login">Sudah punya akun? <Link to="/login">Masuk</Link></p>
        </form>
      </section>
    </main>
  );
}