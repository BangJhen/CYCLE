# Naskah Video Demo Prototipe — CYCLE

**Durasi target**: ~4 menit 30 detik  
**Format**: 1920×1080 @ 30fps  
**Audio**: Suara narator santai namun jelas, musik latar akustik/lo-fi lembut tanpa vokal (-20 dB di bawah suara).  
**Subtitle pendamping**: [DEMO_SUBTITLES.srt](DEMO_SUBTITLES.srt)

## Gaya Subtitle yang Direkomendasikan (untuk HyperFrames / Editor)

- **Posisi**: tengah bawah, dalam batas aman 80% *title-safe* (di atas bar navigasi bawah).
- **Ukuran**: kecil dan rapi (`22px` pada 1080p, maksimal 2 baris pendek).
- **Font**: `Quicksand SemiBold`.
- **Wadah**: pill gelap transparan `rgba(43, 36, 48, 0.82)` dengan `backdrop-filter: blur(8px)`, border tipis `rgba(255, 180, 204, 0.35)`, teks putih `#FFFFFF`, sorotan kata kunci `#FF9BB8`.

---

## Persiapan Sebelum Rekam

```bash
cd CYCLE
npm run db:reset
npm run dev
```

Buka `http://localhost:3000/login` pada jendela browser bersih tanpa bookmark bar. Semua akun demo memakai kata sandi **`demo123`**.

---

## Storyboard & Naskah Narasi

### 00:00 sampai 00:22 | Scene 1: Pembuka & Login (`UC-01`, `A-01`, `A-02`)
- **Aksi layar**: Tampilkan halaman `/login` dengan logo CYCLE. Sorot tombol tab Daftar, lalu kembali ke Masuk dan klik chip akun demo `Pengguna` (`demo01@example.test`), klik **Masuk**.
- **Narasi**:
  > Halo semuanya. Ini adalah demo prototipe **CYCLE**, sistem informasi pemantauan kesehatan reproduksi perempuan dari Kelompok Tiga Bait. Aplikasi ini dibangun dengan Next.js, Tailwind CSS, dan PostgreSQL lokal memakai PGlite tanpa Docker. Mari kita mulai dari halaman masuk dan masuk sebagai Pengguna.

---

### 00:22 sampai 00:55 | Scene 2: Hari Ini & Prediksi Siklus (`UC-05`, `A-03`)
- **Aksi layar**: Tampilkan `/beranda`. Arahkan kursor ke `WeekStrip`, `CycleRing`, peringatan anomali (bila aktif), dan pill peluang hamil. Klik satu chip gejala cepat (mis. `Kram Perut`).
- **Narasi**:
  > Di halaman **Hari Ini**, pengguna langsung melihat posisi hari siklus pada cincin interaktif lengkap dengan fase haid, masa subur, dan ovulasi. Sistem juga menghitung ulang prediksi serta mendeteksi dini anomali seperti Polimenore atau Oligomenore lewat **Algo-001**. Di bawahnya tersedia pencatatan gejala cepat satu ketuk dan kartu wawasan harian.

---

### 00:55 sampai 01:35 | Scene 3: Kalender & Modal CRUD + Rollback (`UC-02`, `UC-03`, `UC-04`)
- **Aksi layar**: Pindah ke `/kalender`. Ketuk tanggal yang sedang haid (atau bertumpuk dengan `2026-09-01`) untuk mencoba simpan invalid dan perlihatkan pesan error. Kemudian ketuk tanggal baru (`2026-12-20`), atur durasi `5` hari dan intensitas `Deras`, klik **Tandai haid mulai**. Pindah ke tab **Gejala**, tambah `Kram Perut` tingkat `4`. Pindah ke tab **Mood**, simpan mood `Senang`.
- **Narasi**:
  > Di halaman **Kalender**, pengguna bisa melihat riwayat dan prediksi beberapa bulan sekaligus. Mengetuk tanggal akan membuka lembar catatan bertab **Haid**, **Gejala**, dan **Mood**. Jika kita mencoba memasukkan jadwal haid yang bertumpuk, validasi server langsung menolaknya dan transaksi di-*rollback*. Ketika kita menyimpan data yang valid, siklus, gejala, dan jurnal mood langsung tersimpan ke PostgreSQL serta memperbarui kalender secara real time.

---

### 01:35 sampai 02:05 | Scene 4: Wawasan & Riwayat Editable (`UC-06`, `A-13`, `A-04`)
- **Aksi layar**: Pindah ke `/wawasan`. Gulir perlahan melewati kartu ringkasan, grafik **Panjang Siklus**, **Durasi Haid**, dan **Gejala Paling Sering**. Ubah durasi pada salah satu baris riwayat haid lalu klik ikon simpan.
- **Narasi**:
  > Pada menu **Wawasan**, sistem menyajikan analitik tren panjang siklus, durasi haid, dan gejala paling sering. Riwayat haid di bawahnya juga bisa diedit langsung per baris. Setiap perubahan otomatis menghitung ulang rata-rata, skor keyakinan, dan grafik prediksi.

---

### 02:05 sampai 02:25 | Scene 5: Edukasi Terverifikasi Medis (`UC-08`–`UC-10`, `A-11`)
- **Aksi layar**: Pindah ke `/edukasi`. Klik chip filter kategori (mis. `Siklus Menstruasi` lalu `Kesuburan`) dan sorot lencana `STR`.
- **Narasi**:
  > Semua konten di menu **Edukasi** hanya menampilkan materi yang sudah berstatus terbit dan disetujui tenaga medis ber-STR. Pengguna bisa menyaring artikel, video, audio, atau animasi sesuai kategori.

---

### 02:25 sampai 03:10 | Scene 6: Menu Saya, Kehamilan, Wearable & Privasi (`UC-07`, `UC-11`–`UC-16`)
- **Aksi layar**: Buka `/saya`. Kunjungi secara ringkas:
  1. **Profil & Mode Anonim** (`/saya/profil`): perlihatkan toggle `Mode anonim`.
  2. **Pantau Kehamilan** (`/saya/kehamilan`): masukkan contoh HPHT valid lalu lihat HPL dan trimester (`Algo-002`).
  3. **Kalkulator Kesehatan** (`/saya/kalkulator`): hitung masa subur.
  4. **Perangkat Wearable** (`/saya/wearable`): klik **Sinkron demo**.
  5. **Berbagi ke Partner** (`/saya/berbagi`): tunjukkan izin granular per kategori dan token acak 64 karakter hex (`Algo-003`).
  6. **Privasi & Notifikasi** (`/saya/privasi`): perlihatkan sakelar persetujuan UU PDP, pengingat, serta formulir hapus data permanen dengan verifikasi kata sandi (`UC-14`).
- **Narasi**:
  > Di menu **Saya**, seluruh fitur lanjutan dan privasi dikumpulkan secara rapi. Pengguna bisa mengaktifkan mode anonim, memantau kehamilan dari HPHT ke HPL lewat **Algo-002**, serta memakai kalkulator kesehatan dan sinkronisasi sensor wearable. Untuk kolaborasi, fitur **Berbagi ke Partner** membuat token unik 64 karakter dengan izin per kategori data. Seluruh kendali privasi mengikuti prinsip UU PDP, termasuk penghapusan permanen data kesehatan dengan verifikasi kata sandi.

---

### 03:10 sampai 03:32 | Scene 7: Portal Partner (`UC-17`, `Algo-004`, `A-08`)
- **Aksi layar**: Keluar, masuk sebagai `partner01@example.test`. Pastikan token `demo-token-01` terisi lalu klik **Lihat data terbagi**.
- **Narasi**:
  > Sekarang kita masuk sebagai **Partner**. Melalui token tautan, partner hanya bisa melihat data baca-saja sesuai izin yang diberikan pengguna. Jika mode anonim aktif, nama pengguna otomatis disembunyikan.

---

### 03:32 sampai 03:55 | Scene 8: Portal Admin Konten & Statistik Anonim (`UC-18`, `UC-20`)
- **Aksi layar**: Keluar, masuk sebagai `admin@example.test`. Tunjukkan grafik **Statistik Anonim** (`Q-022`, `Q-023`), lalu buat satu draf konten singkat dan klik **Ajukan**.
- **Narasi**:
  > Di portal **Admin Konten**, admin memantau statistik agregat pengguna dan status konten secara anonim tanpa melihat identitas pribadi. Admin juga membuat draf konten edukasi lalu mengajukannya ke antrian tinjauan medis.

---

### 03:55 sampai 04:15 | Scene 9: Portal Tenaga Medis (`UC-19`, `A-10`)
- **Aksi layar**: Keluar, masuk sebagai `medis01@example.test`. Pilih konten di antrian, perlihatkan nomor STR aktif, lalu klik **Setujui konten**.
- **Narasi**:
  > Selanjutnya di portal **Tenaga Medis**, peninjau klinis memvalidasi nomor STR aktif sebelum menyetujui atau meminta revisi dengan catatan. Hanya konten yang disetujui dokter yang dapat diterbitkan admin.

---

### 04:15 sampai 04:38 | Scene 10: Inspektor PostgreSQL Lokal & Penutup
- **Aksi layar**: Klik tombol **Inspektor DB** di kanan bawah. Tunjukkan tab **Log Transaksi** (`BEGIN / COMMIT / ROLLBACK`), tab **Isi Tabel** (18 tabel), dan tab **Reproduksi**. Tutup dengan menampilkan halaman `/beranda` atau repo GitHub `CYCLE`.
- **Narasi**:
  > Terakhir, inilah **Inspektor DB** untuk demo teknis. Setiap aksi tadi benar-benar tercatat sebagai transaksi SQL atomik di PostgreSQL lokal, baik **COMMIT** maupun **ROLLBACK**. Repositori **CYCLE** dapat langsung dijalankan ulang di perangkat lain hanya dengan `npm install`, `npm run db:init`, dan `npm run dev`. Terima kasih sudah menonton.
