'use server';

import { and, or } from '@prisma/orm-postgres/orm-client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { getSession, setSessionCookie } from '@/lib/session';

export interface ProfileActionState {
  error?: string;
  success?: string;
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const phone = String(formData.get('phone') ?? '').trim();

  if (!name || !email || !phone) {
    return { error: 'Nama, email, dan nomor HP wajib diisi.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Format email tidak valid.' };
  }

  if (!/^[0-9+\s-]{8,16}$/.test(phone)) {
    return { error: 'Format nomor HP tidak valid.' };
  }

  const conflict = await db.orm.public.User.where((u) =>
    and(u.id.neq(session.userId), or(u.email.eq(email), u.phone.eq(phone))),
  ).first();

  if (conflict) {
    return { error: 'Email atau nomor HP sudah digunakan oleh akun lain.' };
  }

  await db.orm.public.User.where((u) => u.id.eq(session.userId)).update({
    name,
    email,
    phone,
  });

  await setSessionCookie({
    userId: session.userId,
    role: session.role,
    name,
  });

  revalidatePath('/profil');
  revalidatePath('/dashboard');
  return { success: 'Profil berhasil diperbarui.' };
}

export async function addAddressAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const label = String(formData.get('label') ?? '').trim();
  const fullAddress = String(formData.get('fullAddress') ?? '').trim();
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const setAsDefault = formData.get('isDefault') === 'on';

  if (!label || !fullAddress) {
    return { error: 'Label alamat dan alamat lengkap wajib diisi.' };
  }

  await db.transaction(async (tx) => {
    const existingAddresses = await tx.orm.public.UserAddress.where((a) =>
      a.userId.eq(session.userId),
    )
      .select('id')
      .all();

    const shouldBeDefault = setAsDefault || existingAddresses.length === 0;

    if (shouldBeDefault && existingAddresses.length > 0) {
      await tx.orm.public.UserAddress.where((a) =>
        and(a.userId.eq(session.userId), a.isDefault.eq(true)),
      ).updateAll({ isDefault: false });
    }

    await tx.orm.public.UserAddress.create({
      userId: session.userId,
      label,
      fullAddress,
      notes,
      isDefault: shouldBeDefault,
    });
  });

  revalidatePath('/profil');
  revalidatePath('/lapor');
  return { success: 'Alamat penjemputan berhasil ditambahkan.' };
}

export async function setDefaultAddressAction(addressId: number): Promise<ProfileActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  try {
    await db.transaction(async (tx) => {
      const target = await tx.orm.public.UserAddress.where((a) =>
        and(a.id.eq(addressId), a.userId.eq(session.userId)),
      ).first();

      if (!target) {
        throw new Error('Alamat tidak ditemukan.');
      }

      await tx.orm.public.UserAddress.where((a) =>
        and(a.userId.eq(session.userId), a.isDefault.eq(true)),
      ).updateAll({ isDefault: false });

      await tx.orm.public.UserAddress.where((a) => a.id.eq(addressId)).update({
        isDefault: true,
      });
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Gagal mengubah alamat utama.' };
  }

  revalidatePath('/profil');
  revalidatePath('/lapor');
  return { success: 'Alamat utama berhasil diperbarui.' };
}

export async function deleteAddressAction(addressId: number): Promise<ProfileActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  try {
    await db.transaction(async (tx) => {
      const allAddresses = await tx.orm.public.UserAddress.where((a) =>
        a.userId.eq(session.userId),
      )
        .orderBy((a) => a.createdAt.asc())
        .all();

      if (allAddresses.length <= 1) {
        throw new Error('Minimal satu alamat penjemputan harus tersimpan.');
      }

      const target = allAddresses.find((a) => a.id === addressId);
      if (!target) {
        throw new Error('Alamat tidak ditemukan.');
      }

      await tx.orm.public.UserAddress.where((a) =>
        and(a.id.eq(addressId), a.userId.eq(session.userId)),
      ).delete();

      if (target.isDefault) {
        const nextDefault = allAddresses.find((a) => a.id !== addressId);
        if (nextDefault) {
          await tx.orm.public.UserAddress.where((a) => a.id.eq(nextDefault.id)).update({
            isDefault: true,
          });
        }
      }
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Gagal menghapus alamat.' };
  }

  revalidatePath('/profil');
  revalidatePath('/lapor');
  return { success: 'Alamat berhasil dihapus.' };
}
