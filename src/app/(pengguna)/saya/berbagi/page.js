"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Copy, ShieldAlert } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import { SHARE_STATUS_LABELS } from "@/lib/constants";

export default function BerbagiPage() {
  const [list, setList] = useState([]);
  const [email, setEmail] = useState("partner01@example.test");
  const [izin, setIzin] = useState({
    izin_siklus_haid: true,
    izin_masa_subur: true,
    izin_kehamilan: false,
  });
  const [latestToken, setLatestToken] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/berbagi");
    if (res.ok) setList(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createLink(e) {
    e.preventDefault();
    setMsg(null);
    setLatestToken("");
    const res = await fetch("/api/berbagi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email_partner: email, ...izin }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setLatestToken(data.token);
    setMsg({
      tone: "success",
      text: "Tautan token 64 karakter dibuat (Algo-003). Berikan ke Partner Anda.",
    });
    await load();
  }

  async function revoke(id) {
    await fetch(`/api/berbagi/${id}`, { method: "DELETE" });
    setMsg({ tone: "info", text: "Akses partner berhasil dicabut." });
    await load();
  }

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Berbagi ke Partner</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <form onSubmit={createLink} className="soft-card space-y-3 p-4">
        <div>
          <label className="mb-1 block text-[12px] font-bold text-muted">Email Partner</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="partner02@example.test"
            className="soft-input"
          />
        </div>

        <div className="space-y-2">
          <p className="text-[12px] font-bold text-muted">Pilih kategori yang diizinkan</p>
          {[
            ["izin_siklus_haid", "Riwayat siklus haid"],
            ["izin_masa_subur", "Prediksi masa subur & ovulasi"],
            ["izin_kehamilan", "Status pemantauan kehamilan"],
          ].map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-ink">
              <input
                type="checkbox"
                checked={izin[key]}
                onChange={(e) => setIzin((prev) => ({ ...prev, [key]: e.target.checked }))}
                className="h-4 w-4 accent-rose-primary"
              />
              {label}
            </label>
          ))}
        </div>

        <button type="submit" className="btn-primary w-full">
          Buat token tautan
        </button>

        {latestToken && (
          <div className="rounded-2xl border border-line bg-canvas p-3">
            <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">
              Token tautan baru
            </p>
            <p className="break-all font-mono text-[11.5px] text-ink">{latestToken}</p>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(latestToken)}
              className="btn-secondary mt-2 py-1.5 px-3 text-xs"
            >
              <Copy className="h-3.5 w-3.5" /> Salin token
            </button>
          </div>
        )}
      </form>

      <section className="soft-card space-y-2.5 p-4">
        <h2 className="font-display text-[17px] font-semibold text-ink">Riwayat Koneksi</h2>
        {list.length === 0 ? (
          <p className="text-[13px] text-muted">Belum ada koneksi berbagi.</p>
        ) : (
          list.map((b) => (
            <div key={b.id_berbagi} className="space-y-2 rounded-2xl border border-line bg-canvas/70 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-bold text-ink">{b.email_partner}</p>
                  <p className="text-[12px] text-muted">
                    Izin:{" "}
                    {[
                      b.izin_siklus_haid && "Siklus",
                      b.izin_masa_subur && "Masa subur",
                      b.izin_kehamilan && "Kehamilan",
                    ]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </p>
                </div>
                <StatusBadge
                  status={b.status_koneksi}
                  label={SHARE_STATUS_LABELS[b.status_koneksi]}
                />
              </div>
              <p className="truncate font-mono text-[11px] text-muted">
                Token: {b.token_tautan}
              </p>
              {b.status_koneksi !== "Revoked" && (
                <button type="button" onClick={() => revoke(b.id_berbagi)} className="btn-danger py-1 px-3 text-xs">
                  <ShieldAlert className="h-3.5 w-3.5" /> Cabut akses
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
