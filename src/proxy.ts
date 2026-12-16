import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const WARGA_PATHS = ['/dashboard', '/lapor', '/riwayat', '/reward', '/profil'];
const PETUGAS_PATHS = ['/petugas'];
const AUTH_PATHS = ['/login', '/register'];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (matchesPrefix(pathname, AUTH_PATHS)) {
    if (session) {
      const target = session.role === 'petugas' ? '/petugas' : '/dashboard';
      return NextResponse.redirect(new URL(target, request.url));
    }
    return NextResponse.next();
  }

  if (matchesPrefix(pathname, WARGA_PATHS)) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (session.role === 'petugas') {
      return NextResponse.redirect(new URL('/petugas', request.url));
    }
    return NextResponse.next();
  }

  if (matchesPrefix(pathname, PETUGAS_PATHS)) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (session.role !== 'petugas' && session.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/dashboard/:path*',
    '/lapor/:path*',
    '/riwayat/:path*',
    '/reward/:path*',
    '/profil/:path*',
    '/petugas/:path*',
  ],
};
