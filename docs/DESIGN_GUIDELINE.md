# Design Guideline — Anindya

**Anindya** adalah prototipe Sistem Informasi Pemantauan Kesehatan Reproduksi Perempuan (*Femtech*) oleh Kelompok Tiga Bait (Telkom University). Dokumen ini menjadi acuan tunggal desain visual, interaksi, dan suara produk agar antarmuka konsisten, sederhana, modern, dan tetap hangat serta feminin di seluruh peran (**Pengguna**, **Partner**, **Admin Konten**, dan **Tenaga Medis**).

---

## 1. Arah Estetika: *Soft Editorial Wellness*

Terinspirasi dari prototipe HTML sebelumnya (logo bulan sabit dengan siluet perempuan, judul serif miring bergaya majalah, dan warna pastel hangat), tampilan disempurnakan agar terasa lebih ringan, bersih, modern, dan mudah dibaca di mobile maupun desktop:

- **Hangat & Empatik**: Palet blush/rose lembut dengan tinta plum gelap — bukan neon pink menyilaukan, bukan putih medis dingin.
- **Sederhana & Fokus**: Satu layar menjawab satu pertanyaan utama (misalnya layar *Hari Ini* fokus pada "Hari siklus ke berapa?").
- **Konsisten Lintas Peran**: Portal Partner, Admin Konten, dan Tenaga Medis memakai token warna, tipografi, radius, dan kartu yang sama seperti aplikasi Pengguna — hanya tata letaknya yang melebar responsif untuk kebutuhan desktop.
- **Aksesibel & Jelas**: Kontras teks utama tinggi, status siklus dibedakan oleh kombinasi warna, bentuk (solid vs garis putus), dan teks/legenda.

---

## 2. Sistem Warna (*Color Tokens*)

Semua token didefinisikan di `src/app/globals.css` (Tailwind v4 `@theme`).

### Brand & Surface
| Token | Hex | Penggunaan |
|---|---|---|
| `--color-rose-primary` | `#D6336C` | Aksen utama, tautan aktif, heading kecil merek, fokus border |
| `--color-rose-action` | `#E84C7A` | Tombol CTA utama, titik fase haid pada cincin & kalender |
| `--color-rose-soft` | `#FCE4EC` | Latar chip/badge lembut, pill aktif navigasi |
| `--color-rose-blush` | `#FFF1F5` | Gradien atas latar layar & aksen kartu lembut |
| `--color-canvas` | `#FFF7FA` | Latar utama aplikasi |
| `--color-surface` | `#FFFFFF` | Kartu, bottom sheet, navigasi bawah, input |
| `--color-line` | `#F0D6E0` | Garis pemisah halus, border kartu & input |
| `--color-ink` | `#2B2430` | Teks utama (plum charcoal, lebih lembut dari `#000000`) |
| `--color-muted` | `#746A7B` | Teks sekunder, label, caption, metadata |

### Semantik Fase Siklus (Wajib Konsisten di Cincin, Kalender & Legenda)
| Fase | Latar / Fill | Teks / Stroke | Aturan Visual |
|---|---|---|---|
| **Haid** | `#E84C7A` | `#FFFFFF` | Lingkaran solid rose |
| **Prediksi Haid** | `#FFFFFF` | `#D6336C` | Garis putus-putus (*dashed* 2px) |
| **Masa Subur** | `#E4EEFF` | `#2459A8` | Lingkaran lembut biru muda |
| **Ovulasi** | `#3B8CF0` | `#FFFFFF` | Lingkaran solid biru cerah |
| **Hari Ini** | *(sesuai fase)* | `#2B2430` | Cincin outline 2px plum charcoal |

### Status Sistem & Alur Konten
| Status | Latar | Teks | Contoh |
|---|---|---|---|
| Sukses / Published / Approved / Active / Granted | `#E2F7EE` | `#166547` | Konten terbit, koneksi aktif |
| Menunggu / Pending_Review / Pending | `#FFF4DB` | `#875800` | Antrian tinjauan medis |
| Peringatan / Revision_Needed / Revoked / Anomali | `#FDE8E8` | `#A61E24` | Perlu revisi, koneksi dicabut, oligomenore |
| Netral / Draft / Archived | `#F3EFF4` | `#5E5466` | Draf konten, arsip |

---

## 3. Tipografi

Memakai dua pasangan Google Fonts melalui `next/font/google`:

1. **Display / Editorial**: `Playfair Display` (Regular 500, SemiBold 600, Italic 500)
   - Digunakan untuk: judul halaman (`h1`), angka fokus siklus (`Hari ke-10`), judul kartu wawasan, judul bottom sheet, dan salam penyambutan.
   - Memberikan karakter feminin, tenang, dan personal bergaya editorial.
2. **UI / Body**: `Quicksand` (Regular 400, Medium 500, SemiBold 600, Bold 700)
   - Digunakan untuk: seluruh paragraf, tombol, label formulir, chip, tabel, navigasi, angka ringkasan data.
   - Sudut huruf membulat yang ramah dan tetap sangat terbaca di ukuran kecil.
3. **Monospace**: `ui-monospace` khusus untuk token tautan berbagi (64 karakter heksadesimal), nomor STR, dan log SQL di Inspektor DB.

### Skala Ukuran
- Judul halaman (`h1`): `1.75rem–2rem` (`Playfair Display`, italic 500)
- Angka hero siklus: `2.1rem` (`Playfair Display`, italic 500)
- Judul bagian / kartu: `1.05rem–1.15rem` (`Playfair Display`, 600)
- Body teks: `0.9375rem` / `15px` (`Quicksand`, 500, line-height 1.6)
- Tombol utama: `0.9375rem` (`Quicksand`, 700)
- Label & caption: `0.75rem–0.8125rem` (`Quicksand`, 600)

---

## 4. Spasial, Radius & Elevasi

- **Radius**:
  - Kartu utama (`Card`): `20px` (`rounded-[20px]`)
  - Bottom sheet / modal: `28px` di sudut atas
  - Input & select: `16px` (halaman login: pill `22px`)
  - Tombol CTA utama, chip, badge, pill: `9999px` (`rounded-full`)
- **Bayangan (*Shadow*)**:
  - Sangat lembut bernuansa rose: `0 10px 30px -18px rgba(214, 51, 108, 0.22)` untuk shell/kartu penting.
  - Hindari drop shadow hitam pekat.
- **Layar Mobile-First (Pengguna)**:
  - Bingkai terpusat `max-w-[440px]` di desktop dengan latar blush bertekstur radial sangat halus agar tetap terasa seperti aplikasi mobile pendamping yang elegan.
  - Navigasi bawah fixed 5 menu: **Hari Ini**, **Kalender**, **Wawasan**, **Edukasi**, **Saya**.
- **Layar Desktop-Friendly (Partner, Admin Konten, Tenaga Medis)**:
  - Kontainer `max-w-[1040px]` dengan header atas bersih berisi logo Anindya, peran aktif, tombol **Reset Data Demo**, dan **Keluar**.

---

## 5. Ikonografi & Logo

- **Logo Resmi**: `public/images/anindya-logo.png` (bulan sabit dengan siluet wajah perempuan bernuansa rose) diekstrak dari prototipe HTML DPSI.
  - Halaman Masuk/Daftar: lebar `116px` di tengah atas dengan drop-shadow rose halus.
  - Header/App Bar: lebar `34px–38px`.
- **Ikon**: Wajib memakai **`lucide-react`** dengan `strokeWidth={1.65}` untuk konsistensi garis halus. Jangan gunakan emoji sebagai ikon navigasi, tab, atau tombol utama.

---

## 6. Komponen Inti

1. **`CycleRing`** (`src/components/cycle/CycleRing.jsx`):
   - Satu titik per hari dalam satu siklus berjalan (menggunakan warna fase Haid, Masa Subur, Ovulasi, atau netral).
   - Hari ini ditampilkan sebagai lingkaran putih bernomor lebih besar dengan stroke warna fase.
   - Pusat cincin menampilkan fase saat ini, `Hari ke-N` (`Playfair Display` italic), dan hitung mundur haid berikutnya.
2. **`WeekStrip`** (`src/components/cycle/WeekStrip.jsx`):
   - Tujuh hari minggu berjalan yang bisa diketuk langsung untuk membuka `DayLogSheet`.
3. **`DayLogSheet`** (`src/components/cycle/DayLogSheet.jsx`):
   - Bottom sheet pencatatan harian terpadu: tab/bagian **Haid** (mulai/ubah/hapus siklus, stepper durasi 1–14, chip intensitas Bercak/Ringan/Sedang/Deras), **Gejala** (4 kategori enum DB + keparahan 1–5), dan **Mood & Jurnal** (`JurnalMood`).
4. **`TrendBarChart`** (`src/components/cycle/TrendBarChart.jsx`):
   - Grafik batang SVG responsif bernuansa rose/lavender/amber dengan garis putus rata-rata, tanpa ketergantungan library chart berat.
5. **`DbInspectorDrawer`** (`src/components/layout/DbInspectorDrawer.jsx`):
   - Tombol mengambang tipis bertema gelap plum (`#231D2A`) di sudut kanan bawah untuk demo presentasi RSI: menampilkan log transaksi SQL real-time (`BEGIN / COMMIT / ROLLBACK`), penjelajah isi tabel PostgreSQL PGlite langsung, dan tombol reset demo.

---

## 7. Nada Bahasa (*Microcopy*)

- Gunakan Bahasa Indonesia yang **hangat, jelas, menghormati privasi, dan tidak menghakimi**.
- Contoh pesan sukses: *"Siklus tersimpan. Hari siklus, kalender, dan prediksi sudah diperbarui."*
- Contoh peringatan medis: *"Pola siklus terdeteksi Oligomenore. Aplikasi ini bukan pengganti diagnosis dokter — pertimbangkan berkonsultasi dengan tenaga medis."*
- Jangan pernah menampilkan pesan error teknis mentah/stack trace ke pengguna; tampilkan pesan validasi yang ramah dan jelas.
- Label intensitas aliran di UI memakai padanan Bahasa Indonesia (`Bercak`, `Ringan`, `Sedang`, `Deras`) sementara nilai tersimpan di PostgreSQL tetap `Spotting`, `Light`, `Medium`, `Heavy`.

---

## 8. Aturan Do / Don't

- **Do**:
  - Pakai spacing lapang dan border halus `#F0D6E0`.
  - Selalu tampilkan umpan balik (toast/alert) setelah aksi simpan/ubah/hapus.
  - Gunakan `aria-label`, kontras yang baik, dan `focus-visible:ring` rose lembut.
- **Don't**:
  - Jangan gunakan font generic (`Arial`, `Inter`, `Roboto`) untuk heading atau body.
  - Jangan membuat tombol atau badge warna-warni acak di luar palet guideline.
  - Jangan mencampur gaya abu-abu polos untuk peran Admin/Medis/Partner.
  - Jangan mengorbankan kejelasan fungsional demi dekorasi berlebihan.
