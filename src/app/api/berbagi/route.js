import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { generateShareToken } from "@/lib/algorithms";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole(["Pengguna", "Partner"]);

    if (user.peran === "Partner") {
      const res = await query(
        `SELECT b.id_berbagi, b.token_tautan, b.izin_siklus_haid, b.izin_masa_subur,
                b.izin_kehamilan, b.status_koneksi, b.tanggal_berbagi,
                CASE WHEN p.mode_anonim THEN NULL ELSE p.nama END AS nama_pengguna
         FROM BerbagiKonten b
         JOIN Pengguna p ON p.id_pengguna = b.id_pengguna
         WHERE b.id_partner = $1 AND b.status_koneksi <> 'Revoked'
         ORDER BY b.tanggal_berbagi DESC`,
        [user.id_partner]
      );
      return NextResponse.json(res.rows);
    }

    const res = await query(
      `SELECT b.id_berbagi, b.id_partner, b.token_tautan, b.izin_siklus_haid,
              b.izin_masa_subur, b.izin_kehamilan, b.status_koneksi, b.tanggal_berbagi,
              a.email AS email_partner, pt.hubungan
       FROM BerbagiKonten b
       JOIN Partner pt ON pt.id_partner = b.id_partner
       JOIN Akun a ON a.id_akun = pt.id_akun
       WHERE b.id_pengguna = $1
       ORDER BY b.tanggal_berbagi DESC`,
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
    needFields(body, ["email_partner"]);

    const emailPartner = String(body.email_partner).trim().toLowerCase();
    const izinSiklus = Boolean(body.izin_siklus_haid);
    const izinSubur = Boolean(body.izin_masa_subur);
    const izinHamil = Boolean(body.izin_kehamilan);

    if (!izinSiklus && !izinSubur && !izinHamil) {
      throw new HttpError("Pilih minimal satu izin kategori data untuk dibagikan.", 400);
    }

    const result = await withTransaction(
      { label: "Buat Tautan Berbagi Partner (UC-16 / Algo-003)", method: "POST", path: "/api/berbagi" },
      async (tx) => {
        const partnerRes = await tx.query(
          `SELECT pt.id_partner
           FROM Partner pt
           JOIN Akun a ON a.id_akun = pt.id_akun
           WHERE a.email = $1 AND a.peran = 'Partner'`,
          [emailPartner]
        );
        const partner = partnerRes.rows[0];
        if (!partner) {
          throw new HttpError("Akun Partner dengan email tersebut tidak ditemukan.", 404);
        }

        const existing = await tx.query(
          `SELECT id_berbagi, status_koneksi FROM BerbagiKonten
           WHERE id_pengguna = $1 AND id_partner = $2 AND status_koneksi <> 'Revoked'`,
          [user.id_pengguna, partner.id_partner]
        );
        if (existing.rows.length > 0) {
          throw new HttpError(
            "Masih ada koneksi aktif atau menunggu dengan partner tersebut. Cabut terlebih dahulu jika ingin membuat tautan baru.",
            409
          );
        }

        let token = generateShareToken();
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const check = await tx.query(
            `SELECT id_berbagi FROM BerbagiKonten WHERE token_tautan = $1`,
            [token]
          );
          if (check.rows.length === 0) break;
          token = generateShareToken();
        }

        const idBerbagi = crypto.randomUUID();
        await tx.query(
          `INSERT INTO BerbagiKonten (
             id_berbagi, id_pengguna, id_partner, token_tautan,
             izin_siklus_haid, izin_masa_subur, izin_kehamilan,
             status_koneksi, tanggal_berbagi
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending', $8)`,
          [
            idBerbagi,
            user.id_pengguna,
            partner.id_partner,
            token,
            izinSiklus,
            izinSubur,
            izinHamil,
            new Date().toISOString(),
          ]
        );
        return { ok: true, id_berbagi: idBerbagi, token };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
