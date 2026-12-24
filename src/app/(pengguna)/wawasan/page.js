"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import TrendBarChart from "@/components/cycle/TrendBarChart";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import { FLOW_INTENSITIES } from "@/lib/constants";
import { formatDateTime, todayISO } from "@/lib/dates";

export default function WawasanPage() {
  const [grafik, setGrafik] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [home, setHome] = useState(null);
  const [moods, setMoods] = useState([]);
  const [edits, setEdits] = useState({});
  const [newRow, setNewRow] = useState({
    tanggal_mulai: todayISO(),
    durasi_haid: 5,
    intensitas_aliran: "Medium",
  });
  const [msg, setMsg] = useState(null);

  const loadAll = useCallback(async () => {
    const [gRes, sRes, hRes, mRes] = await Promise.all([
      fetch("/api/grafik"),
      fetch("/api/siklus"),
      fetch("/api/home"),
      fetch("/api/mood"),
    ]);
    const [gData, sData, hData, mData] = await Promise.all([
      gRes.json(),
      sRes.json(),
      hRes.json(),
      mRes.json(),
    ]);
    setGrafik(gData);
    setCycles(Array.isArray(sData) ? sData : []);
    setHome(hData);
    setMoods(Array.isArray(mData) ? mData : []);
    const map = {};
    (Array.isArray(sData) ? sData : []).forEach((s) => {
      map[s.id_siklus] = {
        tanggal_mulai: s.tanggal_mulai,
        durasi_haid: s.durasi_haid,
        intensitas_aliran: s.intensitas_aliran,
      };
    });
    setEdits(map);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function saveRow(id) {
    setMsg(null);
    const res = await fetch(`/api/siklus/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...edits[id],
        durasi_haid: Number(edits[id].durasi_haid),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: "Baris tersimpan. Prediksi dan grafik diperbarui." });
    await loadAll();
  }

  async function deleteRow(id) {
    setMsg(null);
    const res = await fetch(`/api/siklus/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMsg({ tone: "success", text: "Siklus dihapus, prediksi dihitung ulang." });
      await loadAll();
    }
  }

  async function addRow() {
    setMsg(null);
    const res = await fetch("/api/siklus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newRow,
        durasi_haid: Number(newRow.durasi_haid),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: "Siklus baru ditambahkan dan prediksi diperbarui." });
    await loadAll();
  }

  const avgCycle = grafik?.panjang?.length
    ? grafik.panjang.reduce((a, b) => a + b.nilai, 0) / grafik.panjang.length
    : null;
  const avgDur = grafik?.durasi?.length
    ? grafik.durasi.reduce((a, b) => a + b.nilai, 0) / grafik.durasi.length
    : null;
  const p = home?.prediksi;

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h1 className="font-display text-[28px] italic text-ink">Wawasan</h1>
        <p className="text-[13px] text-muted">
          Ringkasan analitik siklus, gejala, mood, serta riwayat yang dapat diedit.
        </p>
      </div>

      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <div className="grid grid-cols-2 gap-2.5">
        <div className="soft-card p-3.5">
          <p className="font-display text-[24px] italic text-rose-primary">
            {avgCycle ? avgCycle.toFixed(1) : "-"}
          </p>
          <p className="text-[11.5px] font-semibold text-muted">rata-rata siklus (hari)</p>
        </div>
        <div className="soft-card p-3.5">
          <p className="font-display text-[24px] italic text-lavender">
            {avgDur ? avgDur.toFixed(1) : "-"}
          </p>
          <p className="text-[11.5px] font-semibold text-muted">rata-rata durasi haid</p>
        </div>
        <div className="soft-card p-3.5">
          <p className="font-display text-[24px] italic text-ink">
            {p ? p.skor_keyakinan : "-"}
          </p>
          <p className="text-[11.5px] font-semibold text-muted">skor keyakinan prediksi</p>
        </div>
        <div className="soft-card p-3.5">
          <div className="mb-1">
            <StatusBadge status={p?.status_anomali || "Normal"} />
          </div>
          <p className="text-[11.5px] font-semibold text-muted">status pola siklus</p>
        </div>
      </div>

      <section className="soft-card p-4">
        <h2 className="font-display mb-2 text-[17px] font-semibold text-ink">
          Panjang Siklus (hari)
        </h2>
        <TrendBarChart data={grafik?.panjang || []} color="#e84c7a" reference={avgCycle} />
      </section>

      <section className="soft-card p-4">
        <h2 className="font-display mb-2 text-[17px] font-semibold text-ink">
          Durasi Haid (hari)
        </h2>
        <TrendBarChart data={grafik?.durasi || []} color="#7c5cd6" />
      </section>

      <section className="soft-card p-4">
        <h2 className="font-display mb-2 text-[17px] font-semibold text-ink">
          Gejala Paling Sering
        </h2>
        <TrendBarChart
          data={(grafik?.gejala || []).map((g) => ({
            label: g.kategori_keluhan.split(" ")[0],
            nilai: g.jumlah_catatan,
          }))}
          color="#e8890c"
          unit="kali"
        />
      </section>

      {/* Tabel Riwayat Haid Editable (DPSI A-04) */}
      <section className="soft-card p-4">
        <h2 className="font-display mb-2 text-[17px] font-semibold text-ink">
          Riwayat Haid <span className="font-sans text-[12px] font-semibold text-muted">(bisa diedit)</span>
        </h2>
        <div className="space-y-2.5">
          {cycles.map((s) => {
            const row = edits[s.id_siklus] || s;
            return (
              <div
                key={s.id_siklus}
                className="space-y-2 rounded-2xl border border-line bg-canvas/70 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="date"
                    max={todayISO()}
                    value={row.tanggal_mulai}
                    onChange={(e) =>
                      setEdits((prev) => ({
                        ...prev,
                        [s.id_siklus]: { ...row, tanggal_mulai: e.target.value },
                      }))
                    }
                    className="min-w-0 flex-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12.5px] font-semibold"
                  />
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => saveRow(s.id_siklus)}
                      className="grid h-8 w-8 place-items-center rounded-full bg-rose-action text-white hover:brightness-105"
                      aria-label="Simpan baris"
                    >
                      <Save className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRow(s.id_siklus)}
                      className="grid h-8 w-8 place-items-center rounded-full bg-err-bg text-err-ink hover:brightness-95"
                      aria-label="Hapus baris"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12px] font-semibold text-muted">
                    <span>Durasi</span>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={row.durasi_haid}
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [s.id_siklus]: { ...row, durasi_haid: e.target.value },
                        }))
                      }
                      className="w-12 text-right font-bold text-ink focus:outline-none"
                    />
                  </label>
                  <select
                    value={row.intensitas_aliran}
                    onChange={(e) =>
                      setEdits((prev) => ({
                        ...prev,
                        [s.id_siklus]: { ...row, intensitas_aliran: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12px] font-semibold text-ink"
                  >
                    {FLOW_INTENSITIES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}

          {/* Baris tambah baru */}
          <div className="space-y-2 rounded-2xl border border-dashed border-rose-action/50 bg-rose-blush/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="date"
                max={todayISO()}
                value={newRow.tanggal_mulai}
                onChange={(e) => setNewRow((r) => ({ ...r, tanggal_mulai: e.target.value }))}
                className="min-w-0 flex-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12.5px] font-semibold"
              />
              <button
                type="button"
                onClick={addRow}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-ink px-3.5 text-[12px] font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12px] font-semibold text-muted">
                <span>Durasi</span>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={newRow.durasi_haid}
                  onChange={(e) => setNewRow((r) => ({ ...r, durasi_haid: e.target.value }))}
                  className="w-12 text-right font-bold text-ink focus:outline-none"
                />
              </label>
              <select
                value={newRow.intensitas_aliran}
                onChange={(e) => setNewRow((r) => ({ ...r, intensitas_aliran: e.target.value }))}
                className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-[12px] font-semibold text-ink"
              >
                {FLOW_INTENSITIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Jurnal Mood (UC-04) */}
      <section className="soft-card p-4">
        <h2 className="font-display mb-2.5 text-[17px] font-semibold text-ink">
          Jurnal Mood Terkini
        </h2>
        <div className="space-y-2">
          {moods.slice(0, 6).map((m) => (
            <div key={m.id_jurnal} className="rounded-2xl bg-canvas px-3.5 py-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-rose-primary">{m.mood}</span>
                <span className="text-[11px] font-semibold text-muted">
                  {formatDateTime(m.tanggal)}
                </span>
              </div>
              {m.catatan && <p className="mt-1 text-[#4a3f52]">{m.catatan}</p>}
            </div>
          ))}
          {moods.length === 0 && (
            <p className="text-[13px] text-muted">Belum ada catatan jurnal mood.</p>
          )}
        </div>
      </section>
    </div>
  );
}
