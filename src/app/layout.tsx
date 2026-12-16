import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Plus_Jakarta_Sans, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const instrumentSans = Instrument_Sans({
  variable: '--font-instrument-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

const splineSansMono = Spline_Sans_Mono({
  variable: '--font-spline-mono',
  subsets: ['latin'],
  weight: ['500'],
});

export const metadata: Metadata = {
  title: 'FICYMA | Kelola Jemputan Sampah & Saldo Digital',
  description:
    'Aplikasi pelaporan jemputan sampah warga, penimbangan oleh petugas, dan konversi otomatis menjadi saldo digital.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F7F6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${instrumentSans.variable} ${splineSansMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#F5F7F6] text-[#1A221E] antialiased">
        {children}
      </body>
    </html>
  );
}
