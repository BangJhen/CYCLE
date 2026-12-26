# Demo Video Production Rules — CYCLE (Femtech)

Aturan ini mengatur alur perekaman web, penyusunan naskah narasi, desain subtitle, dan komposisi video demo prototipe **CYCLE** agar rapi, konsisten, dan mencakup hampir seluruh fitur pada dokumen DPSI Revisi D & SKSI Versi 1.2.

---

## 1. Alur Perekaman & Produksi Video

1. **Persiapan Lingkungan Bersih**:
   - Pastikan basis data lokal dalam kondisi awal: `npm run db:reset`.
   - Jalankan aplikasi di `http://localhost:3000` (`npm run dev` atau `npm run build && npm run start`).
   - Tutup tab browser yang tidak relevan dan sembunyikan bookmark bar agar frame bersih.
   - Akun demo (sandi semua akun: `demo123`): `demo01@example.test`, `demo04@example.test`, `partner01@example.test`, `medis01@example.test`, `admin@example.test`.

2. **Pemilihan Tool Perekaman**:
   - **Utama (Video Terkomposisi)**: gunakan **`hyperframes`** + **`hyperframes-cli`** (`capture`, `init`, `check`, `snapshot`, `preview`, `render`) untuk merekam halaman web, menyusun scene di `compositions/`, memasang device frame, dan merender video 1920×1080 @ 30fps.
   - **Komponen Visual & Subtitle**: cari di **`hyperframes-registry`** (`catalog --query "..."`) untuk efek seperti `browser-device-stage`, `caption-editorial-emphasis`, `lt-clean-bar`, atau `agent-cursor`.
   - **Audio, Musik & Voiceover**: gunakan **`media-use`** (TTS lokal/HeyGen, musik latar lembut non-vokal, ducking audio di bawah narasi).
   - **Interaksi GUI Asli**: gunakan **`orca-computer-use`** hanya bila perlu mengontrol jendela browser/aplikasi asli.

3. **Catatan HyperFrames Contract**:
   - Setiap elemen berwaktu wajib memakai `class="clip"`, `data-start`, dan `data-duration`.
   - Sebelum render akhir, jalankan `npx hyperframes check --json` dan tinjau snapshot setiap scene.

---

## 2. Cakupan Fitur Wajib

Video demo utama (target **4 s.d. 5 menit**) wajib memperlihatkan alur lintas 4 peran secara berurutan:
1. Pembuka & Login/Daftar (`UC-01`, `A-01`, `A-02`)
2. Hari Ini (`UC-05`, `A-03`): `CycleRing`, `WeekStrip`, status anomali, peluang hamil, catat cepat gejala
3. Kalender & CRUD Harian (`UC-02`, `UC-03`, `UC-04`): modal bertab `Haid`, `Gejala`, `Mood` + validasi gagal (`ROLLBACK`) & sukses (`COMMIT`)
4. Wawasan & Tabel Editable (`UC-06`, `A-13`, `A-04`): grafik tren & edit langsung riwayat haid
5. Edukasi Medis (`UC-08`–`UC-10`, `A-11`): filter kategori & verifikasi STR
6. Menu Saya: Profil/Mode Anonim, Kehamilan (`Algo-002`), Kalkulator (`UC-11`), Wearable (`UC-15`), Berbagi Token 64-hex (`Algo-003`), Privasi UU PDP/Notifikasi/Hapus Data (`UC-12`–`UC-14`)
7. Portal Partner (`UC-17`, `Algo-004`)
8. Portal Admin Konten (`UC-18`, `UC-20`)
9. Portal Tenaga Medis (`UC-19`)
10. Inspektor PostgreSQL Lokal (`PGlite`): log `BEGIN/COMMIT/ROLLBACK` & 18 tabel

---

## 3. Aturan Naskah & Desain Subtitle

- **Bahasa**: Bahasa Indonesia santai namun jelas dan profesional. Hindari strip panjang (`—` / `–`); gunakan dua kalimat pendek yang bersih.
- **Subtitle**: pill semi-transparan plum gelap (`rgba(43, 36, 48, 0.82)` + `backdrop-filter: blur(8px)`), font `Quicksand SemiBold` ukuran kecil `20px–24px` pada 1080p, 1 sampai 2 baris pendek, berada di dalam batas aman 80% title-safe tanpa menutupi navigasi bawah.
- **File Acuan**: [docs/DEMO_VIDEO_SCRIPT.md](../../docs/DEMO_VIDEO_SCRIPT.md) dan [docs/DEMO_SUBTITLES.srt](../../docs/DEMO_SUBTITLES.srt).
