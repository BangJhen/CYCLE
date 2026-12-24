import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { checkCycleOverlap, recomputePrediction } from "@/lib/algorithms";
import { FLOW_INTENSITIES } from "@/lib/constants";
import { isValidISODate, todayISO } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_FLOW = new Set(FLOW_INTENSITIES.map((f) => f.value));

export async function PUT(request, { params }) {
  try {
    const user = await requireRole("Pengguna");
    const { id } = await params;
    const body = await request.json();
    needFields(body, ["tanggal_mulai", "durasi_haid", "intensitas_aliran"]);

    const tanggalMulai = String(body.tanggal_mulai);
    const durasiHaid = Number(body.durasi_haid);
    const intensitas = String(body.intensitas_aliran);

    const result = await withTransaction(
      { label: "Perbarui Siklus Menstruasi (UC-02)", method: "PUT", path: `/api/siklus/${id}` },
      async (tx) => {
        const existing = await tx.query(
          `SELECT id_siklus FROM SiklusMenstruasi WHERE id_siklus = $1 AND id_pengguna = $2`,
          [id, user.id_pengguna]
        );
        if (existing.rows.length === 0) {
          throw new HttpError("Catatan siklus tidak ditemukan.", 404);
        }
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

        await checkCycleOverlap(tx, user.id_pengguna, tanggalMulai, durasiHaid, id);

        await tx.query(
          `UPDATE SiklusMenstruasi
           SET tanggal_mulai = $1, durasi_haid = $2, intensitas_aliran = $3, tgl_diperbarui = $4
           WHERE id_siklus = $5 AND id_pengguna = $6`,
          [tanggalMulai, durasiHaid, intensitas, new Date().toISOString(), id, user.id_pengguna]
        );

        const prediksi = await recomputePrediction(tx, user.id_pengguna);
        return { ok: true, prediksi };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const user = await requireRole("Pengguna");
    const { id } = await params;

    const result = await withTransaction(
      { label: "Hapus Siklus Menstruasi (UC-02)", method: "DELETE", path: `/api/siklus/${id}` },
      async (tx) => {
        const del = await tx.query(
          `DELETE FROM SiklusMenstruasi WHERE id_siklus = $1 AND id_pengguna = $2 RETURNING id_siklus`,
          [id, user.id_pengguna]
        );
        if (del.rows.length === 0) {
          throw new HttpError("Catatan siklus tidak ditemukan.", 404);
        }
        const prediksi = await recomputePrediction(tx, user.id_pengguna);
        return { ok: true, prediksi };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
