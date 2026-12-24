import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { handleApiError, HttpError } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const [consentRes, devicesRes, readingsRes] = await Promise.all([
      query(
        `SELECT status FROM Persetujuan WHERE id_pengguna = $1 AND jenis_data = 'Wearable'`,
        [user.id_pengguna]
      ),
      // Q-029
      query(
        `SELECT pw.id_perangkat, pw.jenis_perangkat,
                COUNT(dw.id_data)::int AS jumlah_data,
                MAX(dw.waktu) AS sinkron_terakhir
         FROM PerangkatWearable pw
         LEFT JOIN DataWearable dw ON dw.id_perangkat = pw.id_perangkat
         WHERE pw.id_pengguna = $1
         GROUP BY pw.id_perangkat, pw.jenis_perangkat
         ORDER BY pw.jenis_perangkat`,
        [user.id_pengguna]
      ),
      query(
        `SELECT dw.id_data, pw.jenis_perangkat, dw.jenis_data, dw.nilai, dw.waktu
         FROM DataWearable dw
         JOIN PerangkatWearable pw ON pw.id_perangkat = dw.id_perangkat
         WHERE pw.id_pengguna = $1
         ORDER BY dw.waktu DESC
         LIMIT 20`,
        [user.id_pengguna]
      ),
    ]);

    return NextResponse.json({
      consentGranted: consentRes.rows[0]?.status === "Granted",
      perangkat: devicesRes.rows,
      data: readingsRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireRole("Pengguna");
    const body = await request.json();

    const consentRes = await query(
      `SELECT status FROM Persetujuan WHERE id_pengguna = $1 AND jenis_data = 'Wearable'`,
      [user.id_pengguna]
    );
    if (consentRes.rows[0]?.status !== "Granted") {
      throw new HttpError(
        "Izin pengolahan data Wearable belum diberikan. Aktifkan di menu Privasi terlebih dahulu.",
        403
      );
    }

    const result = await withTransaction(
      { label: "Sinkron Data Wearable (UC-15)", method: "POST", path: "/api/wearable" },
      async (tx) => {
        let deviceId = body.id_perangkat;
        if (!deviceId) {
          const existing = await tx.query(
            `SELECT id_perangkat FROM PerangkatWearable WHERE id_pengguna = $1 LIMIT 1`,
            [user.id_pengguna]
          );
          if (existing.rows.length > 0) {
            deviceId = existing.rows[0].id_perangkat;
          } else {
            deviceId = crypto.randomUUID();
            await tx.query(
              `INSERT INTO PerangkatWearable (id_perangkat, id_pengguna, jenis_perangkat)
               VALUES ($1, $2, $3)`,
              [deviceId, user.id_pengguna, String(body.jenis_perangkat || "Smartwatch").slice(0, 50)]
            );
          }
        }

        const now = new Date().toISOString();
        const suhu = Number((36.35 + Math.random() * 0.5).toFixed(2));
        const detak = Math.round(60 + Math.random() * 14);
        const langkah = Math.round(4500 + Math.random() * 5000);

        const samples = [
          ["Suhu Basal", suhu],
          ["Detak Jantung Istirahat", detak],
          ["Langkah Harian", langkah],
        ];
        for (const [jenis, nilai] of samples) {
          await tx.query(
            `INSERT INTO DataWearable (id_data, id_perangkat, jenis_data, nilai, waktu)
             VALUES ($1, $2, $3, $4, $5)`,
            [crypto.randomUUID(), deviceId, jenis, nilai, now]
          );
        }
        return { ok: true, id_perangkat: deviceId, samples };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
