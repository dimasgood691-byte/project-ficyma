# PRD.md — Product Requirements Document (FICYMA MVP)

## 1. Ringkasan Produk
**FICYMA** adalah platform berbasis web (*mobile-first*) yang menghubungkan warga dengan petugas pengangkut sampah. Warga melaporkan sampah yang siap dijemput, petugas datang menimbang, dan sistem langsung mengonversi berat sampah menjadi saldo digital yang dapat dipantau serta ditukarkan menjadi reward.

## 2. Pengguna & Peran (User Roles)
1. **Warga (`warga`):** Melaporkan penjemputan sampah, memantau total saldo dan riwayat transaksi, menukarkan reward/tarik saldo, serta mengelola profil dan alamat penjemputan.
2. **Petugas (`petugas`):** Melihat daftar permintaan penjemputan masuk, mendatangi lokasi, menimbang sampah, memasukkan berat aktual, dan menyelesaikan penjemputan agar saldo warga bertambah.

## 3. Fitur Utama & Kriteria Penerimaan (Acceptance Criteria)

### F1. Registrasi & Login (Autentikasi)
- **Deskripsi:** Pendaftaran akun warga baru dan login untuk warga maupun petugas.
- **Input Registrasi:** Nama lengkap, email/no. HP, password, alamat utama.
- **Kriteria Penerimaan:**
  - Email/no. HP unik; password tersimpan dalam bentuk hash.
  - Akun baru otomatis memiliki `role = 'warga'`, `account_status = 'aktif'`, dan `wallet_balance = 0`.
  - Redirect otomatis setelah login: `warga` $\rightarrow$ `/dashboard`, `petugas` $\rightarrow$ `/petugas`.

### F2. Pelaporan Sampah (Warga)
- **Deskripsi:** Form pengajuan penjemputan sampah oleh warga.
- **Input:**
  - Jenis sampah: `Organik`, `Non Organik`, atau `Lainnya` (disertai input teks manual jika memilih `Lainnya`).
  - Perkiraan berat (kg, $> 0$).
  - Alamat penjemputan (pilih dari daftar alamat tersimpan atau tambah baru).
  - Tanggal & slot waktu penjemputan.
- **Kriteria Penerimaan:**
  - Data tersimpan di `pickup_requests` dengan status `'menunggu_petugas'`.
  - Permintaan langsung tampil di daftar antrean petugas.

### F3. Pengangkutan, Penimbangan & Saldo Instan (Petugas)
- **Deskripsi:** Petugas menimbang sampah di lokasi dan menyelesaikan transaksi dalam satu aksi.
- **Alur & Input:**
  - Petugas membuka detail permintaan berstatus `'menunggu_petugas'`.
  - Petugas menginput `berat_aktual` (kg) dan mengonfirmasi jenis sampah.
  - Layar menampilkan kalkulasi real-time: $\text{Total Nilai} = \text{Berat Aktual} \times \text{Harga/kg}$.
  - Petugas menekan tombol **Selesai**.
- **Kriteria Penerimaan:**
  - Status permintaan berubah menjadi `'selesai'`.
  - Saldo warga otomatis bertambah sesuai nominal hasil hitung.
  - Riwayat transaksi baru tercatat di `wallet_transactions`.
  - Tombol **Selesai** tidak dapat dieksekusi ulang pada laporan yang sudah selesai.

### F4. Cek Saldo & Riwayat Transaksi (Warga)
- **Deskripsi:** Halaman pemantauan saldo digital dan mutasi masuk/keluar.
- **Kriteria Penerimaan:**
  - Menampilkan saldo digital aktif terkini.
  - Menampilkan daftar kronologis transaksi (`+` dari setoran sampah, `-` dari penukaran reward) lengkap dengan tanggal, deskripsi jenis/berat sampah, dan nominal.

### F5. Tukarkan Reward (Warga)
- **Deskripsi:** Penukaran saldo digital menjadi penarikan tunai/e-wallet, hadiah, atau layanan aplikasi.
- **Kriteria Penerimaan:**
  - Validasi `wallet_balance >= nominal_penukaran`.
  - Saldo warga berkurang otomatis, data penukaran tercatat di `redemptions`, dan mutasi debit tercatat di `wallet_transactions`.

### F6. Kelola Profil Warga (Warga)
- **Deskripsi:** Pengelolaan identitas akun, kontak, status akun, dan daftar alamat penjemputan.
- **Kriteria Penerimaan:**
  - Warga dapat mengubah nama, kontak, serta menambah/menghapus/mengatur alamat utama penjemputan.

## 4. Non-Goals (Ditiadakan pada MVP 3 Hari)
- Pelacakan tahap pengolahan sampah pasca-penimbangan (kompos, pencacahan plastik, dll.).
- Pelacakan GPS live petugas di peta.
- Integrasi payment gateway otomatis untuk pencairan dana (status pencairan dicatat sebagai `'diproses'` / `'berhasil'` di sistem).