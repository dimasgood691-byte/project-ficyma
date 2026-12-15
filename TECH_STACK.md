# TECH_STACK.md — Spesifikasi Teknologi & Konfigurasi (FICYMA)

## 1. Ringkasan Stack
- **Fullstack Framework:** Next.js 14/15 (App Router) + TypeScript
- **UI & Styling:** Tailwind CSS + Lucide React (ikon)
- **Database:** PostgreSQL (Hosted on **Supabase**)
- **ORM:** Prisma ORM
- **Autentikasi:** Custom Session / JWT dengan `jose` + `bcryptjs` (disimpan di HTTP-only Cookie untuk kecepatan setup tanpa ketergantungan kompleks)
- **Hosting & CI/CD:** Vercel (Auto-deploy dari GitHub)

## 2. Alasan Pemilihan Stack (Target 3 Hari)
1. **Satu Repository (Monolith):** Frontend dan backend (Server Actions / API Routes) berada dalam satu proyek Next.js sehingga tidak perlu konfigurasi CORS atau deployment terpisah.
2. **Transaksi Database Aman:** Prisma + PostgreSQL mendukung `$transaction` untuk menjamin proses penimbangan hingga penambahan saldo warga berjalan atomik.
3. **Zero-Cost Deployment:** Kombinasi Vercel Hobby + Supabase Free Tier berjalan tanpa biaya dan siap online dalam hitungan menit.

## 3. Struktur Variabel Lingkungan (`.env`)
```env
# Supabase Transaction Pooler (Port 6543) - digunakan aplikasi saat runtime di Vercel
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Supabase Direct Connection (Port 5432) - digunakan Prisma saat migrasi/push schema
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"

# Secret key untuk signing JWT session cookie
JWT_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
```

## 4. Daftar Paket Utama (`package.json`)
```bash
npm install @prisma/client bcryptjs jose lucide-react
npm install -D prisma @types/bcryptjs
```

## 5. Perintah Penting Pengembangan
```bash
# Sinkronisasi skema Prisma ke database Supabase
npx prisma db push

# Generate Prisma Client setelah mengubah schema.prisma
npx prisma generate

# Jalankan seed data awal (tarif sampah, akun demo warga & petugas, katalog reward)
npx prisma db seed

# Jalankan server lokal
npm run dev
```