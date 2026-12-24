import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const res = await query(
      `SELECT id_jurnal, mood, catatan, tanggal
       FROM JurnalMood
       WHERE id_pengguna = $1
       ORDER BY tanggal DESC`,
      [user.id_pengguna]
    );
    return NextResponse.json(res.rows);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["mood"]);

    const mood = String(body.mood).trim().slice(0, 50);
    const catatan = body.catatan ? String(body.catatan).trim() : null;
    const tanggal = body.tanggal ? new Date(body.tanggal).toISOString() : new Date().toISOString();

    if (!mood) throw new HttpError("Mood tidak boleh kosong.", 400);

    const result = await withTransaction(
      { label: "Catat Mood & Jurnal (UC-04)", method: "POST", path: "/api/mood" },
      async (tx) => {
        const idJurnal = crypto.randomUUID();
        await tx.query(
          `INSERT INTO JurnalMood (id_jurnal, id_pengguna, mood, catatan, tanggal)
           VALUES ($1, $2, $3, $4, $5)`,
          [idJurnal, user.id_pengguna, mood, catatan, tanggal]
        );
        return { ok: true, id_jurnal: idJurnal };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
