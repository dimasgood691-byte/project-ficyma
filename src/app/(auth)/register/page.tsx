import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getSession } from '@/lib/session';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { RegisterForm } from '@/components/auth/RegisterForm';

async function RegisterGate() {
  const session = await getSession();
  if (session) {
    redirect(session.role === 'petugas' || session.role === 'admin' ? '/petugas' : '/dashboard');
  }
  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7F6] px-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="/" subtitle="Pendaftaran Warga" />
        </div>
        <section className="rounded-3xl border border-[#D9E2DC] bg-white p-6">
          <div className="mb-5 space-y-1">
            <h1 className="font-display text-2xl font-bold text-[#1A221E]">Daftar Akun Baru</h1>
            <p className="text-sm text-[#5A6860]">
              Lengkapi data diri dan alamat penjemputan utama untuk mulai menyetor sampah.
            </p>
          </div>
          <Suspense
            fallback={<p className="py-4 text-sm text-[#5A6860]">Menyiapkan formulir pendaftaran...</p>}
          >
            <RegisterGate />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
