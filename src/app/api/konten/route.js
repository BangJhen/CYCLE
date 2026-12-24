import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { CONTENT_MEDIA_TYPES } from "@/lib/constants";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_MEDIA = new Set(CONTENT_MEDIA_TYPES);

export async function GET(request) {
  try {
    const user = await requireRole(["Pengguna", "Admin", "TenagaMedis"]);
    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get("kategori");
    const status = searchParams.get("status");

    if (user.peran === "Pengguna") {
      const params = [];
      let where = `WHERE k.status_publikasi = 'Published'`;
      if (kategori) {
        params.push(kategori);
        where += ` AND k.kategori = $${params.length}`;
      }
      const res = await query(
        `SELECT k.id_konten, k.judul, k.kategori, k.tipe_media, k.url_berkas_s3,
                k.status_publikasi, k.tanggal_terbit, k.isi_konten,
                tm.nomor_str_aktif, tm.tanggal_tinjauan
         FROM Konten k
         LEFT JOIN LATERAL (
           SELECT nomor_str_aktif, tanggal_tinjauan
           FROM TinjauanMedis
           WHERE id_konten = k.id_konten AND status_persetujuan = 'Approved'
           ORDER BY tanggal_tinjauan DESC
           LIMIT 1
         ) tm ON TRUE
         ${where}
         ORDER BY k.tanggal_terbit DESC NULLS LAST`,
        params
      );
      return NextResponse.json(res.rows);
    }

    // Admin atau Tenaga Medis
    const params = [];
    let where = "";
    if (status) {
      params.push(status);
      where = `WHERE k.status_publikasi = $1`;
    } else if (user.peran === "TenagaMedis") {
      where = `WHERE k.status_publikasi = 'Pending_Review'`;
    }

    const res = await query(
      `SELECT k.id_konten, k.judul, k.kategori, k.tipe_media, k.url_berkas_s3,
              k.status_publikasi, k.tanggal_terbit, k.isi_konten
       FROM Konten k
       ${where}
       ORDER BY k.tanggal_terbit DESC NULLS LAST, k.judul ASC`,
      params
    );
    return NextResponse.json(res.rows);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await requireRole("Admin");
    const body = await request.json();
    needFields(body, ["judul", "kategori", "tipe_media", "isi_konten"]);

    const judul = String(body.judul).trim();
    const kategori = String(body.kategori).trim();
    const tipeMedia = String(body.tipe_media);
    const isiKonten = String(body.isi_konten).trim();
    const urlBerkas =
      body.url_berkas_s3 && String(body.url_berkas_s3).trim()
        ? String(body.url_berkas_s3).trim().slice(0, 500)
        : `https://contoh.invalid/konten/${Date.now()}`;

    if (judul.length > 255) throw new HttpError("Judul maksimal 255 karakter.", 400);
    if (!VALID_MEDIA.has(tipeMedia)) throw new HttpError("Tipe media tidak valid.", 400);

    const result = await withTransaction(
      { label: "Simpan Draf Konten (UC-18)", method: "POST", path: "/api/konten" },
      async (tx) => {
        const idKonten = crypto.randomUUID();
        await tx.query(
          `INSERT INTO Konten (
             id_konten, judul, kategori, tipe_media, url_berkas_s3,
             status_publikasi, tanggal_terbit, isi_konten
           ) VALUES ($1, $2, $3, $4, $5, 'Draft', NULL, $6)`,
          [idKonten, judul, kategori.slice(0, 100), tipeMedia, urlBerkas, isiKonten]
        );
        return { ok: true, id_konten: idKonten };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
