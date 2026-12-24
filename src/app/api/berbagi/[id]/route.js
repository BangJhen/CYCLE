import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { handleApiError, HttpError } from "@/lib/http";

export async function PATCH(request, { params }) {
  try {
    const user = await requireRole("Pengguna");
    const { id } = await params;
    const body = await request.json();

    const result = await withTransaction(
      { label: "Perbarui Izin Berbagi (UC-16)", method: "PATCH", path: `/api/berbagi/${id}` },
      async (tx) => {
        const res = await tx.query(
          `UPDATE BerbagiKonten
           SET izin_siklus_haid = $1, izin_masa_subur = $2, izin_kehamilan = $3
           WHERE id_berbagi = $4 AND id_pengguna = $5 AND status_koneksi <> 'Revoked'
           RETURNING id_berbagi`,
          [
            Boolean(body.izin_siklus_haid),
            Boolean(body.izin_masa_subur),
            Boolean(body.izin_kehamilan),
            id,
            user.id_pengguna,
          ]
        );
        if (res.rows.length === 0) {
          throw new HttpError("Koneksi berbagi tidak ditemukan atau sudah dicabut.", 404);
        }
        return { ok: true };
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
      { label: "Cabut Akses Partner (UC-16)", method: "DELETE", path: `/api/berbagi/${id}` },
      async (tx) => {
        const res = await tx.query(
          `UPDATE BerbagiKonten
           SET status_koneksi = 'Revoked'
           WHERE id_berbagi = $1 AND id_pengguna = $2
           RETURNING id_berbagi`,
          [id, user.id_pengguna]
        );
        if (res.rows.length === 0) {
          throw new HttpError("Koneksi berbagi tidak ditemukan.", 404);
        }
        return { ok: true };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
