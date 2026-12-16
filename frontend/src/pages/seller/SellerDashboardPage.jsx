import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Package,
  Plus,
  ShoppingBag,
  MessageCircle,
  Wallet,
  Recycle,
  Search,
  Bell,
  Menu,
  X,
  ArrowUpRight,
  Trash2,
  Eye,
  Pencil,
  Leaf,
  ChevronRight,
} from "lucide-react";

import {
  sellerStats,
  sellerMaterials,
  formatRupiah,
} from "../../utils/mockSellerData";

import MaterialFormPage from "./MaterialFormPage";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Stok Bahan", icon: Package },
  { label: "Tambah Bahan", icon: Plus },
  { label: "Pesanan Masuk", icon: ShoppingBag },
  { label: "Chat Negosiasi", icon: MessageCircle },
];

const statIcons = {
  wallet: Wallet,
  recycle: Recycle,
  "shopping-bag": ShoppingBag,
};

function SellerDashboardPage() {
  const [materials, setMaterials] = useState(sellerMaterials);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [editingMaterial, setEditingMaterial] = useState(null);

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) =>
      `${material.name} ${material.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [materials, search]);

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus bahan ini?"
    );

    if (confirmed) {
      setMaterials((current) =>
        current.filter((material) => material.id !== id)
      );
    }
  };

  const handleAddMaterial = () => {
    setEditingMaterial(null);
    setActiveMenu("Tambah Bahan");
  };

  const handleEditMaterial = (material) => {
    setEditingMaterial(material);
    setActiveMenu("Tambah Bahan");
  };

  const handleSaveMaterial = (materialData) => {
    if (editingMaterial) {
      setMaterials((current) =>
        current.map((material) =>
          material.id === editingMaterial.id
            ? {
                ...material,
                ...materialData,
                id: editingMaterial.id,
              }
            : material
        )
      );
    } else {
      setMaterials((current) => [
        ...current,
        {
          ...materialData,
          id: Date.now(),
        },
      ]);
    }

    setEditingMaterial(null);
    setActiveMenu("Dashboard");
  };

  if (activeMenu === "Tambah Bahan") {
    return (
      <MaterialFormPage
        initialData={editingMaterial}
        onSave={handleSaveMaterial}
        onCancel={() => {
          setEditingMaterial(null);
          setActiveMenu("Dashboard");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream text-slate-800">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-forest text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-7 py-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Sisa<span className="text-orange-400">Jadi.</span>
            </h1>
            <p className="mt-1 text-xs text-white/60">
              Mitra Industri Dashboard
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-white/40">
            Menu Utama
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeMenu === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    if (item.label === "Tambah Bahan") {
                      handleAddMaterial();
                    } else {
                      setActiveMenu(item.label);
                    }
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-white text-forest shadow-lg"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                  {active && (
                    <ChevronRight size={16} className="ml-auto" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl bg-white/10 p-4">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-400 text-white">
              <Leaf size={21} />
            </div>
            <p className="text-sm font-bold">
              Bisnis Lebih Berkelanjutan
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Salurkan sisa bahan produksi dan bantu kurangi limbah.
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-white/40">
            SisaJadi © 2026
          </p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-500">Halaman Mitra</p>
              <h2 className="text-lg font-bold text-forest">
                {activeMenu}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              aria-label="Notifikasi"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500" />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-slate-800">
                  Mitra SisaJadi
                </p>
                <p className="text-xs text-slate-500">
                  Mitra Industri
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">
                MS
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-medium text-orange-600">
                Selamat datang kembali!
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-forest md:text-3xl">
                Dashboard Mitra Industri
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Pantau pendapatan, stok bahan, dan aktivitas penjualanmu.
              </p>
            </div>

            <button
              onClick={handleAddMaterial}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
            >
              <Plus size={18} />
              Tambah Bahan
            </button>
          </section>

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {sellerStats.map((stat) => {
              const Icon = statIcons[stat.icon];

              return (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>
                      <h3 className="mt-3 text-2xl font-extrabold text-forest">
                        {stat.id === 1
                          ? formatRupiah(stat.value)
                          : `${stat.value.toLocaleString("id-ID")}${
                              stat.unit ? ` ${stat.unit}` : ""
                            }`}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-emerald-50 p-3 text-forest">
                      <Icon size={23} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                    <ArrowUpRight
                      size={15}
                      className="text-emerald-600"
                    />
                    {stat.description}
                  </div>
                </div>
              );
            })}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:p-6">
              <div>
                <h2 className="text-lg font-bold text-forest">
                  Manajemen Stok Bahan
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Daftar bahan sisa produksi yang kamu tawarkan.
                </p>
              </div>

              <div className="relative w-full md:max-w-xs">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari nama bahan..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/10"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Nama Bahan</th>
                    <th className="px-6 py-4 font-semibold">Kategori</th>
                    <th className="px-6 py-4 font-semibold">Stok</th>
                    <th className="px-6 py-4 font-semibold">Harga</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredMaterials.map((material) => (
                    <tr
                      key={material.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {material.name}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {material.category}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                        {material.stock} {material.unit}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-forest">
                        {formatRupiah(material.price)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            material.status === "Tersedia"
                              ? "bg-emerald-50 text-emerald-700"
                              : material.status === "Stok Menipis"
                                ? "bg-orange-50 text-orange-700"
                                : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {material.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            title="Lihat bahan"
                            onClick={() =>
                              alert(
                                `${material.name}\nStok: ${material.stock} ${material.unit}\nHarga: ${formatRupiah(material.price)}`
                              )
                            }
                            className="rounded-lg p-2 text-slate-400 hover:bg-emerald-50 hover:text-forest"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Edit bahan"
                            onClick={() => handleEditMaterial(material)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-orange-50 hover:text-orange-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            title="Hapus bahan"
                            onClick={() => handleDelete(material.id)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredMaterials.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 text-center text-sm text-slate-400"
                      >
                        <Package size={30} className="mx-auto mb-2" />
                        Bahan tidak ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">
                Menampilkan {filteredMaterials.length} dari {materials.length} bahan
              </p>
              <button
                onClick={() => setActiveMenu("Stok Bahan")}
                className="flex items-center gap-1 text-xs font-bold text-forest hover:text-orange-600"
              >
                Lihat semua
                <ArrowUpRight size={14} />
              </button>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-2xl bg-forest p-6 text-white md:p-8">
            <div className="relative z-10 max-w-xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <Leaf size={25} />
              </div>
              <h2 className="text-xl font-extrabold md:text-2xl">
                Bersama Mengurangi Limbah Produksi
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Setiap bahan yang kamu salurkan memiliki kesempatan untuk
                digunakan kembali. Jadikan sisa produksi sebagai sesuatu yang
                lebih bernilai.
              </p>
              <button
                onClick={handleAddMaterial}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-forest transition hover:bg-orange-50"
              >
                Mulai Salurkan Bahan
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/5" />
          </section>
        </div>
      </main>
    </div>
  );
}

export default SellerDashboardPage;
