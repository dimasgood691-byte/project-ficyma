'use client';

import { useActionState, useState, useTransition } from 'react';
import { MapPin, Star, Trash2 } from 'lucide-react';
import {
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  updateProfileAction,
  type ProfileActionState,
} from '@/app/actions/profile.actions';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SubmitButton } from '@/components/ui/SubmitButton';

interface AddressItem {
  id: number;
  label: string;
  fullAddress: string;
  notes: string | null;
  isDefault: boolean;
}

const INITIAL_STATE: ProfileActionState = {};

export function ProfileManager({
  user,
  addresses,
}: {
  user: {
    name: string;
    email: string;
    phone: string;
    accountStatus: string;
  };
  addresses: AddressItem[];
}) {
  const [profileState, profileAction] = useActionState(updateProfileAction, INITIAL_STATE);
  const [addressState, addressAction] = useActionState(addAddressAction, INITIAL_STATE);
  const [addrFeedback, setAddrFeedback] = useState<ProfileActionState>({});
  const [isPending, startTransition] = useTransition();

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  function handleSetDefault(addressId: number) {
    setAddrFeedback({});
    startTransition(async () => {
      const res = await setDefaultAddressAction(addressId);
      setAddrFeedback(res);
    });
  }

  function handleDelete(addressId: number) {
    setAddrFeedback({});
    startTransition(async () => {
      const res = await deleteAddressAction(addressId);
      setAddrFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3.5 border-b border-[#D9E2DC] pb-4">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] font-display text-base font-bold text-[#1B5E20]"
          >
            {initials || 'WG'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-[#1A221E]">{user.name}</h1>
              <StatusBadge status={user.accountStatus} />
            </div>
            <p className="text-sm text-[#5A6860]">{user.email}</p>
          </div>
        </div>

        <form action={profileAction} className="mt-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#1A221E]">
            Informasi Akun
          </h2>
          {profileState.error ? <AlertBanner variant="error" message={profileState.error} /> : null}
          {profileState.success ? (
            <AlertBanner variant="success" message={profileState.success} />
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block font-display text-sm font-semibold text-[#1A221E]">
              Nama Lengkap
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              required
              defaultValue={user.name}
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="block font-display text-sm font-semibold text-[#1A221E]">
                Email
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                required
                defaultValue={user.email}
                className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block font-display text-sm font-semibold text-[#1A221E]">
                Nomor HP
              </label>
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                required
                defaultValue={user.phone}
                className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1A221E]"
              />
            </div>
          </div>

          <SubmitButton label="Simpan Perubahan Profil" pendingLabel="Menyimpan..." />
        </form>
      </section>

      <section className="space-y-4 rounded-3xl border border-[#D9E2DC] bg-white p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[#1A221E]">
            Daftar Alamat Penjemputan
          </h2>
          <p className="text-sm text-[#5A6860]">
            Anda dapat menyimpan lebih dari satu alamat dan memilih salah satu sebagai alamat utama.
          </p>
        </div>

        {addrFeedback.error ? <AlertBanner variant="error" message={addrFeedback.error} /> : null}
        {addrFeedback.success ? (
          <AlertBanner variant="success" message={addrFeedback.success} />
        ) : null}

        {addresses.length === 0 ? (
          <p className="rounded-xl bg-[#EDF6EF] p-4 text-sm text-[#5A6860]">
            Belum ada alamat tersimpan. Tambahkan alamat baru di bawah.
          </p>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`rounded-2xl border p-4 ${
                  addr.isDefault ? 'border-[#2E7D32] bg-[#EDF6EF]' : 'border-[#D9E2DC] bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#2E7D32]" aria-hidden="true" />
                      <span className="font-display text-sm font-bold text-[#1A221E]">
                        {addr.label}
                      </span>
                      {addr.isDefault ? (
                        <span className="inline-flex rounded-full bg-[#2E7D32] px-2.5 py-0.5 font-display text-[11px] font-semibold text-white">
                          Alamat Utama
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm text-[#1A221E]">{addr.fullAddress}</p>
                    {addr.notes ? (
                      <p className="text-xs text-[#5A6860]">Patokan: {addr.notes}</p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-[#D9E2DC] pt-3">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSetDefault(addr.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBE0D0] bg-white px-3.5 py-2 font-display text-xs font-semibold text-[#1B5E20] hover:bg-[#E8F5E9] disabled:opacity-60"
                    >
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Jadikan Utama</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={isPending || addresses.length <= 1}
                    onClick={() => handleDelete(addr.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F5B8B2] bg-[#FFDAD6] px-3.5 py-2 font-display text-xs font-semibold text-[#93000A] hover:bg-[#F9C6C0] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <form action={addressAction} className="space-y-3 rounded-2xl border border-[#D9E2DC] bg-[#F5F7F6] p-4">
          <h3 className="font-display text-sm font-bold text-[#1A221E]">Tambah Alamat Baru</h3>
          {addressState.error ? <AlertBanner variant="error" message={addressState.error} /> : null}
          {addressState.success ? (
            <AlertBanner variant="success" message={addressState.success} />
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor="addr-label" className="block font-display text-xs font-semibold text-[#1A221E]">
              Label Alamat
            </label>
            <input
              id="addr-label"
              name="label"
              type="text"
              required
              placeholder="Contoh: Rumah Ibu, Kantor, Kos"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2 text-sm text-[#1A221E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="addr-full" className="block font-display text-xs font-semibold text-[#1A221E]">
              Alamat Lengkap
            </label>
            <textarea
              id="addr-full"
              name="fullAddress"
              required
              rows={2}
              placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan"
              className="w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2 text-sm text-[#1A221E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="addr-notes" className="block font-display text-xs font-semibold text-[#1A221E]">
              Patokan Lokasi (Opsional)
            </label>
            <input
              id="addr-notes"
              name="notes"
              type="text"
              placeholder="Contoh: Sebelah toko kelontong"
              className="min-h-[44px] w-full rounded-xl border border-[#D9E2DC] bg-white px-3.5 py-2 text-sm text-[#1A221E]"
            />
          </div>

          <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#1A221E]">
            <input
              type="checkbox"
              name="isDefault"
              className="h-4 w-4 rounded border-[#707A6C] accent-[#2E7D32]"
            />
            <span>Tetapkan sebagai alamat utama</span>
          </label>

          <SubmitButton label="Tambahkan Alamat" pendingLabel="Menyimpan alamat..." variant="secondary" />
        </form>
      </section>
    </div>
  );
}
