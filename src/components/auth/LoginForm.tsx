'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginAction, type AuthActionState } from '@/app/actions/auth.actions';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { SubmitButton } from '@/components/ui/SubmitButton';

const INITIAL_STATE: AuthActionState = {};

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, INITIAL_STATE);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  function fillDemoAccount(role: 'warga' | 'petugas') {
    if (role === 'warga') {
      setIdentifier('warga@ficyma.id');
      setPassword('warga123');
    } else {
      setIdentifier('petugas@ficyma.id');
      setPassword('petugas123');
    }
  }

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-4">
        {state.error ? <AlertBanner variant="error" message={state.error} /> : null}

        <div className="space-y-1.5">
          <label htmlFor="identifier" className="block font-display text-sm font-semibold text-[#1A221E]">
            Email atau Nomor HP
          </label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="contoh: warga@ficyma.id atau 0812..."
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block font-display text-sm font-semibold text-[#1A221E]">
            Kata Sandi
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan kata sandi"
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
          />
        </div>

        <SubmitButton label="Masuk ke FICYMA" pendingLabel="Memeriksa akun..." />
      </form>

      <div className="rounded-xl border border-[#D9E2DC] bg-[#EDF6EF] p-3.5">
        <p className="font-display text-xs font-semibold text-[#1E5031]">
          Akun Demo Siap Uji (Hasil Seed)
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemoAccount('warga')}
            className="min-h-[44px] rounded-xl border border-[#CBE0D0] bg-white px-3 py-2 text-left text-xs font-medium text-[#1A221E] transition-colors hover:bg-[#E8F5E9]"
          >
            <span className="block font-display font-semibold text-[#2E7D32]">Isi Akun Warga</span>
            <span className="block truncate text-[11px] text-[#5A6860]">warga@ficyma.id</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemoAccount('petugas')}
            className="min-h-[44px] rounded-xl border border-[#CBE0D0] bg-white px-3 py-2 text-left text-xs font-medium text-[#1A221E] transition-colors hover:bg-[#E8F5E9]"
          >
            <span className="block font-display font-semibold text-[#4A7C59]">Isi Akun Petugas</span>
            <span className="block truncate text-[11px] text-[#5A6860]">petugas@ficyma.id</span>
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-[#5A6860]">
        Belum punya akun warga?{' '}
        <Link href="/register" className="font-display font-semibold text-[#2E7D32] underline-offset-4 hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
