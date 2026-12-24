import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { handleApiError, HttpError, needFields } from "@/lib/http";
import { USER_GOALS } from "@/lib/constants";

export async function POST(request) {
  try {
    const body = await request.json();
    needFields(body, ["email", "kata_sandi", "nama"]);
    const email = String(body.email).trim().toLowerCase();
    const password = String(body.kata_sandi);
    const peran = body.peran === "Partner" ? "Partner" : "Pengguna";

    if (!email.includes("@") || email.length > 254) {
      throw new HttpError("Format email tidak valid.", 400);
    }
    if (password.length < 6) {
      throw new HttpError("Kata sandi minimal 6 karakter.", 400);
    }

    if (peran === "Pengguna") {
      needFields(body, ["usia"]);
      const usia = Number(body.usia);
      if (!Number.isInteger(usia) || usia < 15 || usia > 49) {
        throw new HttpError("Usia pengguna harus antara 15 sampai 49 tahun.", 400);
      }
    }

    const result = await withTransaction(
      { label: "Registrasi Akun Baru (UC-01)", method: "POST", path: "/api/auth/register" },
      async (tx) => {
        const exists = await tx.query(`SELECT id_akun FROM Akun WHERE email = $1`, [email]);
        if (exists.rows.length > 0) {
          throw new HttpError("Email sudah terdaftar.", 409);
        }

        const idAkun = crypto.randomUUID();
        const now = new Date().toISOString();
        const hash = hashPassword(password);

        await tx.query(
          `INSERT INTO Akun (id_akun, email, kata_sandi_hash, tanggal_daftar, peran)
           VALUES ($1, $2, $3, $4, $5)`,
          [idAkun, email, hash, now, peran]
        );

        if (peran === "Pengguna") {
          const tujuan = USER_GOALS.includes(body.tujuan) ? body.tujuan : "Lacak Siklus";
          await tx.query(
            `INSERT INTO Pengguna (id_pengguna, id_akun, nama, usia, tujuan, mode_anonim, tgl_dibuat)
             VALUES ($1, $2, $3, $4, $5, FALSE, $6)`,
            [
              crypto.randomUUID(),
              idAkun,
              String(body.nama).trim().slice(0, 100),
              Number(body.usia),
              tujuan,
              now,
            ]
          );
        } else {
          await tx.query(
            `INSERT INTO Partner (id_partner, id_akun, hubungan)
             VALUES ($1, $2, $3)`,
            [crypto.randomUUID(), idAkun, String(body.hubungan || "Pasangan").slice(0, 50)]
          );
        }

        return { ok: true, email, peran };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
