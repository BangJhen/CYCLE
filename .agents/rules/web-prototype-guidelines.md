# Web Prototype Guidelines — CYCLE (Femtech)

Aturan ini berlaku untuk seluruh pengembangan kode Next.js, API route, basis data lokal, dan dokumentasi di repositori ini.

## 1. Modularitas & Kesederhanaan
- Gunakan **JavaScript murni** (`.js` / `.jsx`). Jangan menambahkan TypeScript atau build pipeline ekstra.
- Pisahkan tanggung jawab secara jelas:
  - `src/lib/` — koneksi DB PGlite, auth sesi lokal, algoritma domain (Algo-001..004), konstanta enum, dan date helper.
  - `src/app/api/` — REST API route tipis yang melakukan validasi, otorisasi peran, memanggil `withTransaction()`, dan mengembalikan JSON rapi dengan status HTTP tepat.
  - `src/components/ui/` — primitif UI reusable (`Card`, `Button`, `Chip`, `Badge`, `Toast`, `BottomSheet`, `BrandMark`).
  - `src/components/cycle/` — komponen domain (`CycleRing`, `WeekStrip`, `DayLogSheet`, `TrendBarChart`).
  - `src/components/layout/` — shell navigasi (`PhoneShell`, `BottomNav`, `PortalHeader`, `DbInspectorDrawer`).
- Hindari over-engineering: jangan menambah state management library (Redux/Zustand) atau ORM berat jika React state + SQL parameterized sudah bersih dan cukup.

## 2. Database Lokal Reproducible (Tanpa Docker)
- Mesin basis data adalah **PGlite** (PostgreSQL WASM embedded) yang membaca:
  1. `database/schema-seed.sql` (skema dan data sintetis persis dari `CYCLE PostgreSQL.sql`).
  2. `database/app-migrations.sql` (penyesuaian aditif `Konten.isi_konten`).
- Seluruh query wajib **parameterized** (`$1, $2, ...`). Dilarang menggabungkan input pengguna ke string SQL.
- Setiap mutasi data wajib lewat `withTransaction(label, meta, fn)` agar selalu atomik (`COMMIT` bila sukses, `ROLLBACK` bila gagal) dan terlihat di Inspektor DB.
- Kolom sensitif (`kata_sandi_hash`) tidak boleh pernah dikirim ke browser.

## 3. Kesesuaian DPSI & SKSI
- Pertahankan pemetaan enum DB ke label Bahasa Indonesia di `src/lib/constants.js`:
  - `intensitas_aliran`: `Spotting` (Bercak), `Light` (Ringan), `Medium` (Sedang), `Heavy` (Deras).
  - `kategori_keluhan`: `Kram Perut`, `Sakit Kepala`, `Nyeri Payudara`, `Jerawat`.
  - `tujuan`: `Lacak Siklus`, `Program Hamil`, `Pantau Kehamilan`.
  - `status_publikasi`: `Draft`, `Pending_Review`, `Approved`, `Revision_Needed`, `Published`, `Archived`.
  - `status_persetujuan`: `Approved`, `Rejected`, `Revision_Needed`.
- Semua peran memiliki akses terkendali:
  - `Pengguna`: UC-01 s.d. UC-16.
  - `Partner`: UC-01, UC-17 (read-only sesuai izin `BerbagiKonten`).
  - `Admin`: UC-01, UC-18, UC-20.
  - `TenagaMedis`: UC-01, UC-19 (wajib validasi `nomor_str_aktif`).

## 4. Performa React & Next.js (`vercel-react-best-practices`)
- Gunakan `Promise.all()` untuk request independen (baik di API route maupun di halaman client).
- Jangan membuat komponen di dalam fungsi komponen lain.
- Gunakan `useTransition` atau state loading lokal yang jelas saat submit form.
- Impor ikon secara langsung dari `lucide-react` (tree-shakeable).
- Simpan aset statis (logo) di `public/images/cycle-logo.png` dan favicon tab di `src/app/icon.png`, bukan string base64 raksasa di kode JS.

## 5. Konsistensi Desain UI
- Wajib mematuhi token warna, tipografi, radius, elevasi, dan tone komunikasi pada [docs/DESIGN_GUIDELINE.md](file:///Users/bangjhener/Desktop/Telkom/Semester%205/RSI/Tugas/Tubes/docs/DESIGN_GUIDELINE.md).
- Gunakan bahasa Indonesia yang hangat, sopan, tenang, tidak menghakimi, dan tidak bertele-tele.
- Gunakan ikon garis tipis yang konsisten; hindari emoji untuk elemen navigasi atau tombol utama.
