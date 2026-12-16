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

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
