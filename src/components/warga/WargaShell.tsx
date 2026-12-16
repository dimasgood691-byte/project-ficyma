'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gift, Home, LogOut, PlusCircle, User, Wallet } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth.actions';
import { BrandLogo } from '@/components/ui/BrandLogo';

const MOBILE_NAV = [
  { href: '/dashboard', label: 'Beranda', icon: Home, match: ['/dashboard'] },
  { href: '/lapor', label: 'Lapor', icon: PlusCircle, match: ['/lapor'] },
  { href: '/riwayat', label: 'Dompet', icon: Wallet, match: ['/riwayat', '/reward'] },
  { href: '/profil', label: 'Profil', icon: User, match: ['/profil'] },
];

const DESKTOP_NAV = [
  { href: '/dashboard', label: 'Beranda', icon: Home },
  { href: '/lapor', label: 'Laporkan Sampah', icon: PlusCircle },
  { href: '/riwayat', label: 'Saldo & Riwayat', icon: Wallet },
  { href: '/reward', label: 'Tukar Reward', icon: Gift },
  { href: '/profil', label: 'Profil', icon: User },
];

export function WargaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F5F7F6] pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-[#D9E2DC] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <BrandLogo href="/dashboard" subtitle="Portal Warga" />

          <nav aria-label="Navigasi utama warga" className="hidden items-center gap-1 md:flex">
            {DESKTOP_NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 font-display text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#E8F5E9] text-[#1B5E20]'
                      : 'text-[#5A6860] hover:bg-[#EDF6EF] hover:text-[#1A221E]'
                  }`}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D9E2DC] bg-white px-3 py-2 font-display text-xs font-semibold text-[#1A221E] transition-colors hover:bg-[#EDF6EF]"
            >
              <LogOut className="h-4 w-4 text-[#5A6860]" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 md:py-7">{children}</main>

      <nav
        aria-label="Navigasi bawah warga"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D9E2DC] bg-white md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {MOBILE_NAV.map((item) => {
            const active = item.match.some(
              (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 py-2 font-display text-[11px] font-semibold transition-colors ${
                  active ? 'text-[#2E7D32]' : 'text-[#5A6860] hover:text-[#1A221E]'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full ${
                    active ? 'bg-[#E8F5E9]' : ''
                  }`}
                >
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
