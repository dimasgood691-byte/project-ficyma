'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction, type AuthActionState } from '@/app/actions/auth.actions';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { SubmitButton } from '@/components/ui/SubmitButton';

const INITIAL_STATE: AuthActionState = {};

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, INITIAL_STATE);

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-4">
        {state.error ? <AlertBanner variant="error" message={state.error} /> : null}

        <div className="space-y-1.5">
          <label htmlFor="name" className="block font-display text-sm font-semibold text-[#1A221E]">
            Nama Lengkap
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Contoh: Siti Aminah"
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block font-display text-sm font-semibold text-[#1A221E]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@email.com"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="phone" className="block font-display text-sm font-semibold text-[#1A221E]">
              Nomor HP
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="081234567890"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block font-display text-sm font-semibold text-[#1A221E]">
            Kata Sandi (minimal 6 karakter)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Buat kata sandi"
            className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-[#D9E2DC] bg-[#EDF6EF] p-4">
          <p className="font-display text-xs font-semibold uppercase tracking-wide text-[#1E5031]">
            Alamat Penjemputan Utama
          </p>
          <div className="space-y-1.5">
            <label htmlFor="addressLabel" className="block font-display text-sm font-semibold text-[#1A221E]">
              Label Alamat
            </label>
            <input
              id="addressLabel"
              name="addressLabel"
              type="text"
              defaultValue="Rumah"
              required
              placeholder="Rumah, Kantor, atau Kos"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fullAddress" className="block font-display text-sm font-semibold text-[#1A221E]">
              Alamat Lengkap
            </label>
            <textarea
              id="fullAddress"
              name="fullAddress"
              required
              rows={2}
              placeholder="Jalan, nomor rumah, RT/RW, kelurahan"
              className="w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="addressNotes" className="block font-display text-sm font-semibold text-[#1A221E]">
              Patokan Lokasi (Opsional)
            </label>
            <input
              id="addressNotes"
              name="addressNotes"
              type="text"
              placeholder="Contoh: Pagar cat hijau di sebelah warung"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E] placeholder:text-[#707A6C]"
            />
          </div>
        </div>

        <SubmitButton label="Daftar Akun Warga" pendingLabel="Membuat akun..." />
      </form>

      <p className="text-center text-sm text-[#5A6860]">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-display font-semibold text-[#2E7D32] underline-offset-4 hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
