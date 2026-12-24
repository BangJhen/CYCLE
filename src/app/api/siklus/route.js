import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { checkCycleOverlap, recomputePrediction } from "@/lib/algorithms";
import { FLOW_INTENSITIES } from "@/lib/constants";
import { isValidISODate, normDate, todayISO } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_FLOW = new Set(FLOW_INTENSITIES.map((f) => f.value));

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const res = await query(
      `SELECT id_siklus, id_pengguna, tanggal_mulai, durasi_haid, intensitas_aliran, tgl_diperbarui
       FROM SiklusMenstruasi
       WHERE id_pengguna = $1
       ORDER BY tanggal_mulai DESC`,
      [user.id_pengguna]
    );
    return NextResponse.json(
      res.rows.map((r) => ({ ...r, tanggal_mulai: normDate(r.tanggal_mulai) }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["tanggal_mulai", "durasi_haid", "intensitas_aliran"]);

    const tanggalMulai = String(body.tanggal_mulai);
    const durasiHaid = Number(body.durasi_haid);
    const intensitas = String(body.intensitas_aliran);

    const result = await withTransaction(
      { label: "Catat Siklus Menstruasi (UC-02)", method: "POST", path: "/api/siklus" },
      async (tx) => {
        if (!isValidISODate(tanggalMulai)) {
          throw new HttpError("Format tanggal mulai tidak valid.", 400);
        }
        if (tanggalMulai > todayISO()) {
          throw new HttpError("Tanggal mulai tidak boleh di masa depan.", 400);
        }
        if (!Number.isInteger(durasiHaid) || durasiHaid < 1 || durasiHaid > 14) {
          throw new HttpError("Durasi haid harus antara 1 sampai 14 hari.", 400);
        }
        if (!VALID_FLOW.has(intensitas)) {
          throw new HttpError("Intensitas aliran tidak valid.", 400);
        }

        await checkCycleOverlap(tx, user.id_pengguna, tanggalMulai, durasiHaid);

        const idSiklus = crypto.randomUUID();
        await tx.query(
          `INSERT INTO SiklusMenstruasi (
             id_siklus, id_pengguna, tanggal_mulai, durasi_haid, intensitas_aliran, tgl_diperbarui
           ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [idSiklus, user.id_pengguna, tanggalMulai, durasiHaid, intensitas, new Date().toISOString()]
        );

        const prediksi = await recomputePrediction(tx, user.id_pengguna);
        return { ok: true, id_siklus: idSiklus, prediksi };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
