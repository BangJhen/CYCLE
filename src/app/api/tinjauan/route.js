import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_DECISIONS = new Set(["Approved", "Revision_Needed", "Rejected"]);

export async function GET() {
  try {
    await requireRole(["TenagaMedis", "Admin"]);
    const [queueRes, historyRes] = await Promise.all([
      query(
        `SELECT id_konten, judul, kategori, tipe_media, url_berkas_s3, isi_konten, status_publikasi
         FROM Konten
         WHERE status_publikasi = 'Pending_Review'
         ORDER BY id_konten`
      ),
      query(
        `SELECT tm.id_tinjauan, tm.id_konten, k.judul, tm.nomor_str_aktif,
                tm.status_persetujuan, tm.catatan_revisi, tm.tanggal_tinjauan,
                m.spesialisasi
         FROM TinjauanMedis tm
         JOIN Konten k ON k.id_konten = tm.id_konten
         JOIN TenagaMedis m ON m.id_tenaga_medis = tm.id_tenaga_medis
         ORDER BY tm.tanggal_tinjauan DESC`
      ),
    ]);
    return NextResponse.json({ antrian: queueRes.rows, riwayat: historyRes.rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("TenagaMedis");
    const body = await request.json();
    needFields(body, ["id_konten", "nomor_str_aktif", "status_persetujuan"]);

    const idKonten = String(body.id_konten);
    const nomorStr = String(body.nomor_str_aktif).trim();
    const keputusan = String(body.status_persetujuan);
    const catatan = body.catatan_revisi ? String(body.catatan_revisi).trim() : null;

    if (!VALID_DECISIONS.has(keputusan)) {
      throw new HttpError("Keputusan tinjauan tidak valid.", 400);
    }
    if (nomorStr.length < 4 || nomorStr.length > 50) {
      throw new HttpError("Nomor STR tidak valid. Panjang harus 4 sampai 50 karakter.", 400);
    }
    if ((keputusan === "Revision_Needed" || keputusan === "Rejected") && !catatan) {
      throw new HttpError("Catatan revisi wajib diisi bila meminta revisi atau menolak.", 400);
    }

    const result = await withTransaction(
      { label: "Tinjauan Konten Medis (UC-19)", method: "POST", path: "/api/tinjauan" },
      async (tx) => {
        const kRes = await tx.query(
          `SELECT id_konten FROM Konten WHERE id_konten = $1 AND status_publikasi = 'Pending_Review'`,
          [idKonten]
        );
        if (kRes.rows.length === 0) {
          throw new HttpError("Konten tidak berada dalam antrian tinjauan.", 404);
        }

        const idTinjauan = crypto.randomUUID();
        await tx.query(
          `INSERT INTO TinjauanMedis (
             id_tinjauan, id_konten, id_tenaga_medis, nomor_str_aktif,
             status_persetujuan, catatan_revisi, tanggal_tinjauan
           ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            idTinjauan,
            idKonten,
            user.id_tenaga_medis,
            nomorStr,
            keputusan,
            catatan,
            new Date().toISOString(),
          ]
        );

        const nextKontenStatus = keputusan === "Rejected" ? "Archived" : keputusan;
        await tx.query(
          `UPDATE Konten SET status_publikasi = $1 WHERE id_konten = $2`,
          [nextKontenStatus, idKonten]
        );

        return { ok: true, id_tinjauan: idTinjauan, status_publikasi: nextKontenStatus };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
