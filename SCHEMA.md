# SCHEMA.md — Skema Database PostgreSQL & Prisma (FICYMA)

Dokumen ini mendefinisikan struktur tabel database di **Supabase (PostgreSQL)** menggunakan **Prisma ORM** yang telah disederhanakan untuk MVP 3 hari (tanpa tabel pengolahan sampah).

## 1. Entity Relationship Overview
- `User` (1) $\rightarrow$ (N) `UserAddress` (1 warga bisa punya banyak alamat penjemputan)
- `User` (1) $\rightarrow$ (N) `PickupRequest` (sebagai warga pemohon maupun petugas penjemput)
- `User` (1) $\rightarrow$ (N) `WalletTransaction` (riwayat kredit & debit saldo)
- `User` (1) $\rightarrow$ (N) `Redemption` (riwayat penukaran reward/cashout)
- `Reward` (1) $\rightarrow$ (N) `Redemption`

## 2. Kode Lengkap `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  warga
  petugas
}

enum AccountStatus {
  aktif
  nonaktif
}

enum WasteType {
  organik
  non_organik
  lainnya
}

enum PickupStatus {
  menunggu_petugas
  selesai
  dibatalkan
}

enum TransactionType {
  credit
  debit
}

enum TransactionSource {
  setoran_sampah
  tukar_reward
}

enum RedemptionCategory {
  cashout
  hadiah
  layanan
}

enum RedemptionStatus {
  diproses
  berhasil
}

model User {
  id             String        @id @default(cuid())
  name           String
  email          String        @unique
  phone          String        @unique
  passwordHash   String
  role           Role          @default(warga)
  accountStatus  AccountStatus @default(aktif)
  walletBalance  Int           @default(0)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  addresses      UserAddress[]
  wargaPickups   PickupRequest[]     @relation("WargaPickups")
  officerPickups PickupRequest[]     @relation("OfficerPickups")
  transactions   WalletTransaction[]
  redemptions    Redemption[]
}

model UserAddress {
  id          String   @id @default(cuid())
  userId      String
  label       String   // Contoh: "Rumah", "Kantor", "Kos"
  fullAddress String
  isDefault   Boolean  @default(false)
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model WastePrice {
  id         String    @id @default(cuid())
  wasteType  WasteType @unique
  label      String    // Contoh: "Sampah Organik", "Sampah Non Organik", "Sampah Lainnya"
  pricePerKg Int       // Harga dalam Rupiah per kg (contoh: 2000, 3000, 1500)
  updatedAt  DateTime  @updatedAt
}

model PickupRequest {
  id                String       @id @default(cuid())
  userId            String
  officerId         String?
  addressText       String
  wasteType         WasteType
  customWasteNote   String?      // Diisi jika warga memilih jenis sampah 'lainnya'
  estimatedWeight   Float
  actualWeight      Float?
  pricePerKgApplied Int?
  totalValue        Int?         // Hasil kalkulasi: Math.round(actualWeight * pricePerKgApplied)
  pickupDate        DateTime
  pickupTimeSlot    String       // Contoh: "08:00 - 10:00"
  status            PickupStatus @default(menunggu_petugas)
  createdAt         DateTime     @default(now())
  completedAt       DateTime?

  user              User         @relation("WargaPickups", fields: [userId], references: [id])
  officer           User?        @relation("OfficerPickups", fields: [officerId], references: [id])
}

model WalletTransaction {
  id           String            @id @default(cuid())
  userId       String
  type         TransactionType
  source       TransactionSource
  amount       Int
  balanceAfter Int
  referenceId  String?           // ID dari PickupRequest atau Redemption
  description  String
  createdAt    DateTime          @default(now())

  user         User              @relation(fields: [userId], references: [id])
}

model Reward {
  id          String             @id @default(cuid())
  title       String
  description String?
  category    RedemptionCategory
  costAmount  Int                // Nominal saldo yang dibutuhkan (Rupiah)
  isActive    Boolean            @default(true)
  createdAt   DateTime           @default(now())

  redemptions Redemption[]
}

model Redemption {
  id              String             @id @default(cuid())
  userId          String
  rewardId        String?
  category        RedemptionCategory
  amount          Int
  destinationInfo String?            // Nomor e-wallet / rekening / catatan penukaran
  status          RedemptionStatus   @default(diproses)
  createdAt       DateTime           @default(now())

  user            User               @relation(fields: [userId], references: [id])
  reward          Reward?            @relation(fields: [rewardId], references: [id])
}
```

## 3. Data Awal Wajib (`prisma/seed.ts`)
Saat setup awal database, pastikan menjalankan seed untuk mengisi:
1. **Tarif Sampah (`WastePrice`):**
   - `organik`: Rp1.500 / kg
   - `non_organik`: Rp3.000 / kg
   - `lainnya`: Rp1.000 / kg
2. **Akun Demo:**
   - 1 Akun `petugas` (untuk testing penimbangan & tombol *Selesai*).
   - 1 Akun `warga` dengan 1 alamat default.
3. **Katalog Reward (`Reward`):**
   - Tarik Saldo E-Wallet (DANA / GoPay / OVO) minimal Rp10.000.
   - Voucher Pulsa / Token Listrik Rp20.000.
   - Paket Sembako Eco-Pack Rp25.000.