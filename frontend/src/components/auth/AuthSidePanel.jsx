import { Handshake, Leaf, Sprout } from "lucide-react";
import authTop from "../../assets/auth-top.jpg";
import authBottom from "../../assets/auth-bottom.jpg";

// Panel foto di sisi kiri halaman masuk & daftar (hanya layar besar)
export default function AuthSidePanel({ title, text }) {
  return (
    <div className="relative hidden overflow-hidden bg-[#1A5235] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="relative flex h-1/2 w-full">
        <img
          src={authTop}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="relative flex h-1/2 w-full">
        <img
          src={authBottom}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#B4470F]/90 via-[#3B2A14]/80 to-[#0E3B24]/90" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

      <div className="absolute inset-0 z-10 flex flex-col justify-center px-10 py-10 xl:px-16">
        <p className="mb-3 inline-flex w-fit items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
          Ekonomi Sirkular untuk Semua
        </p>
        <h2 className="max-w-lg text-3xl font-bold leading-tight text-white drop-shadow-sm xl:text-[42px] xl:leading-[1.15]">
          {title}
        </h2>
        <div className="mt-5 flex items-center gap-3">
          <span className="h-px w-12 bg-orange" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#7FBF9A]" />
          <span className="h-px w-20 bg-white/30" />
        </div>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-sm xl:text-base">
          {text}
        </p>

        <div className="mt-8 space-y-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A7E3C1] ring-1 ring-white/15 backdrop-blur-sm">
              <Leaf size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white drop-shadow-sm">
                Ramah Lingkungan
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">
                Kurangi limbah dengan memberi bahan sisa kesempatan kedua.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F6C28B] ring-1 ring-white/15 backdrop-blur-sm">
              <Handshake size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white drop-shadow-sm">
                Dukung UMKM Lokal
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">
                Perkuat pelaku usaha dan pengrajin di sekitar Anda.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A7E3C1] ring-1 ring-white/15 backdrop-blur-sm">
              <Sprout size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white drop-shadow-sm">
                Ciptakan Peluang Baru
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/80 drop-shadow-sm">
                Ubah sisa produksi jadi produk bernilai dan sumber penghasilan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
