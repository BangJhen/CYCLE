"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import { formatShortDate, todayISO } from "@/lib/dates";

export default function KehamilanPage() {
  const [data, setData] = useState(null);
  const [hpht, setHpht] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/kehamilan");
    if (res.ok) {
      const json = await res.json();
      setData(json);
      if (json?.hpht) setHpht(json.hpht);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/kehamilan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hpht }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: json.error });
      return;
    }
    setMsg({ tone: "success", text: "Perkiraan kehamilan diperbarui (Algo-002)." });
    await load();
  }

  async function endPregnancy() {
    if (!window.confirm("Akhiri pemantauan kehamilan aktif ini?")) return;
    await fetch("/api/kehamilan", { method: "DELETE" });
    setData(null);
    setHpht("");
    setMsg({ tone: "info", text: "Pemantauan kehamilan diakhiri." });
  }

  const pct = data ? Math.min(100, (Number(data.usia_kehamilan_minggu) / 40) * 100) : 0;

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Pantau Kehamilan</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <form onSubmit={save} className="soft-card space-y-3 p-4">
        <label className="block text-[12px] font-bold text-muted">
          HPHT (Hari Pertama Haid Terakhir)
        </label>
        <input
          required
          type="date"
          max={todayISO()}
          value={hpht}
          onChange={(e) => setHpht(e.target.value)}
          className="soft-input"
        />
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1">
            Hitung & simpan
          </button>
          {data && (
            <button type="button" onClick={endPregnancy} className="btn-danger">
              Akhiri
            </button>
          )}
        </div>
      </form>

      {data && (
        <section className="soft-card space-y-3 p-4">
          <h2 className="font-display text-[19px] font-semibold text-ink">
            Trimester {data.trimester_aktif} · {data.usia_kehamilan_minggu} minggu
          </h2>
          <div className="h-3 overflow-hidden rounded-full bg-rose-soft">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f27ca0] to-rose-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[12px] font-semibold text-muted">
            {data.usia_kehamilan_minggu} dari 40 minggu
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-[13px]">
            <div className="rounded-2xl bg-canvas p-3">
              <p className="text-[11px] font-bold text-muted">HPL (Perkiraan Lahir)</p>
              <p className="font-bold text-ink">{formatShortDate(data.hpl)}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-3">
              <p className="text-[11px] font-bold text-muted">Menuju HPL</p>
              <p className="font-bold text-ink">{data.hari_menuju_hpl} hari lagi</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
