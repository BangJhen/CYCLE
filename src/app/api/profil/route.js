import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { USER_GOALS } from "@/lib/constants";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function PUT(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["nama", "usia", "tujuan"]);

    const nama = String(body.nama).trim();
    const usia = Number(body.usia);
    const tujuan = String(body.tujuan);
    const modeAnonim = Boolean(body.mode_anonim);

    if (!nama || nama.length > 100) {
      throw new HttpError("Nama harus diisi (maks. 100 karakter).", 400);
    }
    if (!Number.isInteger(usia) || usia < 15 || usia > 49) {
      throw new HttpError("Usia harus antara 15 sampai 49 tahun.", 400);
    }
    if (!USER_GOALS.includes(tujuan)) {
      throw new HttpError("Tujuan penggunaan tidak valid.", 400);
    }

    await withTransaction(
      { label: "Perbarui Profil & Mode Anonim (UC-01 / UC-13)", method: "PUT", path: "/api/profil" },
      async (tx) => {
        await tx.query(
          `UPDATE Pengguna SET nama = $1, usia = $2, tujuan = $3, mode_anonim = $4
           WHERE id_pengguna = $5`,
          [nama, usia, tujuan, modeAnonim, user.id_pengguna]
        );
      }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
