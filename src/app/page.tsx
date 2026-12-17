import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Leaf, Scale, Truck, Wallet } from "lucide-react";
import { db } from "@/prisma/db";
import { formatRupiah } from "@/lib/format";
import { getSession } from "@/lib/session";
import { BrandLogo } from "@/components/ui/BrandLogo";

const PICKUP_STEPS = [
  {
    number: "01",
    title: "Ajukan Jadwal Jemput",
    description:
      "Pilih kategori sampah, perkiraan berat, alamat tersimpan, dan slot waktu langsung dari ponsel Anda.",
    icon: Truck,
  },
  {
    number: "02",
    title: "Penimbangan oleh Petugas",
    description:
      "Petugas datang sesuai jadwal, menimbang berat aktual di lokasi, dan mengonfirmasi nilai rupiah secara transparan.",
    icon: Scale,
  },
  {
    number: "03",
    title: "Saldo Masuk & Tukar Reward",
    description:
      "Saldo digital bertambah otomatis dan siap dicairkan ke e-wallet atau ditukar dengan berbagai reward menarik.",
    icon: Wallet,
  },
];

async function LandingContent() {
  const session = await getSession();
  if (session) {
    if (session.role === "petugas" || session.role === "admin") {
      redirect("/petugas");
    }
    redirect("/dashboard");
  }

  const prices = await db.orm.public.WastePrice.orderBy((w) =>
    w.pricePerKg.desc(),
  ).all();

  return (
    <div
      id="beranda"
      className="min-h-screen overflow-x-clip bg-white text-[#144D24]"
    >
      {/* NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-[#E5EFE6]/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-3 py-3 sm:gap-4 sm:py-4 min-[360px]:px-5 lg:px-8">
          <div className="min-w-0 shrink-0 [&_a>span>span:last-child>span:last-child]:hidden sm:[&_a>span>span:last-child>span:last-child]:inline">
            <BrandLogo href="/" subtitle="Circular Yield Management" />
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-6 lg:gap-8">
            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-7 md:flex"
            >
              <a
                href="#beranda"
                className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E6B3C] uppercase transition-colors hover:text-[#144D24]"
              >
                Beranda
              </a>
              <a
                href="#tentang"
                className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E6B3C] uppercase transition-colors hover:text-[#144D24]"
              >
                Tentang
              </a>
              <a
                href="#tarif"
                className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E6B3C] uppercase transition-colors hover:text-[#144D24]"
              >
                Tarif
              </a>
              <a
                href="#alur"
                className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E6B3C] uppercase transition-colors hover:text-[#144D24]"
              >
                Alur
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#CBE4CE] bg-white px-2.5 font-display text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-[#144D24] uppercase transition-colors hover:bg-[#EDF7EE] sm:px-4 sm:text-xs sm:tracking-[0.08em]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#144D24] px-3 font-display text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-white uppercase shadow-xs transition-colors hover:bg-[#1E6A33] sm:px-5 sm:text-xs sm:tracking-[0.08em]"
              >
                Daftar
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION — Mengacu pada komposisi flat vector hijau & organik */}
        <section className="relative overflow-hidden bg-white pt-8 pb-12 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 sm:gap-12 lg:grid-cols-12 lg:gap-8 lg:px-8">
            {/* Kolom Kiri: Headline, Deskripsi, CTA Pill */}
            <div className="relative z-10 min-w-0 space-y-6 lg:col-span-5">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#EDF7EE] px-3.5 py-1.5 font-display text-[10px] leading-tight font-semibold tracking-[0.06em] text-[#1E6A33] uppercase sm:text-[11px] sm:tracking-[0.08em]">
                <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Layanan Jemput Sampah Warga
              </div>

              <h1 className="font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-[#144D24] uppercase sm:text-5xl lg:text-[2.75rem] xl:text-[3.4rem]">
                Setor Sampah
                <br />
                Jadi Saldo
              </h1>

              <p className="max-w-md text-sm leading-relaxed font-medium text-[#467A51] sm:text-base">
                Laporkan sampah terpilah siap angkut langsung dari ponsel Anda.
                Petugas datang sesuai jadwal, menimbang berat aktual di rumah,
                dan nilai rupiah langsung masuk ke saldo digital Anda.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/register"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#144D24] px-7 font-display text-xs font-semibold tracking-[0.1em] text-white uppercase shadow-sm transition-colors hover:bg-[#1E6A33] sm:w-auto"
                >
                  Daftar Akun Warga
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#tarif"
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#CBE4CE] bg-white px-6 font-display text-xs font-semibold tracking-[0.08em] text-[#144D24] uppercase transition-colors hover:bg-[#EDF7EE] sm:w-auto"
                >
                  Lihat Tarif
                </a>
              </div>
            </div>

            {/* Kolom Kanan: Organic Mint Blob + 3 Lingkaran Mengambang + Ilustrasi */}
            <div className="relative flex min-w-0 items-center justify-center lg:col-span-7">
              <div className="relative mx-auto flex aspect-[640/540] w-full max-w-[380px] items-end justify-center px-2 pb-5 sm:max-w-[520px] sm:pb-7 lg:max-w-[620px]">
                {/* Bentuk Organic Blob + Lingkaran Dekoratif */}
                <svg
                  viewBox="0 0 640 540"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full select-none"
                >
                  {/* Lingkaran kecil atas */}
                  <circle cx="265" cy="48" r="14" fill="#9ED8A2" />
                  {/* Lingkaran sedang kiri bawah */}
                  <circle cx="62" cy="408" r="24" fill="#9ED8A2" />
                  {/* Lingkaran sedang kanan */}
                  <circle cx="592" cy="188" r="22" fill="#9ED8A2" />
                  {/* Shape Organic Blob Utama */}
                  <path
                    d="M168 128C222 104 294 148 344 108C396 66 466 36 520 76C572 114 540 184 562 248C584 312 608 378 562 436C516 494 424 510 340 500C256 490 146 488 96 420C50 356 74 282 86 226C98 168 118 150 168 128Z"
                    fill="#9ED8A2"
                  />
                </svg>

                {/* Ilustrasi Karakter (PNG Transparan di public/images/hero-recycle.png) */}
                <Image
                  src="/images/hero-recycle.png"
                  alt="Ilustrasi dua petugas memilah sampah ke tempat sampah daur ulang hijau dan biru"
                  width={600}
                  height={480}
                  priority
                  className="relative z-10 h-auto w-[96%] max-w-full object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION TARIF SAMPAH TERKINI */}
        <section
          id="tarif"
          className="scroll-mt-20 border-y border-[#E5EFE6] bg-[#F8FCF6] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E7D32] uppercase">
                  Harga Resmi
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#144D24] uppercase sm:text-3xl">
                  Tarif Sampah Terkini
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#467A51]">
                  Tarif resmi per kilogram yang berlaku saat petugas
                  menyelesaikan penimbangan di lokasi Anda.
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-full border border-[#CBE4CE] bg-white px-5 font-display text-xs font-semibold tracking-[0.06em] text-[#144D24] transition-colors hover:bg-[#EDF7EE] sm:w-auto"
              >
                Mulai Setor Sekarang
              </Link>
            </div>

            {prices.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-[#DCECE0] bg-white p-6 text-center text-sm text-[#467A51]">
                Tarif sampah belum tersedia saat ini.
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {prices.map((item, idx) => {
                  const isAmberAccent = idx % 2 === 1;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCECE0] bg-white p-4 transition-colors hover:border-[#9ED8A2] sm:gap-4 sm:p-5"
                    >
                      <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold uppercase sm:h-10 sm:w-10 ${
                            isAmberAccent
                              ? "bg-[#FFF5D6] text-[#B87D00]"
                              : "bg-[#E5F4E7] text-[#144D24]"
                          }`}
                        >
                          {(item.wasteType || "SM").slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm leading-snug font-bold break-words text-[#144D24]">
                            {item.label || item.wasteType}
                          </p>
                          <p className="font-mono text-[11px] break-words text-[#5B7C62]">
                            {item.wasteType}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-display text-base font-extrabold whitespace-nowrap text-[#1E6A33] tabular-nums">
                          {formatRupiah(item.pricePerKg)}
                        </p>
                        <p className="text-[11px] font-medium text-[#5B7C62]">
                          per kg
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SECTION ALUR PENJEMPUTAN */}
        <section id="alur" className="scroll-mt-20 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <div className="mx-auto max-w-xl text-center">
              <p className="font-display text-xs font-semibold tracking-[0.12em] text-[#2E7D32] uppercase">
                Cara Kerja
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#144D24] uppercase sm:text-3xl">
                Alur Penjemputan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#467A51]">
                Tiga langkah ringkas untuk mengubah sampah rumah tangga yang
                sudah terpilah menjadi saldo digital.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-3">
              {PICKUP_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="relative rounded-3xl border border-[#E0EDE2] bg-[#F8FCF6] p-5 transition-colors hover:border-[#9ED8A2] sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#9ED8A2]/50 text-[#144D24]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-2xl font-extrabold text-[#B8DFBB]">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-[#144D24]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#467A51]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION TENTANG / CTA BANNER (dengan aksen daun organik lembut) */}
        <section
          id="tentang"
          className="scroll-mt-20 bg-white px-5 pb-12 sm:pb-16 lg:px-8 lg:pb-20"
        >
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#144D24] px-5 py-10 text-white sm:px-10 sm:py-12 lg:px-14 lg:py-16">
            {/* Dekorasi daun flat vektor di sudut kanan bawah */}
            <svg
              viewBox="0 0 260 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-6 h-48 w-64 opacity-25 select-none"
            >
              <path
                d="M250 198C190 190 120 156 96 90C156 92 214 128 250 198Z"
                fill="#9ED8A2"
              />
              <path
                d="M252 198C226 130 226 62 246 12C196 42 162 104 176 198H252Z"
                fill="#B8DFBB"
              />
              <path
                d="M190 198C148 164 82 146 20 154C62 188 122 202 190 198Z"
                fill="#6FB978"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-3">
                <p className="font-display text-xs font-semibold tracking-[0.14em] text-[#9ED8A2] uppercase">
                  Circular Yield Management
                </p>
                <h2 className="font-display text-2xl leading-tight font-extrabold tracking-tight uppercase sm:text-3xl">
                  Siap Mulai Pilah &amp; Setor Sampah dari Rumah?
                </h2>
                <p className="text-sm leading-relaxed text-[#D8EED9]">
                  Daftar sebagai warga untuk menjadwalkan penjemputan, atau
                  masuk ke portal petugas dan admin untuk mengelola penimbangan.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/register"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-white px-5 text-center font-display text-[11px] leading-snug font-bold tracking-[0.08em] text-[#144D24] uppercase transition-colors hover:bg-[#E5F4E7] sm:w-auto sm:px-7 sm:text-xs"
                >
                  Daftar Akun Warga
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#9ED8A2]/70 px-5 text-center font-display text-[11px] leading-snug font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-white/10 sm:w-auto sm:px-6 sm:text-xs"
                >
                  Masuk Warga / Petugas
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#E5EFE6] bg-[#F8FCF6]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:flex-row sm:text-left lg:px-8">
          <BrandLogo href="/" subtitle="Circular Yield Management" />
          <div className="flex flex-wrap items-center justify-center gap-x-5 text-xs font-semibold text-[#467A51] sm:gap-x-6">
            <a
              href="#beranda"
              className="inline-flex min-h-[44px] items-center px-1 hover:text-[#144D24]"
            >
              Beranda
            </a>
            <a
              href="#tarif"
              className="inline-flex min-h-[44px] items-center px-1 hover:text-[#144D24]"
            >
              Tarif
            </a>
            <a
              href="#alur"
              className="inline-flex min-h-[44px] items-center px-1 hover:text-[#144D24]"
            >
              Alur
            </a>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center px-1 hover:text-[#144D24]"
            >
              Masuk
            </Link>
          </div>
          <p className="text-xs text-[#5B7C62]">
            © {new Date().getFullYear()} FICYMA. Hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white p-6">
          <p className="font-display text-sm font-medium text-[#467A51]">
            Memuat FICYMA...
          </p>
        </div>
      }
    >
      <LandingContent />
    </Suspense>
  );
}
