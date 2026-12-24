-- Kumpulan query untuk PostgreSQL (database femtech). Jalankan satu per satu di Query Tool.
-- Jalankan query secara terpisah atau pilih query yang ingin dieksekusi.

-- 1. Melihat seluruh catatan siklus beserta nama pengguna.
SELECT p.nama, s.tanggal_mulai, s.durasi_haid, s.intensitas_aliran
FROM SiklusMenstruasi AS s
JOIN Pengguna AS p ON p.id_pengguna = s.id_pengguna
ORDER BY s.tanggal_mulai, p.nama;

-- 2. Memfilter transaksi siklus selama Juli-September 2026.
SELECT id_siklus, id_pengguna, tanggal_mulai, durasi_haid, intensitas_aliran
FROM SiklusMenstruasi
WHERE tanggal_mulai >= '2026-07-01'
  AND tanggal_mulai < '2026-10-01'
ORDER BY tanggal_mulai;

-- 3. Menampilkan gejala dengan tingkat keparahan 4 atau 5.
SELECT p.nama, g.tanggal_pencatatan, g.kategori_keluhan, g.tingkat_keparahan
FROM Gejala AS g
JOIN Pengguna AS p ON p.id_pengguna = g.id_pengguna
WHERE g.tingkat_keparahan >= 4
ORDER BY g.tanggal_pencatatan DESC;

-- 4. Melihat prediksi yang terdeteksi anomali.
SELECT p.nama, pr.tanggal_haid_berikutnya, pr.status_anomali, pr.skor_keyakinan
FROM Prediksi AS pr
JOIN Pengguna AS p ON p.id_pengguna = pr.id_pengguna
WHERE pr.status_anomali <> 'Normal'
ORDER BY pr.tanggal_haid_berikutnya;

-- 5. Menampilkan kehamilan yang masih berjalan.
SELECT p.nama, k.hpht, k.hpl, k.usia_kehamilan_minggu, k.trimester_aktif
FROM Kehamilan AS k
JOIN Pengguna AS p ON p.id_pengguna = k.id_pengguna
WHERE k.status_kehamilan = 'Berjalan'
ORDER BY k.hpl;

-- 6. Konten yang sudah terbit dan disetujui tenaga medis.
SELECT k.judul, k.kategori, k.tipe_media, tm.status_persetujuan,
       tm.nomor_str_aktif, tm.tanggal_tinjauan
FROM Konten AS k
JOIN TinjauanMedis AS tm ON tm.id_konten = k.id_konten
WHERE k.status_publikasi = 'Published'
  AND tm.status_persetujuan = 'Approved'
ORDER BY k.tanggal_terbit DESC;

-- 7. Daftar akses berbagi yang masih aktif, beserta cakupan izinnya.
SELECT p.nama AS nama_pengguna, a.email AS email_partner,
       b.izin_siklus_haid, b.izin_masa_subur, b.izin_kehamilan,
       b.tanggal_berbagi
FROM BerbagiKonten AS b
JOIN Pengguna AS p ON p.id_pengguna = b.id_pengguna
JOIN Partner AS pt ON pt.id_partner = b.id_partner
JOIN Akun AS a ON a.id_akun = pt.id_akun
WHERE b.status_koneksi = 'Active'
ORDER BY b.tanggal_berbagi DESC;

-- ANALITIK 1. Jumlah catatan siklus dan rata-rata durasi haid per bulan.
SELECT to_char(tanggal_mulai, 'YYYY-MM') AS bulan,
       COUNT(*) AS jumlah_catatan,
       ROUND(AVG(durasi_haid), 2) AS rata_rata_durasi_haid
FROM SiklusMenstruasi
WHERE tanggal_mulai >= '2026-07-01'
  AND tanggal_mulai < '2026-10-01'
GROUP BY to_char(tanggal_mulai, 'YYYY-MM')
HAVING COUNT(*) >= 5
ORDER BY bulan;

-- ANALITIK 2. Gejala yang paling sering dicatat (hanya kategori dengan >= 3 catatan).
SELECT kategori_keluhan,
       COUNT(*) AS jumlah_catatan,
       ROUND(AVG(tingkat_keparahan), 2) AS rata_rata_keparahan
FROM Gejala
GROUP BY kategori_keluhan
HAVING COUNT(*) >= 3
ORDER BY jumlah_catatan DESC, kategori_keluhan;

-- ANALITIK 3. Pengguna dengan setidaknya tiga siklus tercatat.
SELECT p.nama,
       COUNT(s.id_siklus) AS jumlah_siklus,
       ROUND(AVG(s.durasi_haid), 2) AS rata_rata_durasi_haid
FROM Pengguna AS p
JOIN SiklusMenstruasi AS s ON s.id_pengguna = p.id_pengguna
GROUP BY p.id_pengguna, p.nama
HAVING COUNT(s.id_siklus) >= 3
ORDER BY jumlah_siklus DESC, p.nama;

-- ANALITIK 4. Distribusi hasil tinjauan medis menurut status.
SELECT status_persetujuan, COUNT(*) AS jumlah_tinjauan
FROM TinjauanMedis
GROUP BY status_persetujuan
HAVING COUNT(*) >= 1
ORDER BY jumlah_tinjauan DESC;

SELECT tanggal_mulai, durasi_haid, intensitas_aliran
FROM SiklusMenstruasi
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
ORDER BY tanggal_mulai DESC
LIMIT 6;

SELECT *
FROM Prediksi
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
ORDER BY tanggal_haid_berikutnya DESC
LIMIT 1;

SELECT *
FROM Gejala
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
  AND tanggal_pencatatan BETWEEN '2026-07-01' AND '2026-09-30'
ORDER BY tanggal_pencatatan;

SELECT *
FROM Kehamilan
WHERE id_pengguna = '10000000-0000-4000-8000-000000000004'
  AND status_kehamilan = 'Berjalan';

SELECT b.*, p.hubungan
FROM BerbagiKonten b
JOIN Partner p ON p.id_partner = b.id_partner
WHERE b.id_pengguna = '10000000-0000-4000-8000-000000000001'
  AND b.status_koneksi <> 'Revoked';

SELECT *
FROM BerbagiKonten
WHERE token_tautan = 'demo-token-01';

SELECT id_konten, judul, kategori
FROM Konten
WHERE status_publikasi = 'Pending_Review'
ORDER BY id_konten;


SELECT *
FROM Konten
WHERE status_publikasi = 'Published'
  AND kategori = 'Gejala'
ORDER BY tanggal_terbit DESC;

-- Query tambahan untuk UC-06 (grafik dan tren) dan UC-20 (statistik anonim).

-- Q-020. Panjang siklus dan durasi haid per catatan untuk grafik tren (UC-06). Panjang siklus adalah selisih hari dari catatan sebelumnya.
SELECT tanggal_mulai, durasi_haid,
       (tanggal_mulai - LAG(tanggal_mulai) OVER (ORDER BY tanggal_mulai)) AS panjang_siklus
FROM SiklusMenstruasi
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
ORDER BY tanggal_mulai;

-- Q-021. Tren gejala per bulan dan kategori untuk grafik (UC-06).
SELECT to_char(tanggal_pencatatan, 'YYYY-MM') AS bulan, kategori_keluhan,
       COUNT(*) AS jumlah_catatan,
       ROUND(AVG(tingkat_keparahan), 2) AS rata_rata_keparahan
FROM Gejala
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
GROUP BY to_char(tanggal_pencatatan, 'YYYY-MM'), kategori_keluhan
ORDER BY bulan, kategori_keluhan;

-- Q-022. Statistik anonim: jumlah pengguna per tujuan, tanpa identitas (UC-20).
SELECT tujuan, COUNT(*) AS jumlah_pengguna,
       SUM(mode_anonim::int) AS mode_anonim_aktif
FROM Pengguna
GROUP BY tujuan
ORDER BY jumlah_pengguna DESC, tujuan;

-- Q-023. Statistik anonim: jumlah konten per status publikasi (UC-20).
SELECT status_publikasi, COUNT(*) AS jumlah_konten
FROM Konten
GROUP BY status_publikasi
ORDER BY jumlah_konten DESC, status_publikasi;

-- Query tambahan untuk tabel baru dan use case yang belum punya query.

-- Q-024. Riwayat mood dan jurnal pada rentang tanggal (UC-04).
SELECT mood, catatan, tanggal
FROM JurnalMood
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
  AND tanggal BETWEEN '2026-07-01' AND '2026-09-30T23:59:59'
ORDER BY tanggal DESC;

-- Q-025. Tren mood per bulan untuk grafik (UC-06).
SELECT to_char(tanggal, 'YYYY-MM') AS bulan, mood, COUNT(*) AS jumlah_catatan
FROM JurnalMood
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
GROUP BY to_char(tanggal, 'YYYY-MM'), mood
ORDER BY bulan, mood;

-- Q-026. Pengingat aktif milik pengguna (UC-12).
SELECT jenis, waktu, aktif
FROM Notifikasi
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
  AND aktif
ORDER BY waktu, jenis;

-- Q-027. Status persetujuan per jenis data (UC-13). Juga dibaca UC-02, UC-03, dan UC-15 sebagai prasyarat.
SELECT jenis_data, status, tanggal
FROM Persetujuan
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
ORDER BY jenis_data;

-- Q-028. Hash kata sandi untuk verifikasi sebelum hapus data (UC-14).
SELECT a.id_akun, a.kata_sandi_hash
FROM Pengguna AS p
JOIN Akun AS a ON a.id_akun = p.id_akun
WHERE p.id_pengguna = '10000000-0000-4000-8000-000000000001';

-- Q-029. Perangkat terhubung dan waktu sinkronisasi terakhir (UC-15).
SELECT pw.jenis_perangkat,
       COUNT(dw.id_data) AS jumlah_data,
       MAX(dw.waktu) AS sinkron_terakhir
FROM PerangkatWearable AS pw
LEFT JOIN DataWearable AS dw ON dw.id_perangkat = pw.id_perangkat
WHERE pw.id_pengguna = '10000000-0000-4000-8000-000000000001'
GROUP BY pw.id_perangkat, pw.jenis_perangkat;

-- Q-030. Data wearable yang memperkuat sebuah prediksi (UC-05, UC-15).
SELECT dw.jenis_data, dw.nilai, dw.waktu
FROM Prediksi_DataWearable AS pd
JOIN DataWearable AS dw ON dw.id_data = pd.id_data
WHERE pd.id_prediksi = '52000000-0000-4000-8000-000000000001'
ORDER BY dw.waktu;

-- Q-031. Riwayat perhitungan kalkulator kesehatan (UC-11).
SELECT jenis, masukan, hasil
FROM KalkulatorKesehatan
WHERE id_pengguna = '10000000-0000-4000-8000-000000000001'
ORDER BY jenis;

-- Q-032. Mencari akun dari email saat login (UC-01).
SELECT id_akun, kata_sandi_hash, peran
FROM Akun
WHERE email = 'demo01@example.test';
