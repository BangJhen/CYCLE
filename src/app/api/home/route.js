import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query } from "@/lib/db";
import { buildCalendarMap } from "@/lib/algorithms";
import { diffDays, normDate, todayISO } from "@/lib/dates";
import { handleApiError } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const today = todayISO();

    const [cyclesRes, predRes, gejalaRes, kontenRes] = await Promise.all([
      query(
        `SELECT id_siklus, tanggal_mulai, durasi_haid, intensitas_aliran, tgl_diperbarui
         FROM SiklusMenstruasi
         WHERE id_pengguna = $1
         ORDER BY tanggal_mulai DESC`,
        [user.id_pengguna]
      ),
      query(
        `SELECT id_prediksi, tanggal_haid_berikutnya, awal_masa_subur, akhir_masa_subur,
                tanggal_ovulasi, status_anomali, skor_keyakinan
         FROM Prediksi
         WHERE id_pengguna = $1
         ORDER BY tanggal_haid_berikutnya DESC
         LIMIT 1`,
        [user.id_pengguna]
      ),
      query(
        `SELECT id_gejala, tanggal_pencatatan, kategori_keluhan, tingkat_keparahan
         FROM Gejala
         WHERE id_pengguna = $1 AND tanggal_pencatatan = $2
         ORDER BY tgl_rekam DESC`,
        [user.id_pengguna, today]
      ),
      query(
        `SELECT id_konten, judul, kategori, tipe_media, isi_konten, tanggal_terbit
         FROM Konten
         WHERE status_publikasi = 'Published'
         ORDER BY tanggal_terbit DESC NULLS LAST
         LIMIT 4`
      ),
    ]);

    const cycles = cyclesRes.rows.map((r) => ({
      ...r,
      tanggal_mulai: normDate(r.tanggal_mulai),
    }));
    const rawPred = predRes.rows[0] || null;
    const prediksi = rawPred
      ? {
          ...rawPred,
          tanggal_haid_berikutnya: normDate(rawPred.tanggal_haid_berikutnya),
          awal_masa_subur: normDate(rawPred.awal_masa_subur),
          akhir_masa_subur: normDate(rawPred.akhir_masa_subur),
          tanggal_ovulasi: normDate(rawPred.tanggal_ovulasi),
          skor_keyakinan: Number(rawPred.skor_keyakinan),
        }
      : null;

    const latest = cycles[0] || null;
    const hariSiklus = latest ? diffDays(today, latest.tanggal_mulai) + 1 : null;
    const sisaHari = prediksi ? diffDays(prediksi.tanggal_haid_berikutnya, today) : null;
    const kalender = buildCalendarMap(cycles, prediksi);

    return NextResponse.json({
      hari_ini: today,
      hari_siklus: hariSiklus,
      siklus_terakhir: latest,
      prediksi,
      kalender,
      sisa_hari: sisaHari,
      anomali: prediksi && prediksi.status_anomali !== "Normal" ? prediksi.status_anomali : null,
      n_siklus: cycles.length,
      gejala_hari_ini: gejalaRes.rows.map((g) => ({
        ...g,
        tanggal_pencatatan: normDate(g.tanggal_pencatatan),
      })),
      rekomendasi_konten: kontenRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
