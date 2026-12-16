import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Scale, Truck, Wallet } from 'lucide-react';
import { db } from '@/prisma/db';
import { formatRupiah } from '@/lib/format';
import { getSession } from '@/lib/session';
import { BrandLogo } from '@/components/ui/BrandLogo';

async function LandingContent() {
  const session = await getSession();
  if (session) {
    if (session.role === 'petugas' || session.role === 'admin') {
      redirect('/petugas');
    }
    redirect('/dashboard');
  }

  const prices = await db.orm.public.WastePrice.orderBy((w) => w.pricePerKg.desc()).all();

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#1A221E]">
      <header className="sticky top-0 z-20 border-b border-[#D9E2DC] bg-white/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <BrandLogo href="/" subtitle="Circular Yield Management" />
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D9E2DC] bg-white px-4 font-display text-sm font-semibold text-[#1A221E] transition-colors hover:bg-[#EDF6EF]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E7D32] px-4 font-display text-sm font-semibold text-white transition-colors hover:bg-[#246628]"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 md:py-10">
        <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-8">
          <div className="max-w-2xl space-y-4">
            <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#2E7D32]">
              Layanan Jemput Sampah Warga
            </p>
            <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#1A221E] sm:text-4xl">
              Setor sampah terpilah, timbang di rumah, terima saldo digital.
            </h1>
            <p className="text-base leading-relaxed text-[#5A6860]">
              Laporkan sampah siap angkut langsung dari ponsel Anda. Petugas datang sesuai jadwal,
              menimbang berat aktual di lokasi, dan nilai rupiah langsung masuk ke saldo akun Anda.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#2E7D32] px-6 font-display text-sm font-semibold text-white transition-colors hover:bg-[#246628]"
              >
                Daftar Akun Warga
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#D9E2DC] bg-[#EDF6EF] px-6 font-display text-sm font-semibold text-[#1B5E20] transition-colors hover:bg-[#DCECE0]"
              >
                Masuk Warga / Petugas
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-12">
          <div className="rounded-2xl border border-[#D9E2DC] bg-white p-5 md:col-span-7">
            <h2 className="font-display text-lg font-semibold text-[#1A221E]">
              Tarif Sampah Terkini
            </h2>
            <p className="mt-1 text-sm text-[#5A6860]">
              Tarif resmi per kilogram yang berlaku saat petugas menyelesaikan penimbangan.
            </p>
            {prices.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#EDF6EF] p-4 text-sm text-[#5A6860]">
                Tarif sampah belum tersedia saat ini.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#D9E2DC] rounded-xl border border-[#D9E2DC]">
                {prices.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div>
                      <p className="font-display text-sm font-semibold text-[#1A221E]">
                        {item.label || item.wasteType}
                      </p>
                      <p className="font-mono text-xs text-[#5A6860]">{item.wasteType}</p>
                    </div>
                    <p className="font-display text-base font-bold text-[#2E7D32] tabular-nums">
                      {formatRupiah(item.pricePerKg)} / kg
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D9E2DC] bg-[#EDF6EF] p-5 md:col-span-5">
            <h2 className="font-display text-lg font-semibold text-[#1A221E]">
              Alur Penjemputan
            </h2>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E7D32]">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#1A221E]">
                    1. Ajukan Jadwal Jemput
                  </p>
                  <p className="text-xs leading-relaxed text-[#5A6860]">
                    Pilih kategori sampah, perkiraan berat, alamat tersimpan, dan slot waktu.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E7D32]">
                  <Scale className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#1A221E]">
                    2. Penimbangan oleh Petugas
                  </p>
                  <p className="text-xs leading-relaxed text-[#5A6860]">
                    Petugas menimbang berat aktual di lokasi dan mengonfirmasi nilai rupiah.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E7D32]">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#1A221E]">
                    3. Saldo Masuk & Tukar Reward
                  </p>
                  <p className="text-xs leading-relaxed text-[#5A6860]">
                    Saldo bertambah otomatis untuk dicairkan ke e-wallet atau ditukar reward.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6] p-6">
          <p className="font-display text-sm font-medium text-[#5A6860]">Memuat FICYMA...</p>
        </div>
      }
    >
      <LandingContent />
    </Suspense>
  );
}
