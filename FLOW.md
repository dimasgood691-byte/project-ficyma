# Alur Logika Sistem Website FICYMA

*(Future Integrated Circular Yield Management Application)*

Dokumen ini berisi alur logika sistem (*end-to-end system flow*) dari sisi **Warga (User)**, **Petugas**, dan **Sistem/Database** yang dirancang ringkas dan siap diimplementasikan.

## Ringkasan Aktor & Peran

1. **Warga (`role: warga`):** Melakukan pendaftaran, melaporkan penjemputan sampah, memantau saldo dan riwayat transaksi, menukar reward, serta mengelola profil.

2. **Petugas (`role: petugas`):** Menerima laporan masuk, mendatangi lokasi, menimbang sampah, menginput berat aktual, dan menyelesaikan transaksi agar saldo warga otomatis bertambah.

## Alur Lengkap dari Awal sampai Akhir

### Tahap 1: Registrasi dan Login (Autentikasi)

1. **Registrasi Akun Baru:**

   * Warga membuka halaman **Daftar** dan mengisi: `nama_lengkap`, `email` / `no_hp`, `password`, dan `alamat_utama`.

   * **Validasi Sistem:**

     * Pastikan `email` atau `no_hp` belum terdaftar di tabel `users`.

     * Pastikan kolom wajib tidak kosong.

   * **Eksekusi Sistem:**

     * Enkripsi (`hash`) password.

     * Simpan data ke tabel `users` dengan nilai default: `role = 'warga'`, `account_status = 'aktif'`, dan `wallet_balance = 0`.

     * Simpan alamat pertama ke tabel `user_addresses` (`is_default = true`).

2. **Login:**

   * Pengguna (Warga/Petugas) memasukkan `email`/`no_hp` dan `password`.

   * **Validasi Sistem:**

     * Cocokkan kredensial dengan database dan pastikan `account_status == 'aktif'`.

   * **Eksekusi Sistem:**

     * Buat *session* / token jwt/berear token.

     * Arahkan (*redirect*) sesuai peran:

       * Jika `role == 'warga'` $\rightarrow$ **Dashboard Warga**.

       * Jika `role == 'petugas'` $\rightarrow$ **Dashboard Petugas**.

### Tahap 2: Pelaporan Sampah (Sisi Warga)

1. **Input Laporan:**

   * Warga masuk ke menu **Laporkan Sampah**.

   * Warga mengisi form:

     * `jenis_sampah`: Pilihan (`organik`, `non organik`, dan `lainnya(bisa isi teks sendiri)`).

     * `perkiraan_berat`: Angka dalam satuan kg (harus $> 0$).

     * `alamat_penjemputan`: Mengambil alamat utama dari profil atau memilih alamat tersimpan lainnya (1 akun user bisa membuat alamat lebih dari 1).

     * `tanggal_penjemputan` & `waktu_penjemputan`.

2. **Validasi & Penyimpanan:**

   * Sistem memvalidasi bahwa `perkiraan_berat > 0` dan `tanggal_penjemputan >= hari_ini`.

   * Sistem menyimpan laporan ke tabel `pickup_requests` dengan `status = 'menunggu_petugas'`.

   * Sistem menampilkan pesan sukses dan memunculkan laporan tersebut di daftar antrean petugas.

### Tahap 3: Pengangkutan, Penimbangan & Penambahan Saldo (Sisi Petugas)

Alur ini dirancang ringkas agar seluruh proses penimbangan, perhitungan harga, hingga penambahan saldo warga selesai dalam satu kali klik.

1. **Penerimaan & Kedatangan:**

   * Petugas membuka **Dashboard Petugas** dan melihat daftar permintaan dengan `status = 'menunggu_petugas'`.

   * Petugas mendatangi alamat warga sesuai jadwal yang tertera pada laporan.

2. **Penimbangan & Input Data:**

   * Petugas membuka detail laporan warga dan menimbang sampah secara fisik.

   * Petugas menginput `berat_aktual` (kg) pada form petugas (serta dapat menyesuaikan `jenis_sampah` jika berbeda dari laporan awal warga).

3. **Kalkulasi Otomatis (Real-time Preview):**

   * Sistem mengambil `harga_per_kg` aktif dari tabel `waste_prices` berdasarkan `jenis_sampah` yang dipilih.

   * Sistem langsung menghitung dan menampilkan nominal nilai ekonomi di layar petugas:
     

     $$
     \text{nilai\_ekonomi} = \text{berat\_aktual} \times \text{harga\_per\_kg}
     $$

     
     *(Contoh: Sampah Plastik* $5\text{ kg} \times \text{Rp}3.000 = \text{Rp}15.000$*).*

4. **Eksekusi Tombol "Selesai" (Atomic Transaction):**

   * Petugas menekan tombol **Selesai**.

   * **Validasi Keamanan:** Sistem memastikan laporan masih berstatus `'menunggu_petugas'` (mencegah double klik atau saldo masuk dua kali).

   * **Eksekusi Database (Harus berjalan dalam satu transaksi database / ACID):**

     1. **Update Laporan:** Ubah status `pickup_requests` menjadi `'selesai'`, simpan `berat_aktual`, `harga_per_kg_saat_itu`, `nilai_ekonomi`, `petugas_id`, dan `waktu_selesai`.

     2. **Tambah Saldo Warga:** Tambahkan `users.wallet_balance += nilai_ekonomi` pada akun warga terkait.

     3. **Catat Riwayat Transaksi:** Tambahkan baris baru di tabel `wallet_transactions`:

        * `user_id`: ID warga

        * `type`: `'credit'` (saldo masuk)

        * `source`: `'setoran_sampah'`

        * `amount`: `nilai_ekonomi`

        * `balance_after`: saldo terbaru warga

        * `description`: `"Setoran Sampah [Jenis] ([Berat] kg)"`

5. **Output Akhir Tahap 3:**

   * Laporan berpindah ke tab **Selesai** di akun petugas.

   * Saldo digital warga **langsung bertambah** secara instan.

### Tahap 4: Cek Saldo dan Riwayat Transaksi (Sisi Warga)

1. **Akses Menu:**

   * Warga membuka menu **Cek Saldo & Riwayat**.

2. **Logika Pengambilan Data:**

   * **Total Saldo:** Mengambil nilai `wallet_balance` terbaru dari tabel `users`.

   * **Riwayat Transaksi & Setoran:** Mengambil daftar dari tabel `wallet_transactions` (dan detail dari `pickup_requests`) berdasarkan `user_id`, diurutkan dari waktu terbaru (`created_at DESC`).

3. **Informasi yang Ditampilkan:**

   * Saldo digital aktif saat ini.

   * Daftar riwayat transaksi mencakup: tanggal transaksi, jenis transaksi (setoran sampah masuk `+` atau penukaran reward `-`), detail jenis & berat sampah, serta nominal rupiah.

### Tahap 5: Tukarkan Reward (Sisi Warga)

1. **Pemilihan Jenis Penukaran:**

   * Warga membuka menu **Tukar Reward** dan memilih salah satu opsi:

     * **Tarik Saldo (Cashout):** Input nominal penarikan dan nomor rekening / e-wallet tujuan.

     * **Tukar Hadiah / Produk:** Memilih item dari katalog hadiah (`rewards`) sesuai poin/nominal harga.

     * **Layanan Aplikasi:** Memilih layanan yang tersedia di aplikasi.

2. **Validasi Saldo:**

   * Sistem mengecek apakah `users.wallet_balance >= nominal_penukaran` dan nominal memenuhi syarat minimum.

   * Jika tidak mencukupi $\rightarrow$ Tampilkan pesan error *"Saldo tidak mencukupi"*.

3. **Eksekusi Penukaran (Atomic Transaction):**

   * Jika mencukupi, sistem menjalankan secara bersamaan:

     1. Kurangi saldo warga: `users.wallet_balance -= nominal_penukaran`.

     2. Simpan data penukaran ke tabel `redemptions` (`status = 'diproses'` atau `'berhasil'`).

     3. Catat mutasi ke tabel `wallet_transactions` (`type = 'debit'`, `source = 'tukar_reward'`, `amount = nominal_penukaran`).

### Tahap 6: Kelola Profil Warga (Sisi Warga)

1. **Menampilkan Data:**

   * Warga membuka menu **Profil Warga**.

   * Sistem memuat data pribadi (`nama`, `email`, `no_hp`, `account_status`) dan daftar alamat dari `user_addresses`.

2. **Pembaruan Data:**

   * Warga mengubah data pribadi, informasi kontak, atau menambah/mengubah alamat penjemputan (serta menentukan alamat utama).

   * Sistem memvalidasi format input (misal format email dan nomor telepon).

   * Sistem menyimpan perubahan ke database dan menampilkan notifikasi *"Profil berhasil diperbarui"*.

## Ringkasan Struktur Tabel Database (MVP)

```
1. users
   - id (PK)
   - name
   - email (UNIQUE)
   - phone
   - password_hash
   - role ('warga' | 'petugas' | 'admin')
   - account_status ('aktif' | 'nonaktif')
   - wallet_balance (DECIMAL / BIGINT, default: 0)
   - created_at

2. user_addresses
   - id (PK)
   - user_id (FK -> users.id)
   - label (misal: Rumah, Kantor)
   - full_address
   - is_default (BOOLEAN)

3. waste_prices
   - id (PK)
   - waste_type ('organik' | 'plastik' | 'lainnya')
   - price_per_kg (DECIMAL / INT)
   - updated_at

4. pickup_requests
   - id (PK)
   - user_id (FK -> users.id)
   - officer_id (FK -> users.id, NULLABLE)
   - address_text
   - waste_type ('organik' | 'plastik' | 'lainnya')
   - estimated_weight (FLOAT)
   - actual_weight (FLOAT, NULLABLE)
   - price_per_kg_applied (DECIMAL, NULLABLE)
   - total_value (DECIMAL, NULLABLE)
   - pickup_date (DATE)
   - pickup_time (VARCHAR)
   - status ('menunggu_petugas' | 'selesai' | 'dibatalkan')
   - created_at
   - completed_at (TIMESTAMP, NULLABLE)

5. wallet_transactions
   - id (PK)
   - user_id (FK -> users.id)
   - type ('credit' | 'debit')
   - source ('setoran_sampah' | 'tukar_reward')
   - amount (DECIMAL)
   - balance_after (DECIMAL)
   - reference_id (INT, ID dari pickup_requests atau redemptions)
   - description (VARCHAR)
   - created_at

6. rewards (Katalog Hadiah/Layanan)
   - id (PK)
   - title
   - category ('cashout' | 'hadiah' | 'layanan')
   - cost_amount (DECIMAL)
   - is_active (BOOLEAN)

7. redemptions (Riwayat Penukaran Reward)
   - id (PK)
   - user_id (FK -> users.id)
   - reward_id (FK -> rewards.id, NULLABLE)
   - redemption_type ('cashout' | 'hadiah' | 'layanan')
   - amount (DECIMAL)
   - destination_info (TEXT, misal: No. DANA/Rekening)
   - status ('diproses' | 'berhasil')
   - created_at

```