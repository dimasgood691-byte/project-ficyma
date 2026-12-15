# ARCHITECTURE.md — Arsitektur Sistem & Struktur Folder (FICYMA)

## 1. Gambaran Arsitektur
FICYMA menggunakan arsitektur **Fullstack Next.js App Router**:
- **Presentation Layer (Client & Server Components):** UI responsif *mobile-first* (`390px`) yang beradaptasi ke desktop (`1280px`).
- **Application / Mutation Layer (Server Actions & Route Handlers):** Menangani autentikasi, pembuatan laporan sampah, penyelesaian penimbangan oleh petugas, dan penukaran reward.
- **Data Access Layer (Prisma ORM):** Berkomunikasi dengan PostgreSQL di Supabase melalui connection pooler.

## 2. Alur Data Inti (End-to-End Flow)

```text
[Warga: Form Laporkan Sampah]
        │
        ▼ (Server Action: createPickupRequest)
[DB: pickup_requests (status: 'menunggu_petugas')]
        │
        ▼ (Petugas membuka daftar antrean)
[Petugas: Input Berat Aktual -> Preview (Berat x Tarif) -> Klik "Selesai"]
        │
        ▼ (Server Action: completePickupRequest dalam prisma.$transaction)
  ├── 1. Update pickup_requests -> status: 'selesai', actual_weight, total_value
  ├── 2. Update users -> wallet_balance + total_value
  └── 3. Insert wallet_transactions -> type: 'credit', amount: total_value
        │
        ▼ (RevalidatePath)
[Warga: Saldo & Riwayat Transaksi Langsung Terbarui]
```

## 3. Struktur Direktori Proyek

```text
ficyma/
├── prisma/
│   ├── schema.prisma          # Definisi tabel database & relasi
│   └── seed.ts                # Data awal (harga sampah, akun petugas/warga, reward)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx         # Halaman Login
│   │   │   └── register/page.tsx      # Halaman Registrasi Warga
│   │   ├── (warga)/                   # Layout dengan Bottom Nav Warga
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx     # Beranda Warga & Ringkasan Saldo
│   │   │   ├── lapor/page.tsx         # Form Laporkan Sampah
│   │   │   ├── riwayat/page.tsx       # Cek Saldo & Riwayat Transaksi
│   │   │   ├── reward/page.tsx        # Tukarkan Reward / Tarik Saldo
│   │   │   └── profil/page.tsx        # Kelola Profil & Multi-Alamat
│   │   ├── (petugas)/                 # Layout khusus Petugas
│   │   │   ├── layout.tsx
│   │   │   └── petugas/
│   │   │       ├── page.tsx           # Daftar Laporan Menunggu & Selesai
│   │   │       └── [id]/page.tsx      # Form Penimbangan & Tombol "Selesai"
│   │   ├── actions/                   # Next.js Server Actions
│   │   │   ├── auth.actions.ts
│   │   │   ├── pickup.actions.ts
│   │   │   ├── reward.actions.ts
│   │   │   └── profile.actions.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                   # Landing / Redirect sesuai session
│   ├── components/
│   │   ├── ui/                        # Komponen dasar (Button, Card, Badge, Input)
│   │   ├── warga/                     # BottomNav, BalanceCard, WasteTypeSelector
│   │   └── petugas/                   # WeighingFormCalculator
│   ├── lib/
│   │   ├── prisma.ts                  # Singleton Prisma Client
│   │   ├── session.ts                 # Helper JWT cookie & getCurrentUser()
│   │   └── format.ts                  # Formatter Rupiah & Tanggal Indonesia
│   └── middleware.ts                  # Proteksi route berdasarkan role (warga/petugas)
├── .env
├── package.json
└── tailwind.config.ts
```

## 4. Proteksi Rute (`middleware.ts`)
- Rute `/dashboard`, `/lapor`, `/riwayat`, `/reward`, `/profil` hanya dapat diakses oleh pengguna dengan `role === 'warga'`.
- Rute `/petugas/*` hanya dapat diakses oleh pengguna dengan `role === 'petugas'`.
- Pengguna yang belum login diarahkan otomatis ke `/login`.