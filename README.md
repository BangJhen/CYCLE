# Anindya — Aplikasi Pemantauan Kesehatan Reproduksi Perempuan

Prototipe web **full-stack** untuk sistem informasi pemantauan kesehatan reproduksi perempuan (*Femtech*), dikembangkan oleh **Kelompok Tiga Bait** — Rekayasa Sistem Informasi (RSI), Telkom University.

Dibangun dengan pendekatan **modular, ringan, dan mudah direproduksi di komputer mana pun tanpa Docker maupun instalasi PostgreSQL terpisah**.

---

## Ringkasan Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend & Routing | **Next.js 15** (App Router, React 19, **JavaScript murni**) |
| Styling | **Tailwind CSS v4** dengan design tokens di `src/app/globals.css` |
| Tipografi & Ikon | **Playfair Display** + **Quicksand** (`next/font/google`), **lucide-react** |
| Backend API | Next.js Route Handlers (`src/app/api/**`) |
| Basis Data Lokal | **PGlite** (`@electric-sql/pglite`) — PostgreSQL asli (WASM) embedded di Node.js |
| Autentikasi | Cookie sesi `HttpOnly` bertanda tangan HMAC-SHA256 + hash kata sandi `scrypt` |

---

## Prasyarat

- **Node.js** versi **20 atau lebih baru** (direkomendasikan v20/v22/v24 LTS)
- **npm** (bawaan Node.js)
- **Tidak perlu Docker**, **tidak perlu XAMPP/Laragon**, dan **tidak perlu menginstal server PostgreSQL**

Cek versi Node.js Anda:

```bash
node -v
npm -v
```

---

## Panduan Menjalankan Proyek (Reproducible)

```bash
# 1. Clone repositori ini
git clone https://github.com/BangJhen/anindya-femtech.git
cd anindya-femtech

# 2. Pasang dependensi
npm install

# 3. (Opsional) Salin file konfigurasi lingkungan
cp .env.example .env.local

# 4. Inisialisasi basis data PostgreSQL lokal (PGlite) dari schema-seed.sql
npm run db:init

# 5. (Opsional) Verifikasi seluruh 32 query PostgreSQL asli
npm run db:verify

# 6. Jalankan server pengembangan
npm run dev
```

Setelah server aktif, buka **`http://localhost:3000`** di browser.

> **Tips:** Jika Anda langsung menjalankan `npm run dev` tanpa langkah 4, basis data tetap otomatis dibuat & di-*seed* saat pertama kali ada request ke API.

### Menjalankan Mode Produksi (Lokal)

```bash
npm run build
npm run start
```

### Reset Data Demo ke Kondisi Awal

Jika data sudah banyak berubah saat demo/pengujian, Anda bisa mereset ulang ke *seed* awal:

- **Via terminal:** `npm run db:reset`
- **Via browser:** tekan tombol **Reset Demo** di menu **Saya**, header portal, atau panel **Inspektor DB** (pojok kanan bawah).

---

## Akun Demo Lokal

Seluruh akun demo dibuat dari `database/schema-seed.sql` dan otomatis diberi hash `scrypt` untuk kata sandi **`demo123`**.

| Peran | Email | Kata Sandi | Keterangan |
|---|---|---|---|
| **Pengguna** | `demo01@example.test` | `demo123` | 3 siklus tercatat (Jul–Sep 2026), gejala, mood, wearable |
| **Pengguna (Hamil)** | `demo04@example.test` | `demo123` | Contoh pemantauan kehamilan aktif (trimester 2) |
| **Partner** | `partner01@example.test` | `demo123` | Punya token aktif `demo-token-01` |
| **Tenaga Medis** | `medis01@example.test` | `demo123` | Peninjau klinis ber-STR (`STR-DEMO-001`) |
| **Admin Konten** | `admin@example.test` | `demo123` | Kelola konten edukasi & statistik anonim |

---

## Fitur Utama & Pemetaan Use Case

### Pengguna (`UC-01` – `UC-16`)
- **Hari Ini (`/beranda`)**: Cincin hari siklus interaktif, strip minggu berjalan yang bisa diketuk, status anomali (*Normal / Polimenore / Oligomenore*), peluang hamil harian, catat cepat gejala, dan rekomendasi wawasan hari ini.
- **Kalender (`/kalender`)**: Kalender multi-bulan berkode warna (haid, prediksi haid, masa subur, ovulasi). Ketuk tanggal mana pun untuk membuka modal catatan harian bertab (**Haid** · **Gejala** · **Mood**).
- **Wawasan (`/wawasan`)**: Kartu ringkasan, grafik batang tren panjang siklus & durasi haid (garis rata-rata), gejala paling sering, riwayat mood, serta **riwayat siklus yang bisa ditambah/edit/hapus langsung** dan otomatis menghitung ulang prediksi.
- **Edukasi (`/edukasi`)**: Konten kesehatan reproduksi berstatus `Published` yang sudah disetujui tenaga medis ber-STR, lengkap dengan filter kategori.
- **Menu Saya (`/saya`)**:
  - **Profil & Mode Anonim (`/saya/profil`)** — `UC-01`, `UC-13`
  - **Pantau Kehamilan (`/saya/kehamilan`)** — `UC-07`, `Algo-002` (HPHT → HPL, usia minggu, trimester)
  - **Berbagi ke Partner (`/saya/berbagi`)** — `UC-16`, `Algo-003` (izin granular + token acak 64 karakter hex)
  - **Kalkulator Kesehatan (`/saya/kalkulator`)** — `UC-11` (masa subur & usia kehamilan)
  - **Perangkat Wearable (`/saya/wearable`)** — `UC-15` (simulasi sinkronisasi suhu basal, detak jantung, langkah)
  - **Privasi, Notifikasi & Hapus Data (`/saya/privasi`)** — `UC-12`, `UC-13`, `UC-14` (persetujuan per jenis data UU PDP & penghapusan permanen data kesehatan dengan verifikasi kata sandi)

### Partner (`UC-17`)
- **Portal Partner (`/partner`)**: Akses baca-saja melalui token tautan (`Algo-004`). Menghormati izin per kategori (`siklus`, `masa subur`, `kehamilan`) dan `mode_anonim`.

### Tenaga Medis (`UC-19`)
- **Tinjauan Medis (`/medis`)**: Memeriksa antrian konten `Pending_Review`, memvalidasi nomor STR aktif, lalu menyetujui (`Approved`) atau meminta revisi (`Revision_Needed`) beserta catatan.

### Admin Konten (`UC-18`, `UC-20`)
- **Kelola Konten & Statistik Anonim (`/admin`)**: Membuat draf konten multimedia, mengajukan tinjauan, menerbitkan (`Published`), menarik (`Archived`), dan memantau grafik agregat anonim tanpa identitas pribadi (`Q-022`, `Q-023`).

### Inspektor PostgreSQL (Demo)
- Tombol mengambang **Inspektor DB** di kanan bawah menampilkan:
  - **Log Transaksi**: preview SQL atomik (`BEGIN / COMMIT / ROLLBACK`) untuk setiap aksi tulis.
  - **Isi Tabel**: penjelajah langsung seluruh 18 tabel PostgreSQL lokal (kata sandi disamarkan).
  - **Reproduksi**: panduan CLI & tombol reset data demo.

---

## Struktur Repositori

```text
anindya-femtech/
├── database/
│   ├── schema-seed.sql         # Skema & data sintetis PostgreSQL asli
│   ├── queries.sql             # Kumpulan 32 query analitik & operasional PostgreSQL
│   └── app-migrations.sql      # Migrasi aditif (kolom Konten.isi_konten)
├── docs/
│   └── DESIGN_GUIDELINE.md     # Panduan warna, tipografi, komponen, & tone UI
├── public/images/
│   └── anindya-logo.png        # Logo Anindya
├── scripts/
│   ├── init-db.mjs             # Inisialisasi PGlite lokal
│   ├── reset-db.mjs            # Reset & re-seed PGlite lokal
│   └── verify-queries.mjs      # Uji eksekusi seluruh 32 query SQL
├── src/
│   ├── app/
│   │   ├── login/              # Halaman Masuk & Daftar
│   │   ├── (pengguna)/         # Shell mobile-first Pengguna (beranda, kalender, wawasan, edukasi, saya/*)
│   │   ├── partner/            # Portal Partner
│   │   ├── admin/              # Portal Admin Konten & Statistik Anonim
│   │   ├── medis/              # Portal Tinjauan Tenaga Medis
│   │   └── api/                # REST API modular (validasi server-side + transaksi SQL)
│   ├── components/
│   │   ├── ui/                 # BrandMark, FeedbackBanner, StatusBadge
│   │   ├── cycle/              # CycleRing, WeekStrip, DayLogSheet, TrendBarChart
│   │   └── layout/             # BottomNav, PortalHeader, DbInspectorDrawer
│   └── lib/
│       ├── db.js               # Koneksi singleton PGlite & helper withTransaction()
│       ├── auth.js             # Scrypt password hashing & HMAC HttpOnly cookie session
│       ├── algorithms.js       # Algo-001 (Prediksi), Algo-002 (Kehamilan), Algo-003/004 (Berbagi)
│       ├── constants.js        # Pemetaan enum DB ↔ label ramah pengguna
│       ├── dates.js            # Helper tanggal ISO aman
│       ├── http.js             # Helper validasi & error response HTTP
│       └── tx-log.js           # Ring buffer log transaksi untuk Inspektor DB
├── .env.example
├── AGENTS.md
└── package.json
```

---

## Panduan Desain

Seluruh komponen visual mengikuti [docs/DESIGN_GUIDELINE.md](docs/DESIGN_GUIDELINE.md) dengan pendekatan *Soft Editorial Wellness* — warna blush/berry rose lembut, aksen biru muda masa subur, tipografi editorial *Playfair Display* + *Quicksand*, dan konsistensi antar peran.

---

## Troubleshooting Ringan

| Masalah | Solusi |
|---|---|
| Error `data/pglite` korup atau skema lama | Jalankan `npm run db:reset` untuk membuat ulang basis data bersih |
| Port `3000` sudah terpakai | Jalankan `npm run dev -- -p 3001` |
| Ingin mengganti secret sesi | Salin `.env.example` ke `.env.local` dan ubah `SESSION_SECRET` |

---

## Catatan Keamanan

- Semua query PostgreSQL menggunakan **parameterized query** (`$1, $2, ...`) dan transaksi atomik.
- Kolom `kata_sandi_hash` tidak pernah dikembalikan ke respons API klien.
- Endpoint `/api/db/*` disediakan khusus untuk keperluan **demo lokal/akademik** (Inspektor DB). Sebelum deploy ke server publik, lindungi atau hapus endpoint tersebut dan wajib atur `SESSION_SECRET` acak minimal 32 karakter serta HTTPS.

---

**Tim Pengembang — Kelompok Tiga Bait (Telkom University, Prodi S1 Sains Data)**
