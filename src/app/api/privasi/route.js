import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole, verifyPassword } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { CONSENT_TYPES } from "@/lib/constants";
import { handleApiError, HttpError, needFields } from "@/lib/http";

const VALID_CONSENT = new Set(CONSENT_TYPES.map((c) => c.value));
const VALID_NOTIF = new Set(["Pengingat Haid", "Pengingat Masa Subur"]);

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const [consentRes, notifRes] = await Promise.all([
      query(
        `SELECT id_persetujuan, jenis_data, status, tanggal
         FROM Persetujuan WHERE id_pengguna = $1 ORDER BY jenis_data`,
        [user.id_pengguna]
      ),
      query(
        `SELECT id_notifikasi, jenis, waktu, aktif
         FROM Notifikasi WHERE id_pengguna = $1 ORDER BY jenis`,
        [user.id_pengguna]
      ),
    ]);
    return NextResponse.json({
      mode_anonim: Boolean(user.mode_anonim),
      persetujuan: consentRes.rows,
      notifikasi: notifRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();

    if (body.type === "persetujuan") {
      needFields(body, ["jenis_data", "status"]);
      if (!VALID_CONSENT.has(body.jenis_data)) throw new HttpError("Jenis data tidak valid.", 400);
      if (!["Granted", "Revoked"].includes(body.status)) {
        throw new HttpError("Status persetujuan tidak valid.", 400);
      }
      await withTransaction(
        { label: `Atur Persetujuan ${body.jenis_data} (UC-13)`, method: "PUT", path: "/api/privasi" },
        async (tx) => {
          await tx.query(
            `INSERT INTO Persetujuan (id_persetujuan, id_pengguna, jenis_data, status, tanggal)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id_pengguna, jenis_data)
             DO UPDATE SET status = EXCLUDED.status, tanggal = EXCLUDED.tanggal`,
            [
              crypto.randomUUID(),
              user.id_pengguna,
              body.jenis_data,
              body.status,
              new Date().toISOString(),
            ]
          );
        }
      );
      return NextResponse.json({ ok: true });
    }

    if (body.type === "notifikasi") {
      needFields(body, ["jenis", "waktu"]);
      if (!VALID_NOTIF.has(body.jenis)) throw new HttpError("Jenis pengingat tidak valid.", 400);
      await withTransaction(
        { label: `Atur ${body.jenis} (UC-12)`, method: "PUT", path: "/api/privasi" },
        async (tx) => {
          const existing = await tx.query(
            `SELECT id_notifikasi FROM Notifikasi WHERE id_pengguna = $1 AND jenis = $2`,
            [user.id_pengguna, body.jenis]
          );
          if (existing.rows.length > 0) {
            await tx.query(
              `UPDATE Notifikasi SET waktu = $1, aktif = $2 WHERE id_notifikasi = $3`,
              [new Date(body.waktu).toISOString(), Boolean(body.aktif), existing.rows[0].id_notifikasi]
            );
          } else {
            await tx.query(
              `INSERT INTO Notifikasi (id_notifikasi, id_pengguna, jenis, waktu, aktif)
               VALUES ($1, $2, $3, $4, $5)`,
              [
                crypto.randomUUID(),
                user.id_pengguna,
                body.jenis,
                new Date(body.waktu).toISOString(),
                Boolean(body.aktif),
              ]
            );
          }
        }
      );
      return NextResponse.json({ ok: true });
    }

    if (body.type === "mode_anonim") {
      await withTransaction(
        { label: "Ubah Mode Anonim (UC-13)", method: "PUT", path: "/api/privasi" },
        async (tx) => {
          await tx.query(
            `UPDATE Pengguna SET mode_anonim = $1 WHERE id_pengguna = $2`,
            [Boolean(body.mode_anonim), user.id_pengguna]
          );
        }
      );
      return NextResponse.json({ ok: true });
    }

    throw new HttpError("Tipe pengaturan privasi tidak dikenal.", 400);
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * UC-14 Hapus Data: menghapus permanen seluruh data kesehatan & berbagi milik pengguna
 * setelah verifikasi kata sandi. Akun, profil, dan riwayat Persetujuan tetap dipertahankan.
 */
export async function DELETE(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();
    needFields(body, ["kata_sandi"]);

    // Q-028
    const hashRes = await query(
      `SELECT a.kata_sandi_hash
       FROM Pengguna p JOIN Akun a ON a.id_akun = p.id_akun
       WHERE p.id_pengguna = $1`,
      [user.id_pengguna]
    );
    const storedHash = hashRes.rows[0]?.kata_sandi_hash;
    if (!verifyPassword(String(body.kata_sandi), storedHash)) {
      throw new HttpError("Kata sandi salah. Penghapusan data dibatalkan.", 401);
    }

    await withTransaction(
      { label: "Hapus Permanen Data Kesehatan (UC-14)", method: "DELETE", path: "/api/privasi" },
      async (tx) => {
        await tx.query(`DELETE FROM BerbagiKonten WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM PerangkatWearable WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM KalkulatorKesehatan WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM Notifikasi WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM JurnalMood WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM Kehamilan WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM Prediksi WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM Gejala WHERE id_pengguna = $1`, [user.id_pengguna]);
        await tx.query(`DELETE FROM SiklusMenstruasi WHERE id_pengguna = $1`, [user.id_pengguna]);
      }
    );

    return NextResponse.json({
      ok: true,
      message: "Seluruh data kesehatan dan berbagi berhasil dihapus permanen. Akun dan profil tetap aktif.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
