import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { buildCalendarMap } from "@/lib/algorithms";
import { normDate } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function POST(request) {
  try {
    const user = await requireRole("Partner");
    const body = await request.json();
    needFields(body, ["token"]);
    const token = String(body.token).trim();

    const data = await withTransaction(
      { label: "Akses Data Terbagi (UC-17 / Algo-004)", method: "POST", path: "/api/berbagi/terima" },
      async (tx) => {
        const res = await tx.query(
          `SELECT * FROM BerbagiKonten WHERE token_tautan = $1`,
          [token]
        );
        const koneksi = res.rows[0];
        if (
          !koneksi ||
          koneksi.status_koneksi === "Revoked" ||
          koneksi.id_partner !== user.id_partner
        ) {
          throw new HttpError("Token tidak valid, sudah dicabut, atau bukan milik akun Anda.", 403);
        }

        if (koneksi.status_koneksi === "Pending") {
          await tx.query(
            `UPDATE BerbagiKonten SET status_koneksi = 'Active' WHERE id_berbagi = $1`,
            [koneksi.id_berbagi]
          );
        }

        const pRes = await tx.query(
          `SELECT nama, mode_anonim, tujuan FROM Pengguna WHERE id_pengguna = $1`,
          [koneksi.id_pengguna]
        );
        const pengguna = pRes.rows[0];

        const [cyclesRes, predRes, hamilRes] = await Promise.all([
          koneksi.izin_siklus_haid || koneksi.izin_masa_subur
            ? tx.query(
                `SELECT tanggal_mulai, durasi_haid, intensitas_aliran
                 FROM SiklusMenstruasi WHERE id_pengguna = $1 ORDER BY tanggal_mulai DESC LIMIT 6`,
                [koneksi.id_pengguna]
              )
            : Promise.resolve({ rows: [] }),
          koneksi.izin_masa_subur
            ? tx.query(
                `SELECT tanggal_haid_berikutnya, awal_masa_subur, akhir_masa_subur,
                        tanggal_ovulasi, status_anomali, skor_keyakinan
                 FROM Prediksi WHERE id_pengguna = $1 ORDER BY tanggal_haid_berikutnya DESC LIMIT 1`,
                [koneksi.id_pengguna]
              )
            : Promise.resolve({ rows: [] }),
          koneksi.izin_kehamilan
            ? tx.query(
                `SELECT hpht, hpl, usia_kehamilan_minggu, trimester_aktif, status_kehamilan
                 FROM Kehamilan WHERE id_pengguna = $1 AND status_kehamilan = 'Berjalan'`,
                [koneksi.id_pengguna]
              )
            : Promise.resolve({ rows: [] }),
        ]);

        const cycles = cyclesRes.rows.map((r) => ({
          ...r,
          tanggal_mulai: normDate(r.tanggal_mulai),
        }));
        const predRaw = predRes.rows[0] || null;
        const prediksi = predRaw
          ? {
              ...predRaw,
              tanggal_haid_berikutnya: normDate(predRaw.tanggal_haid_berikutnya),
              awal_masa_subur: normDate(predRaw.awal_masa_subur),
              akhir_masa_subur: normDate(predRaw.akhir_masa_subur),
              tanggal_ovulasi: normDate(predRaw.tanggal_ovulasi),
              skor_keyakinan: Number(predRaw.skor_keyakinan),
            }
          : null;
        const hamilRaw = hamilRes.rows[0] || null;
        const hamil = hamilRaw
          ? { ...hamilRaw, hpht: normDate(hamilRaw.hpht), hpl: normDate(hamilRaw.hpl) }
          : null;

        return {
          token,
          status_koneksi: "Active",
          nama: pengguna?.mode_anonim ? null : pengguna?.nama,
          mode_anonim: Boolean(pengguna?.mode_anonim),
          izin: {
            siklus: Boolean(koneksi.izin_siklus_haid),
            subur: Boolean(koneksi.izin_masa_subur),
            hamil: Boolean(koneksi.izin_kehamilan),
          },
          siklus: koneksi.izin_siklus_haid ? cycles[0] || null : null,
          subur: koneksi.izin_masa_subur ? prediksi : null,
          hamil: koneksi.izin_kehamilan ? hamil : null,
          kalender: buildCalendarMap(cycles, prediksi, {
            includeHaid: Boolean(koneksi.izin_siklus_haid),
            includeSubur: Boolean(koneksi.izin_masa_subur),
          }),
        };
      }
    );

    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
