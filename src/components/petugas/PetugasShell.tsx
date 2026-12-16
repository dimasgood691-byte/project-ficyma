import { LogOut } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth.actions';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function PetugasShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F7F6] pb-10">
      <header className="sticky top-0 z-30 border-b border-[#D9E2DC] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <BrandLogo href="/petugas" subtitle="Portal Petugas Lapangan" />

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2 font-display text-xs font-semibold text-[#1A221E] transition-colors hover:bg-[#EDF6EF]"
            >
              <LogOut className="h-4 w-4 text-[#5A6860]" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5 md:py-7">{children}</main>
    </div>
  );
}
