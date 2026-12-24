-- Penyesuaian ringan agar konten edukasi dapat dibaca langsung di prototipe web.
-- Tidak mengubah kolom, constraint, atau relasi asli dari CYCLE PostgreSQL.sql.

ALTER TABLE Konten
    ADD COLUMN IF NOT EXISTS isi_konten TEXT;

UPDATE Konten
SET isi_konten = 'Siklus menstruasi terdiri dari fase menstruasi, folikular, ovulasi, dan luteal. Panjang siklus normal umumnya berkisar 21 sampai 35 hari dengan durasi haid 3 sampai 7 hari. Mencatat tanggal mulai, durasi, dan intensitas aliran secara rutin membantu mengenali pola tubuh serta mendeteksi dini perubahan seperti polimenore atau oligomenore.'
WHERE id_konten = '60000000-0000-4000-8000-000000000001' AND isi_konten IS NULL;

UPDATE Konten
SET isi_konten = 'Kram menstruasi disebabkan oleh kontraksi rahim yang dipicu hormon prostaglandin. Kompres hangat di perut bawah, peregangan ringan, istirahat cukup, dan hidrasi hangat dapat membantu meredakan rasa nyeri. Segera konsultasikan dengan tenaga medis apabila nyeri sangat berat hingga mengganggu aktivitas harian.'
WHERE id_konten = '60000000-0000-4000-8000-000000000002' AND isi_konten IS NULL;

UPDATE Konten
SET isi_konten = 'Ovulasi diperkirakan terjadi sekitar 14 hari sebelum hari pertama haid berikutnya. Masa subur berlangsung sekitar 5 hari sebelum ovulasi hingga 1 hari sesudah ovulasi. Kombinasi pencatatan siklus dan pengamatan suhu basal tubuh dapat meningkatkan keyakinan estimasi masa subur.'
WHERE id_konten = '60000000-0000-4000-8000-000000000003' AND isi_konten IS NULL;

UPDATE Konten
SET isi_konten = 'Latihan pernapasan dalam, peregangan bahu, dan jeda istirahat teratur membantu menjaga ketenangan emosional selama fase pramenstruasi. Catatan ini masih menunggu rujukan sumber klinis tambahan sebelum dapat diterbitkan.'
WHERE id_konten = '60000000-0000-4000-8000-000000000004' AND isi_konten IS NULL;

UPDATE Konten
SET isi_konten = 'Pemantauan kehamilan dibagi menjadi trimester pertama (0–13 minggu), trimester kedua (14–27 minggu), dan trimester ketiga (28–40 minggu). Pastikan asupan asam folat, zat besi, serta kontrol rutin bersama dokter atau bidan sesuai jadwal.'
WHERE id_konten = '60000000-0000-4000-8000-000000000005' AND isi_konten IS NULL;
