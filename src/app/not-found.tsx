import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7F6] px-4 py-8">
      <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#D9E2DC] bg-white p-6 text-center">
        <p className="font-mono text-xs font-semibold text-[#2E7D32]">404</p>
        <h1 className="font-display text-xl font-bold text-[#1A221E]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#5A6860]">
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E7D32] px-5 font-display text-sm font-semibold text-white hover:bg-[#246628]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
