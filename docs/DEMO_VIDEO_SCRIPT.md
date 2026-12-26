# Script Voiceover Video Demo — CYCLE (Exact 3:00)

Gunakan naskah ini untuk mengisi suara (**voiceover**) di atas video `CYCLE_Demo_Final.mp4` (`1920x1080`, `30fps`, durasi tepat `03:00`).
Setiap paragraf sudah dicocokkan detik-per-detik dengan subtitle yang tertanam di video maupun file `CYCLE_Demo_Subtitles.srt`.

## Scene 1 · Pembuka (`00:00` sampai `00:10`)
> Halo semuanya. Ini adalah demo prototipe CYCLE dari Kelompok Tiga Bait. Aplikasi pemantauan kesehatan reproduksi dengan Next.js dan PostgreSQL lokal.

## Scene 2 · Masuk & Daftar (UC-01) (`00:10` sampai `00:26`)
> Kita mulai dari halaman masuk yang memakai logo baru CYCLE dan palet blush lembut. Pengguna baru bisa mendaftar sebagai Pengguna atau Partner dengan validasi lengkap. Untuk demo, kita langsung masuk memakai akun demo01.

## Scene 3 · Hari Ini & Prediksi (UC-05) (`00:26` sampai `00:46`)
> Di layar Hari Ini, cincin siklus menampilkan fase aktif serta hitung mundur haid berikutnya. Sistem otomatis menghitung prediksi dan deteksi anomali melalui Algo-001. Pengguna juga dapat mencatat gejala harian secara cepat cukup dengan satu ketuk.

## Scene 4 · Kalender & CRUD Harian (UC-02 s.d. UC-04) (`00:46` sampai `01:14`)
> Halaman Kalender menampilkan riwayat dan prediksi beberapa bulan sekaligus. Ketuk tanggal untuk membuka modal bertab Haid, Gejala, dan Mood tanpa scrollbar kasar. Saat siklus baru disimpan, durasi dan intensitas aliran tercatat ke PostgreSQL. Tab Gejala dan Mood memudahkan pencatatan keluhan beserta jurnal singkat. Kembali ke beranda, cincin siklus langsung diperbarui menjadi Hari ke-1.

## Scene 5 · Wawasan & Tabel Editable (UC-06) (`01:14` sampai `01:36`)
> Menu Wawasan merangkum rata-rata siklus, durasi haid, dan skor keyakinan prediksi. Grafik SVG menampilkan tren panjang siklus, durasi haid, serta gejala tersering. Riwayat haid di bawahnya bisa ditambah, diubah, atau dihapus langsung per baris.

## Scene 6 · Edukasi Terverifikasi (UC-08 s.d. UC-10) (`01:36` sampai `01:52`)
> Menu Edukasi hanya menampilkan materi terbit yang sudah disetujui tenaga medis ber-STR. Seluruh kategori tersusun rapi dengan chip wrap sehingga bebas scroll horizontal.

## Scene 7 · Menu Saya & Privasi UU PDP (UC-07, UC-11 s.d. UC-16) (`01:52` sampai `02:24`)
> Menu Saya mengumpulkan pengaturan profil, mode anonim, dan fitur lanjutan. Fitur Kehamilan menghitung HPL serta trimester otomatis melalui Algo-002. Tersedia Kalkulator Kesehatan dan sinkronisasi sensor Wearable berbasis izin. Berbagi ke partner membuat token unik 64 karakter hex sesuai izin per kategori data. Pengaturan Privasi mengikuti prinsip UU PDP termasuk hapus data terverifikasi sandi.

## Scene 8 · Portal Partner, Admin & Tenaga Medis (UC-17 s.d. UC-20) (`02:24` sampai `02:42`)
> Di portal Partner, akses bersifat baca-saja sesuai kategori yang diizinkan pengguna. Portal Admin menyajikan Statistik Anonim tanpa identitas serta alur draf konten. Tenaga Medis memvalidasi nomor STR aktif sebelum menyetujui konten untuk terbit.

## Scene 9 · Inspektor DB & Penutup (`02:42` sampai `03:00`)
> Inspektor DB membuktikan setiap aksi berjalan sebagai transaksi COMMIT dan ROLLBACK. Seluruh 18 tabel PostgreSQL tersimpan lokal di folder data PGlite tanpa Docker. Repo publik CYCLE siap dijalankan ulang dengan npm install, db:init, dan dev. Terima kasih.
