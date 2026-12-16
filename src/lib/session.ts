import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/prisma/db';

export const SESSION_COOKIE_NAME = 'ficyma_session';

export interface SessionPayload {
  userId: number;
  role: 'warga' | 'petugas' | 'admin';
  name: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env['JWT_SECRET'];
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET belum dikonfigurasi dengan benar.');
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== 'number' ||
      typeof payload.role !== 'string' ||
      typeof payload.name !== 'string'
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role as SessionPayload['role'],
      name: payload.name,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) {
    return null;
  }
  const user = await db.orm.public.User.where((u) => u.id.eq(session.userId))
    .select('id', 'name', 'email', 'phone', 'role', 'accountStatus', 'walletBalance', 'createdAt')
    .first();

  if (!user || user.accountStatus !== 'aktif') {
    return null;
  }
  return user;
}
