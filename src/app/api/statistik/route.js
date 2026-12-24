import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query } from "@/lib/db";
import { handleApiError } from "@/lib/http";

export async function GET() {
  try {
    await requireRole("Admin");
    const [tujuanRes, kontenRes, anomaliRes, gejalaRes] = await Promise.all([
      // Q-022: jumlah pengguna per tujuan tanpa identitas pribadi
      query(
        `SELECT tujuan, COUNT(*)::int AS jumlah_pengguna,
                SUM(mode_anonim::int)::int AS mode_anonim_aktif
         FROM Pengguna
         GROUP BY tujuan
         ORDER BY jumlah_pengguna DESC, tujuan`
      ),
      // Q-023: jumlah konten per status publikasi
      query(
        `SELECT status_publikasi, COUNT(*)::int AS jumlah_konten
         FROM Konten
         GROUP BY status_publikasi
         ORDER BY jumlah_konten DESC, status_publikasi`
      ),
      query(
        `SELECT status_anomali, COUNT(*)::int AS jumlah
         FROM Prediksi
         GROUP BY status_anomali
         ORDER BY jumlah DESC`
      ),
      // ANALITIK 2: gejala paling sering (agregat)
      query(
        `SELECT kategori_keluhan,
                COUNT(*)::int AS jumlah_catatan,
                ROUND(AVG(tingkat_keparahan), 2)::float AS rata_rata_keparahan
         FROM Gejala
         GROUP BY kategori_keluhan
         ORDER BY jumlah_catatan DESC, kategori_keluhan`
      ),
    ]);

    return NextResponse.json({
      pengguna_per_tujuan: tujuanRes.rows,
      konten_per_status: kontenRes.rows,
      distribusi_anomali: anomaliRes.rows,
      gejala_agregat: gejalaRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
