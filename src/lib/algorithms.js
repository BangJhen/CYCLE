import crypto from "node:crypto";
import { addDays, diffDays, normDate, todayISO } from "./dates";
import { HttpError } from "./http";

function mean(arr) {
  return arr.reduce((sum, v) => sum + v, 0) / arr.length;
}

function popStdDev(arr) {
  const m = mean(arr);
  return Math.sqrt(mean(arr.map((v) => (v - m) ** 2)));
}

/**
 * Validasi tumpang tindih siklus sesuai batasan SKSI 2.4 & DPSI UC-02.
 */
export async function checkCycleOverlap(db, idPengguna, tanggalMulai, durasiHaid, excludeId = null) {
  const res = await db.query(
    `SELECT id_siklus, tanggal_mulai, durasi_haid
     FROM SiklusMenstruasi
     WHERE id_pengguna = $1
     ORDER BY tanggal_mulai`,
    [idPengguna]
  );
  const newStart = normDate(tanggalMulai);
  const newEnd = addDays(newStart, durasiHaid);

  for (const row of res.rows) {
    if (excludeId && row.id_siklus === excludeId) continue;
    const start = normDate(row.tanggal_mulai);
    const end = addDays(start, Number(row.durasi_haid));
    if (newStart < end && newEnd > start) {
      throw new HttpError(
        `Siklus bertumpuk dengan catatan tanggal ${start} (${row.durasi_haid} hari).`,
        400
      );
    }
  }
}

/**
 * Algo-001: Prediksi Siklus, Ovulasi, Masa Subur, Status Anomali & Skor Keyakinan.
 */
export async function recomputePrediction(tx, idPengguna) {
  const res = await tx.query(
    `SELECT tanggal_mulai, durasi_haid, intensitas_aliran
     FROM SiklusMenstruasi
     WHERE id_pengguna = $1
     ORDER BY tanggal_mulai DESC
     LIMIT 6`,
    [idPengguna]
  );

  // Hapus prediksi lama pengguna agar Q-002 selalu mencerminkan riwayat terbaru.
  await tx.query(`DELETE FROM Prediksi WHERE id_pengguna = $1`, [idPengguna]);

  if (res.rows.length === 0) return null;

  const starts = res.rows.map((r) => normDate(r.tanggal_mulai)).sort();
  let panjang = 28;
  let skor = 0.3;
  let status = "Normal";
  const today = todayISO();

  if (starts.length >= 2) {
    const diffs = [];
    for (let i = 1; i < starts.length; i += 1) {
      diffs.push(diffDays(starts[i], starts[i - 1]));
    }
    panjang = Math.max(1, Math.round(mean(diffs)));
    const simpangan = popStdDev(diffs);
    skor = Math.round(Math.min(0.95, Math.max(0.1, 1 - simpangan / panjang)) * 100) / 100;
  }

  const lastStart = starts[starts.length - 1];
  const nextPeriod = addDays(lastStart, panjang);
  const ovulation = addDays(nextPeriod, -14);
  const fertileStart = addDays(ovulation, -5);
  const fertileEnd = addDays(ovulation, 1);

  if (starts.length >= 2) {
    if (panjang < 21) {
      status = "Polimenore";
    } else if (panjang > 35 || diffDays(today, nextPeriod) > 7) {
      status = "Oligomenore";
    }
  }

  const idPrediksi = crypto.randomUUID();
  await tx.query(
    `INSERT INTO Prediksi (
      id_prediksi, id_pengguna, tanggal_haid_berikutnya,
      awal_masa_subur, akhir_masa_subur, tanggal_ovulasi,
      status_anomali, skor_keyakinan
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      idPrediksi,
      idPengguna,
      nextPeriod,
      fertileStart,
      fertileEnd,
      ovulation,
      status,
      skor,
    ]
  );

  return {
    id_prediksi: idPrediksi,
    id_pengguna: idPengguna,
    tanggal_haid_berikutnya: nextPeriod,
    awal_masa_subur: fertileStart,
    akhir_masa_subur: fertileEnd,
    tanggal_ovulasi: ovulation,
    status_anomali: status,
    skor_keyakinan: skor,
  };
}

/**
 * Algo-002: Perhitungan Kehamilan (HPHT -> HPL, usia minggu, trimester).
 */
export function computePregnancy(hpht, hariIni = todayISO()) {
  const start = normDate(hpht);
  const selisih = diffDays(hariIni, start);
  if (selisih < 0 || selisih > 294) {
    throw new HttpError(
      "HPHT tidak valid: tidak boleh di masa depan atau lebih dari 42 minggu yang lalu.",
      400
    );
  }
  const hpl = addDays(start, 280);
  const usiaMinggu = Math.floor(selisih / 7);
  const sisaHari = selisih % 7;
  const trimester = usiaMinggu <= 13 ? 1 : usiaMinggu <= 27 ? 2 : 3;
  return {
    hpht: start,
    hpl,
    usia_kehamilan_minggu: usiaMinggu,
    usia_sisa_hari: sisaHari,
    trimester_aktif: trimester,
    hari_menuju_hpl: diffDays(hpl, hariIni),
  };
}

/**
 * Algo-003: Token tautan acak 32 byte kriptografis (64 karakter heksadesimal).
 */
export function generateShareToken() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Pembuat peta kalender fase siklus (haid, prediksi haid, masa subur, ovulasi).
 */
export function buildCalendarMap(cycles = [], prediction = null, { includeHaid = true, includeSubur = true } = {}) {
  const haid = [];
  const haid_prediksi = [];
  const subur = [];
  const ovulasi = [];

  if (includeHaid) {
    for (const s of cycles) {
      const start = normDate(s.tanggal_mulai);
      const dur = Number(s.durasi_haid) || 0;
      for (let i = 0; i < dur; i += 1) {
        haid.push(addDays(start, i));
      }
    }
    if (prediction && cycles.length > 0) {
      const avgDur = Math.max(
        1,
        Math.round(mean(cycles.map((s) => Number(s.durasi_haid) || 5)))
      );
      const nextStart = normDate(prediction.tanggal_haid_berikutnya);
      for (let i = 0; i < avgDur; i += 1) {
        haid_prediksi.push(addDays(nextStart, i));
      }
    }
  }

  if (includeSubur && prediction) {
    const start = normDate(prediction.awal_masa_subur);
    const end = normDate(prediction.akhir_masa_subur);
    const span = diffDays(end, start);
    for (let i = 0; i <= span; i += 1) {
      subur.push(addDays(start, i));
    }
    ovulasi.push(normDate(prediction.tanggal_ovulasi));
  }

  return { haid, haid_prediksi, subur, ovulasi };
}
