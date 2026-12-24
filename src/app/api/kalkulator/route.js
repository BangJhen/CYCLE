import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { computePregnancy } from "@/lib/algorithms";
import { addDays, isValidISODate, todayISO } from "@/lib/dates";
import { handleApiError, HttpError, needFields } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole("Pengguna");
    const res = await query(
      `SELECT id_kalkulator, jenis, masukan, hasil
       FROM KalkulatorKesehatan
       WHERE id_pengguna = $1
       ORDER BY jenis, id_kalkulator`,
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
    needFields(body, ["jenis", "hpht"]);

    const jenis = String(body.jenis);
    const hpht = String(body.hpht);
    if (!isValidISODate(hpht)) {
      throw new HttpError("Format tanggal HPHT tidak valid.", 400);
    }

    let masukan = "";
    let hasil = "";
    if (jenis === "Masa Subur") {
      const siklus = Number(body.panjang_siklus || 28);
      if (!Number.isInteger(siklus) || siklus < 21 || siklus > 45) {
        throw new HttpError("Panjang siklus harus antara 21 sampai 45 hari.", 400);
      }
      const nextPeriod = addDays(hpht, siklus);
      const ovulasi = addDays(nextPeriod, -14);
      const awal = addDays(ovulasi, -5);
      const akhir = addDays(ovulasi, 1);
      masukan = `HPHT=${hpht}; panjang siklus=${siklus} hari`;
      hasil = `Ovulasi ${ovulasi}; masa subur ${awal} sampai ${akhir}`;
    } else if (jenis === "Usia Kehamilan") {
      const today = todayISO();
      const calc = computePregnancy(hpht, today);
      masukan = `HPHT=${hpht}; tanggal=${today}`;
      hasil = `${calc.usia_kehamilan_minggu} minggu ${calc.usia_sisa_hari} hari; trimester ${calc.trimester_aktif}; HPL ${calc.hpl}`;
    } else {
      throw new HttpError("Jenis kalkulator tidak valid.", 400);
    }

    const result = await withTransaction(
      { label: `Kalkulator ${jenis} (UC-11)`, method: "POST", path: "/api/kalkulator" },
      async (tx) => {
        const id = crypto.randomUUID();
        await tx.query(
          `INSERT INTO KalkulatorKesehatan (id_kalkulator, id_pengguna, jenis, masukan, hasil)
           VALUES ($1, $2, $3, $4, $5)`,
          [id, user.id_pengguna, jenis, masukan, hasil]
        );
        return { ok: true, id_kalkulator: id, jenis, masukan, hasil };
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
