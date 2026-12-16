'use server';

import bcrypt from 'bcryptjs';
import { or } from '@prisma/orm-postgres/orm-client';
import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { clearSessionCookie, setSessionCookie } from '@/lib/session';

export interface AuthActionState {
  error?: string;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const identifier = String(formData.get('identifier') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!identifier || !password) {
    return { error: 'Email atau nomor HP dan kata sandi wajib diisi.' };
  }

  const normalizedEmail = identifier.toLowerCase();
  const user = await db.orm.public.User.where((u) =>
    or(u.email.eq(normalizedEmail), u.phone.eq(identifier)),
  ).first();

  if (!user) {
    return { error: 'Akun tidak ditemukan. Periksa kembali email/no. HP Anda.' };
  }

  if (user.accountStatus !== 'aktif') {
    return { error: 'Akun Anda sedang nonaktif. Hubungi pengelola FICYMA.' };
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    return { error: 'Kata sandi tidak sesuai.' };
  }

  const role = (user.role as 'warga' | 'petugas' | 'admin') || 'warga';
  await setSessionCookie({
    userId: user.id,
    role,
    name: user.name,
  });

  if (role === 'petugas' || role === 'admin') {
    redirect('/petugas');
  }
  redirect('/dashboard');
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const phone = String(formData.get('phone') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const addressLabel = String(formData.get('addressLabel') ?? 'Rumah').trim() || 'Rumah';
  const fullAddress = String(formData.get('fullAddress') ?? '').trim();
  const addressNotes = String(formData.get('addressNotes') ?? '').trim() || null;

  if (!name || !email || !phone || !password || !fullAddress) {
    return { error: 'Semua kolom wajib harus diisi.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Format email tidak valid.' };
  }

  if (!/^[0-9+\s-]{8,16}$/.test(phone)) {
    return { error: 'Nomor HP harus terdiri dari 8 sampai 16 digit.' };
  }

  if (password.length < 6) {
    return { error: 'Kata sandi minimal 6 karakter.' };
  }

  const existing = await db.orm.public.User.where((u) =>
    or(u.email.eq(email), u.phone.eq(phone)),
  ).first();

  if (existing) {
    if (existing.email === email) {
      return { error: 'Email sudah terdaftar. Silakan masuk dengan akun Anda.' };
    }
    return { error: 'Nomor HP sudah terdaftar. Gunakan nomor lain atau silakan masuk.' };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const createdUser = await db.transaction(async (tx) => {
    const user = await tx.orm.public.User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'warga',
      accountStatus: 'aktif',
      walletBalance: 0,
    });

    await tx.orm.public.UserAddress.create({
      userId: user.id,
      label: addressLabel,
      fullAddress,
      notes: addressNotes,
      isDefault: true,
    });

    return user;
  });

  await setSessionCookie({
    userId: createdUser.id,
    role: 'warga',
    name: createdUser.name,
  });

  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect('/login');
}
