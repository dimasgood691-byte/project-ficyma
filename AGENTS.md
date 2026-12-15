# AGENTS.md — Panduan Konteks & Aturan AI Coding Assistant (FICYMA)

Dokumen ini menjadi instruksi utama bagi AI coding assistant (Cursor, Windsurf, Copilot, Claude, Gemini, dll.) saat membantu membangun aplikasi **FICYMA (Future Integrated Circular Yield Management Application)**.

## 1. Konteks Proyek & Batasan Waktu
- **Nama Aplikasi:** FICYMA (Future Integrated Circular Yield Management Application)
- **Tujuan:** Aplikasi web responsif (*mobile-first*) untuk pelaporan penjemputan sampah warga, penimbangan oleh petugas, konversi otomatis berat sampah menjadi saldo digital, serta penukaran reward.
- **Target Waktu:** **3 Hari (MVP Cepat & Fungsional)**.
- **Aturan Lingkup (Scope):**
  - **TIDAK ADA** modul proses pengolahan sampah (kompos/daur ulang pabrik). Alur berhenti setelah petugas menimbang dan menekan tombol **Selesai**.
  - Prioritaskan fitur yang bekerja stabil (*end-to-end*) dibanding abstraksi berlebihan.

## 2. Tech Stack Wajib
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS (Mobile-first `390px`, adaptif ke tablet & desktop)
- **Database:** PostgreSQL via **Supabase**
- **ORM:** Prisma ORM
- **Deployment:** Vercel

## 3. Aturan Bisnis Kritis (Wajib Dipatuhi AI)
1. **Satu Tombol "Selesai" di Sisi Petugas (Atomic Transaction):**
   - Saat petugas menginput `actual_weight` dan menekan tombol **Selesai**, backend **WAJIB** menggunakan `prisma.$transaction` untuk:
     1. Memvalidasi bahwa status `pickup_requests` masih `'menunggu_petugas'` (mencegah double-submit / saldo ganda).
     2. Mengubah status `pickup_requests` menjadi `'selesai'`, menyimpan `actual_weight`, `price_per_kg_applied`, dan `total_value = actual_weight * price_per_kg_applied`.
     3. Menambah saldo user (`users.wallet_balance += total_value`).
     4. Membuat catatan mutasi baru di `wallet_transactions` (`type = 'credit'`, `source = 'setoran_sampah'`).
2. **Keamanan Mutasi Saldo:**
   - Dilarang mengubah `wallet_balance` langsung dari sisi client/browser. Semua mutasi saldo wajib diproses melalui Next.js Server Actions atau Route Handlers terautentikasi.
3. **Jenis Sampah Dinamis/Lainnya:**
   - Mendukung kategori utama (`organik`, `non_organik`, `lainnya`). Jika warga memilih `lainnya`, sistem mendukung input keterangan teks khusus (`custom_waste_note`).
4. **Multi-Alamat Warga:**
   - Satu akun warga dapat memiliki lebih dari satu alamat penjemputan (`user_addresses`) dengan satu alamat utama (`is_default = true`).

## 4. Konvensi Kode & UI
- Gunakan TypeScript secara konsisten dengan tipe data yang jelas.
- Gunakan `Int` (Rupiah bulat) untuk nilai mata uang agar terhindar dari bug pembulatan *floating-point*, dan `Float` atau `Decimal` untuk berat sampah (`kg`).
- Format tampilan Rupiah menggunakan helper standar `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
- Desain UI harus mengikuti token warna hijau-putih di `DESIGN.md` dengan navigasi bawah (*bottom navigation bar*) pada layar mobile (`< 768px`).