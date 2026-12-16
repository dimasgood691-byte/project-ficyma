'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7F6] px-4 py-8">
      <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#D9E2DC] bg-white p-6 text-center">
        <h1 className="font-display text-xl font-bold text-[#1A221E]">
          Terjadi Kendala Sementara
        </h1>
        <p className="text-sm text-[#5A6860]">
          Halaman tidak dapat dimuat saat ini. Silakan coba muat ulang atau kembali ke beranda.
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white hover:bg-[#246628]"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D9E2DC] bg-white px-5 font-display text-sm font-semibold text-[#1A221E] hover:bg-[#EDF6EF]"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
