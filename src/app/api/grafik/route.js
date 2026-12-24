import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query } from "@/lib/db";
import { normDate } from "@/lib/dates";
import { handleApiError } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");

    const [siklusRes, gejalaRes, moodRes] = await Promise.all([
      // Q-020: panjang siklus & durasi haid memakai LAG()
      query(
        `SELECT tanggal_mulai, durasi_haid,
                (tanggal_mulai - LAG(tanggal_mulai) OVER (ORDER BY tanggal_mulai)) AS panjang_siklus
         FROM SiklusMenstruasi
         WHERE id_pengguna = $1
         ORDER BY tanggal_mulai`,
        [user.id_pengguna]
      ),
      // Ringkasan gejala per kategori
      query(
        `SELECT kategori_keluhan,
                COUNT(*)::int AS jumlah_catatan,
                ROUND(AVG(tingkat_keparahan), 1)::float AS rata_rata_keparahan
         FROM Gejala
         WHERE id_pengguna = $1
         GROUP BY kategori_keluhan
         ORDER BY jumlah_catatan DESC, kategori_keluhan`,
        [user.id_pengguna]
      ),
      // Q-025 ringkas: distribusi mood
      query(
        `SELECT mood, COUNT(*)::int AS jumlah_catatan
         FROM JurnalMood
         WHERE id_pengguna = $1
         GROUP BY mood
         ORDER BY jumlah_catatan DESC, mood`,
        [user.id_pengguna]
      ),
    ]);

    const durasi = siklusRes.rows.map((r) => ({
      label: normDate(r.tanggal_mulai).slice(5),
      nilai: Number(r.durasi_haid),
    }));

    const panjang = siklusRes.rows
      .filter((r) => r.panjang_siklus !== null)
      .map((r) => ({
        label: normDate(r.tanggal_mulai).slice(5),
        nilai: Number(r.panjang_siklus),
      }));

    return NextResponse.json({
      panjang,
      durasi,
      gejala: gejalaRes.rows,
      mood: moodRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
