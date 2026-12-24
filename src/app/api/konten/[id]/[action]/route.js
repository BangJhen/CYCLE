import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { handleApiError, HttpError } from "@/lib/http";

export async function POST(_request, { params }) {
  try {
    await requireRole("Admin");
    const { id, action } = await params;

    const result = await withTransaction(
      { label: `Ubah Status Konten: ${action} (UC-18)`, method: "POST", path: `/api/konten/${id}/${action}` },
      async (tx) => {
        const res = await tx.query(
          `SELECT id_konten, status_publikasi FROM Konten WHERE id_konten = $1`,
          [id]
        );
        const konten = res.rows[0];
        if (!konten) throw new HttpError("Konten tidak ditemukan.", 404);

        const st = konten.status_publikasi;
        let nextStatus = null;
        let setTerbit = false;

        if (action === "ajukan" && (st === "Draft" || st === "Revision_Needed")) {
          nextStatus = "Pending_Review";
        } else if (action === "terbitkan" && st === "Approved") {
          nextStatus = "Published";
          setTerbit = true;
        } else if (action === "tarik" && st === "Published") {
          nextStatus = "Archived";
        } else {
          throw new HttpError(
            `Aksi '${action}' tidak dapat dilakukan pada status '${st}'.`,
            400
          );
        }

        if (setTerbit) {
          await tx.query(
            `UPDATE Konten SET status_publikasi = $1, tanggal_terbit = $2 WHERE id_konten = $3`,
            [nextStatus, new Date().toISOString(), id]
          );
        } else {
          await tx.query(
            `UPDATE Konten SET status_publikasi = $1 WHERE id_konten = $2`,
            [nextStatus, id]
          );
        }

        return { ok: true, status_publikasi: nextStatus };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
