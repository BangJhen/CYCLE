import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { SYMPTOM_CATEGORIES } from "@/lib/constants";
import { isValidISODate, normDate, todayISO } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_CAT = new Set(SYMPTOM_CATEGORIES);

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const res = await query(
      `SELECT id_gejala, id_pengguna, tanggal_pencatatan, kategori_keluhan, tingkat_keparahan, tgl_rekam
       FROM Gejala
       WHERE id_pengguna = $1
       ORDER BY tanggal_pencatatan DESC, tgl_rekam DESC`,
      [user.id_pengguna]
    );
    return NextResponse.json(
      res.rows.map((g) => ({
        ...g,
        tanggal_pencatatan: normDate(g.tanggal_pencatatan),
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["tanggal_pencatatan", "kategori_keluhan", "tingkat_keparahan"]);

    const tanggal = String(body.tanggal_pencatatan);
    const kategori = String(body.kategori_keluhan);
    const level = Number(body.tingkat_keparahan);

    const result = await withTransaction(
      { label: "Catat Gejala Harian (UC-03)", method: "POST", path: "/api/gejala" },
      async (tx) => {
        if (!isValidISODate(tanggal) || tanggal > todayISO()) {
          throw new HttpError("Tanggal gejala tidak valid atau di masa depan.", 400);
        }
        if (!VALID_CAT.has(kategori)) {
          throw new HttpError("Kategori keluhan tidak valid.", 400);
        }
        if (!Number.isInteger(level) || level < 1 || level > 5) {
          throw new HttpError("Tingkat keparahan harus antara 1 sampai 5.", 400);
        }

        const idGejala = crypto.randomUUID();
        await tx.query(
          `INSERT INTO Gejala (
             id_gejala, id_pengguna, tanggal_pencatatan, kategori_keluhan, tingkat_keparahan, tgl_rekam
           ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [idGejala, user.id_pengguna, tanggal, kategori, level, new Date().toISOString()]
        );
        return { ok: true, id_gejala: idGejala };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
