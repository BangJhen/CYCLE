"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, RefreshCw, Watch } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import { formatDateTime } from "@/lib/dates";

export default function WearablePage() {
  const [state, setState] = useState({ consentGranted: false, perangkat: [], data: [] });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/wearable");
    if (res.ok) setState(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function syncNow() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/wearable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jenis_perangkat: "Smartwatch" }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: "Sinkronisasi simulasi sensor wearable berhasil dicatat." });
    await load();
  }

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Perangkat Wearable</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      {!state.consentGranted && (
        <FeedbackBanner
          tone="warning"
          message="Izin data Wearable belum aktif. Aktifkan terlebih dahulu di menu Privasi untuk menyinkronkan data sensor."
        />
      )}

      <section className="soft-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Watch className="h-4 w-4 text-rose-primary" />
            <h2 className="font-display text-[17px] font-semibold text-ink">Perangkat Terhubung</h2>
          </div>
          <button
            type="button"
            disabled={busy || !state.consentGranted}
            onClick={syncNow}
            className="btn-primary py-1.5 px-3.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Sinkron demo
          </button>
        </div>
        {state.perangkat.length === 0 ? (
          <p className="text-[13px] text-muted">Belum ada perangkat wearable terhubung.</p>
        ) : (
          state.perangkat.map((p) => (
            <div key={p.id_perangkat} className="rounded-2xl bg-canvas p-3 text-[13px]">
              <p className="font-bold text-ink">{p.jenis_perangkat}</p>
              <p className="text-[12px] text-muted">
                {p.jumlah_data} rekaman · sinkron terakhir {formatDateTime(p.sinkron_terakhir)}
              </p>
            </div>
          ))
        )}
      </section>

      <section className="soft-card space-y-2 p-4">
        <h2 className="font-display text-[17px] font-semibold text-ink">Pengukuran Terbaru</h2>
        {state.data.length === 0 ? (
          <p className="text-[13px] text-muted">Belum ada pengukuran tersimpan.</p>
        ) : (
          state.data.map((d) => (
            <div key={d.id_data} className="flex items-center justify-between rounded-2xl bg-canvas px-3 py-2 text-[13px]">
              <div>
                <p className="font-bold text-ink">{d.jenis_data}</p>
                <p className="text-[11px] text-muted">{formatDateTime(d.waktu)}</p>
              </div>
              <span className="font-display text-[18px] italic text-rose-primary">{d.nilai}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
