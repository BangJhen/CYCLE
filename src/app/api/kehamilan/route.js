import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { computePregnancy } from "@/lib/algorithms";
import { isValidISODate, normDate } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const res = await query(
      `SELECT id_kehamilan, id_pengguna, hpht, hpl, usia_kehamilan_minggu, trimester_aktif, status_kehamilan
       FROM Kehamilan
       WHERE id_pengguna = $1 AND status_kehamilan = 'Berjalan'`,
      [user.id_pengguna]
    );
    const row = res.rows[0];
    if (!row) return NextResponse.json(null);

    const hpht = normDate(row.hpht);
    let calc = {
      hpl: normDate(row.hpl),
      usia_kehamilan_minggu: row.usia_kehamilan_minggu,
      usia_sisa_hari: 0,
      trimester_aktif: row.trimester_aktif,
      hari_menuju_hpl: 0,
    };
    try {
      calc = computePregnancy(hpht);
    } catch {
      // Gunakan nilai tersimpan bila HPHT berada di luar rentang hitung saat ini.
    }

    return NextResponse.json({
      ...row,
      hpht,
      ...calc,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["hpht"]);

    const hpht = String(body.hpht);
    if (!isValidISODate(hpht)) {
      throw new HttpError("Format tanggal HPHT tidak valid.", 400);
    }
    const calc = computePregnancy(hpht);

    const result = await withTransaction(
      { label: "Simpan Data Kehamilan (UC-07)", method: "POST", path: "/api/kehamilan" },
      async (tx) => {
        await tx.query(`DELETE FROM Kehamilan WHERE id_pengguna = $1`, [user.id_pengguna]);
        const idKehamilan = crypto.randomUUID();
        await tx.query(
          `INSERT INTO Kehamilan (
             id_kehamilan, id_pengguna, hpht, hpl, usia_kehamilan_minggu, trimester_aktif, status_kehamilan
           ) VALUES ($1, $2, $3, $4, $5, $6, 'Berjalan')`,
          [
            idKehamilan,
            user.id_pengguna,
            calc.hpht,
            calc.hpl,
            calc.usia_kehamilan_minggu,
            calc.trimester_aktif,
          ]
        );
        return { ok: true, id_kehamilan: idKehamilan, ...calc };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  try {
    const user = await requireRole("Pengguna");
    await withTransaction(
      { label: "Akhiri Pemantauan Kehamilan (UC-07)", method: "DELETE", path: "/api/kehamilan" },
      async (tx) => {
        await tx.query(`DELETE FROM Kehamilan WHERE id_pengguna = $1`, [user.id_pengguna]);
      }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
