import api from "./api";

/*
|--------------------------------------------------------------------------
| SERVICE AUTH
|--------------------------------------------------------------------------
| Mode demo aktif selama VITE_API_BASE_URL belum diisi di file .env, supaya
| login, profil, dan dashboard mitra bisa dites tanpa backend.
| Setelah backend siap: salin .env.example menjadi .env, mode demo mati sendiri.
|
| Mode demo BUKAN autentikasi sungguhan: akun hanya tersimpan di browser ini,
| dan kata sandi tidak diperiksa maupun disimpan.
*/

export const IS_DEMO_AUTH = !import.meta.env.VITE_API_BASE_URL;

const DEMO_TOKEN = "demo-token";
const DEMO_USERS_KEY = "demo_users";

export const DEMO_ACCOUNTS = [
  {
    id: 101,
    name: "Kinaya Arsara",
    email: "pembeli@demo.test",
    phone: "0812-3456-7890",
    city: "Banjarmasin",
    role: "buyer",
  },
  {
    id: 102,
    sellerId: 2, // sama dengan mockSellers id 2
    name: "Konveksi Maju Jaya",
    storeName: "Konveksi Maju Jaya",
    email: "mitra@demo.test",
    phone: "0812-0000-0000",
    city: "Banjarmasin",
    role: "seller",
  },
];

const readDemoUsers = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_USERS_KEY));
    if (!Array.isArray(saved)) return DEMO_ACCOUNTS;
    // Lengkapi akun demo yang tersimpan sebelum ada field baru
    return saved.map((user) => ({
      ...DEMO_ACCOUNTS.find((account) => account.id === user.id),
      ...user,
    }));
  } catch {
    return DEMO_ACCOUNTS;
  }
};

const saveDemoUsers = (users) =>
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));

// Mitra yang mendaftar sendiri di mode demo, agar etalasenya bisa dibuka
export const getDemoSellers = () =>
  IS_DEMO_AUTH
    ? readDemoUsers()
        .filter((user) => user.role === "seller" && !user.sellerId)
        .map((user) => ({
          id: user.id,
          name: user.storeName || user.name,
          type: "Mitra Usaha",
          description: "Mitra SisaJadi yang menjual bahan sisa produksi.",
          verified: false,
          location: user.city,
        }))
    : [];

const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

const demoAuth = {
  async login({ email }) {
    const user = readDemoUsers().find((item) => sameEmail(item.email, email));
    if (!user) {
      throw new Error("Email belum terdaftar. Silakan daftar dulu.");
    }
    return { token: DEMO_TOKEN, user };
  },

  async register({ password: _password, ...profile }) {
    const users = readDemoUsers();
    if (users.some((item) => sameEmail(item.email, profile.email))) {
      throw new Error("Email sudah terdaftar. Silakan masuk.");
    }
    const user = { id: Date.now(), ...profile };
    saveDemoUsers([...users, user]);
    return { token: DEMO_TOKEN, user };
  },

  async getProfile() {
    const current = JSON.parse(localStorage.getItem("user"));
    const user = readDemoUsers().find((item) => item.id === current?.id);
    if (!user) throw new Error("Sesi demo tidak ditemukan.");
    return { user };
  },

  async updateProfile(payload) {
    const current = JSON.parse(localStorage.getItem("user"));
    const users = readDemoUsers();
    if (
      users.some(
        (item) => item.id !== current.id && sameEmail(item.email, payload.email)
      )
    ) {
      throw new Error("Email sudah dipakai akun lain.");
    }
    const user = { ...current, ...payload };
    saveDemoUsers(users.map((item) => (item.id === user.id ? user : item)));
    return { user };
  },
};

const apiAuth = {
  login: async (credentials) => (await api.post("/auth/login", credentials)).data,
  register: async (payload) => (await api.post("/auth/register", payload)).data,
  getProfile: async () => (await api.get("/auth/profile")).data,
  updateProfile: async (payload) => (await api.put("/auth/profile", payload)).data,
};

export default IS_DEMO_AUTH ? demoAuth : apiAuth;
