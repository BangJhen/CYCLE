"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import { todayISO } from "@/lib/dates";

export default function KalkulatorPage() {
  const [jenis, setJenis] = useState("Masa Subur");
  const [hpht, setHpht] = useState(todayISO());
  const [panjang, setPanjang] = useState(28);
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/kalkulator");
    if (res.ok) setHistory(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function calculate(e) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/kalkulator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jenis, hpht, panjang_siklus: Number(panjang) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: data.hasil });
    await load();
  }

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Kalkulator Kesehatan</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <form onSubmit={calculate} className="soft-card space-y-3 p-4">
        <div className="flex gap-2">
          {["Masa Subur", "Usia Kehamilan"].map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setJenis(j)}
              className={`chip flex-1 justify-center ${jenis === j ? "chip-active" : ""}`}
            >
              {j}
            </button>
          ))}
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-bold text-muted">HPHT</label>
          <input
            required
            type="date"
            max={todayISO()}
            value={hpht}
            onChange={(e) => setHpht(e.target.value)}
            className="soft-input"
          />
        </div>
        {jenis === "Masa Subur" && (
          <div>
            <label className="mb-1 block text-[12px] font-bold text-muted">
              Panjang siklus (hari)
            </label>
            <input
              type="number"
              min={21}
              max={45}
              value={panjang}
              onChange={(e) => setPanjang(e.target.value)}
              className="soft-input"
            />
          </div>
        )}
        <button type="submit" className="btn-primary w-full">
          Hitung & simpan riwayat
        </button>
      </form>

      <section className="soft-card space-y-2.5 p-4">
        <h2 className="font-display text-[17px] font-semibold text-ink">Riwayat Perhitungan</h2>
        {history.length === 0 ? (
          <p className="text-[13px] text-muted">Belum ada perhitungan tersimpan.</p>
        ) : (
          history.map((h) => (
            <div key={h.id_kalkulator} className="rounded-2xl bg-canvas p-3 text-[13px]">
              <p className="font-bold text-rose-primary">{h.jenis}</p>
              <p className="text-[12px] text-muted">{h.masukan}</p>
              <p className="mt-1 font-semibold text-ink">{h.hasil}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
