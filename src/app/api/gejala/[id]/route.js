import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { handleApiError, HttpError } from "@/lib/http";

export async function DELETE(_request, { params }) {
  try {
    const user = await requireRole("Pengguna");
    const { id } = await params;

    const result = await withTransaction(
      { label: "Hapus Gejala (UC-03)", method: "DELETE", path: `/api/gejala/${id}` },
      async (tx) => {
        const del = await tx.query(
          `DELETE FROM Gejala WHERE id_gejala = $1 AND id_pengguna = $2 RETURNING id_gejala`,
          [id, user.id_pengguna]
        );
        if (del.rows.length === 0) {
          throw new HttpError("Catatan gejala tidak ditemukan.", 404);
        }
        return { ok: true };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
