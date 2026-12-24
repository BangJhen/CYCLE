"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, FilePlus2 } from "lucide-react";
import PortalHeader from "@/components/layout/PortalHeader";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import TrendBarChart from "@/components/cycle/TrendBarChart";
import {
  CONTENT_CATEGORIES,
  CONTENT_MEDIA_TYPES,
  CONTENT_STATUS_LABELS,
} from "@/lib/constants";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [konten, setKonten] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({
    judul: "",
    kategori: "Siklus Menstruasi",
    tipe_media: "Artikel",
    isi_konten: "",
  });
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const [meRes, kRes, sRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/konten"),
      fetch("/api/statistik"),
    ]);
    if (meRes.ok) setUser((await meRes.json()).user);
    if (kRes.ok) setKonten(await kRes.json());
    if (sRes.ok) setStats(await sRes.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveDraft(e) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/konten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setForm({ judul: "", kategori: "Siklus Menstruasi", tipe_media: "Artikel", isi_konten: "" });
    setMsg({ tone: "success", text: "Draf konten tersimpan. Ajukan ke Tenaga Medis untuk ditinjau." });
    await load();
  }

  async function doAction(id, action) {
    setMsg(null);
    const res = await fetch(`/api/konten/${id}/${action}`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: `Status konten diperbarui menjadi ${CONTENT_STATUS_LABELS[data.status_publikasi] || data.status_publikasi}.` });
    await load();
  }

  return (
    <div className="min-h-screen">
      <PortalHeader user={user} subtitle="Kelola Konten Multimedia (UC-18) & Statistik Anonim (UC-20)" />
      <main className="mx-auto max-w-[1040px] space-y-5 px-4 py-6 sm:px-6">
        <FeedbackBanner message={msg?.text} tone={msg?.tone} />

        {/* Statistik Anonim UC-20 */}
        <section className="soft-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-rose-primary" />
            <h1 className="font-display text-[22px] italic text-ink">Statistik Anonim (A-21)</h1>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-[12px] font-bold text-muted">
                Pengguna per Tujuan (Q-022 · tanpa identitas)
              </p>
              <TrendBarChart
                data={(stats?.pengguna_per_tujuan || []).map((r) => ({
                  label: r.tujuan.split(" ")[0],
                  nilai: r.jumlah_pengguna,
                }))}
                color="#e84c7a"
                unit="pengguna"
              />
            </div>
            <div>
              <p className="mb-2 text-[12px] font-bold text-muted">
                Konten per Status Publikasi (Q-023)
              </p>
              <TrendBarChart
                data={(stats?.konten_per_status || []).map((r) => ({
                  label: r.status_publikasi.slice(0, 8),
                  nilai: r.jumlah_konten,
                }))}
                color="#7c5cd6"
                unit="konten"
              />
            </div>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-[360px_1fr]">
          <form onSubmit={saveDraft} className="soft-card space-y-3 p-5">
            <div className="flex items-center gap-2">
              <FilePlus2 className="h-4 w-4 text-rose-primary" />
              <h2 className="font-display text-[20px] italic text-ink">Konten Baru</h2>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-muted">Judul</label>
              <input
                required
                maxLength={255}
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                className="soft-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[12px] font-bold text-muted">Kategori</label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
                  className="soft-input text-sm"
                >
                  {CONTENT_CATEGORIES.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-bold text-muted">Media</label>
                <select
                  value={form.tipe_media}
                  onChange={(e) => setForm((f) => ({ ...f, tipe_media: e.target.value }))}
                  className="soft-input text-sm"
                >
                  {CONTENT_MEDIA_TYPES.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-muted">Ringkasan / Isi</label>
              <textarea
                required
                rows={4}
                value={form.isi_konten}
                onChange={(e) => setForm((f) => ({ ...f, isi_konten: e.target.value }))}
                className="soft-input resize-none"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Simpan draf
            </button>
          </form>

          <section className="soft-card overflow-hidden p-5">
            <h2 className="font-display mb-3 text-[20px] italic text-ink">Daftar Konten (A-09)</h2>
            <div className="space-y-2.5">
              {konten.map((k) => (
                <div
                  key={k.id_konten}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas/70 p-3.5"
                >
                  <div className="min-w-[200px] flex-1">
                    <p className="text-[14px] font-bold text-ink">{k.judul}</p>
                    <p className="text-[12px] text-muted">
                      {k.tipe_media} · {k.kategori}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      status={k.status_publikasi}
                      label={CONTENT_STATUS_LABELS[k.status_publikasi]}
                    />
                    {(k.status_publikasi === "Draft" || k.status_publikasi === "Revision_Needed") && (
                      <button
                        type="button"
                        onClick={() => doAction(k.id_konten, "ajukan")}
                        className="btn-secondary py-1 px-3 text-xs"
                      >
                        Ajukan
                      </button>
                    )}
                    {k.status_publikasi === "Approved" && (
                      <button
                        type="button"
                        onClick={() => doAction(k.id_konten, "terbitkan")}
                        className="btn-primary py-1 px-3 text-xs"
                      >
                        Terbitkan
                      </button>
                    )}
                    {k.status_publikasi === "Published" && (
                      <button
                        type="button"
                        onClick={() => doAction(k.id_konten, "tarik")}
                        className="btn-danger py-1 px-3 text-xs"
                      >
                        Tarik
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
