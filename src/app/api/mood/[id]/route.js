import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { handleApiError, HttpError } from "@/lib/http";

export async function DELETE(_request, { params }) {
  try {
    const user = await requireRole("Pengguna");
    const { id } = await params;

    const result = await withTransaction(
      { label: "Hapus Jurnal Mood (UC-04)", method: "DELETE", path: `/api/mood/${id}` },
      async (tx) => {
        const del = await tx.query(
          `DELETE FROM JurnalMood WHERE id_jurnal = $1 AND id_pengguna = $2 RETURNING id_jurnal`,
          [id, user.id_pengguna]
        );
        if (del.rows.length === 0) {
          throw new HttpError("Catatan mood tidak ditemukan.", 404);
        }
        return { ok: true };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
