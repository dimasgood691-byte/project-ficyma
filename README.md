# FICYMA

Aplikasi *mobile-first* berbasis **Next.js (App Router)**, **Tailwind CSS**, **Supabase (PostgreSQL)**, dan **Prisma 8** untuk alur permintaan penjemputan sampah, penimbangan oleh petugas, pembaruan saldo digital secara instan, riwayat transaksi, dan penukaran *reward*.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **ORM / Schema Contract:** Prisma 8 (`@prisma/orm-postgres`)
- **Deployment:** Vercel

---

## Struktur Database & Contract Prisma 8

Sumber kebenaran skema database terletak pada `src/prisma/contract.prisma`, yang menghasilkan file *contract* dan tipe di folder `src/prisma/`:

- `src/prisma/contract.prisma` — Definisi model dan relasi database
- `src/prisma/contract.json` — Hasil *emit contract* yang dibaca oleh perintah *database update*
- `src/prisma/contract.d.ts` — Definisi tipe TypeScript hasil *emit contract*
- `src/prisma/db.ts` — Inisialisasi koneksi/client database untuk aplikasi

### Model Utama
1. **`User`** — Data pengguna (`warga`, `petugas`, `admin`), status akun, dan saldo dompet (`walletBalance`).
2. **`UserAddress`** — Daftar alamat penjemputan milik warga.
3. **`WastePrice`** — Tarif harga per kilogram (`pricePerKg`) berdasarkan jenis sampah (`organik`, `plastik`, `lainnya`).
4. **`PickupRequest`** — Permintaan penjemputan sampah, estimasi & berat aktual (`NumericString(10, 2)`), tarif yang diterapkan, total nilai, jadwal, serta status (`menunggu_petugas`, `dalam_perjalanan`, `selesai`, `dibatalkan`).
5. **`WalletTransaction`** — Catatan mutasi saldo (`credit` / `debit`), sumber transaksi, saldo setelah transaksi, dan referensi.
6. **`Redemption`** — Riwayat penukaran saldo/reward pengguna.

---

## Alur Kerja Schema & Database

Setiap kali melakukan perubahan pada `src/prisma/contract.prisma`, jalankan perintah berikut secara berurutan:

```bash
npx prisma contract emit
npx prisma db update