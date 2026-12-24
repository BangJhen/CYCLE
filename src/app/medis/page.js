"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Stethoscope } from "lucide-react";
import PortalHeader from "@/components/layout/PortalHeader";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import { REVIEW_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/dates";

export default function MedisPage() {
  const [user, setUser] = useState(null);
  const [antrian, setAntrian] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [nomorStr, setNomorStr] = useState("STR-DEMO-001");
  const [catatan, setCatatan] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const [meRes, tRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/tinjauan")]);
    if (meRes.ok) setUser((await meRes.json()).user);
    if (tRes.ok) {
      const data = await tRes.json();
      setAntrian(data.antrian || []);
      setRiwayat(data.riwayat || []);
      setSelectedId((prev) =>
        data.antrian?.some((a) => a.id_konten === prev) ? prev : data.antrian?.[0]?.id_konten || ""
      );
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submitReview(status_persetujuan) {
    setMsg(null);
    const res = await fetch("/api/tinjauan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_konten: selectedId,
        nomor_str_aktif: nomorStr,
        status_persetujuan,
        catatan_revisi: catatan,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setCatatan("");
    setMsg({
      tone: "success",
      text: `Tinjauan medis disimpan (${REVIEW_STATUS_LABELS[status_persetujuan]}).`,
    });
    await load();
  }

  const current = antrian.find((a) => a.id_konten === selectedId);

  return (
    <div className="min-h-screen">
      <PortalHeader
        user={user}
        subtitle={`Peninjau Klinis · ${user?.spesialisasi || "Tenaga Medis"} (UC-19)`}
      />
      <main className="mx-auto max-w-[1040px] space-y-5 px-4 py-6 sm:px-6">
        <FeedbackBanner message={msg?.text} tone={msg?.tone} />

        <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          <section className="soft-card space-y-3.5 p-5">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-rose-primary" />
              <h1 className="font-display text-[22px] italic text-ink">Antrian Tinjauan (A-10)</h1>
            </div>

            {antrian.length === 0 ? (
              <p className="rounded-2xl bg-canvas p-6 text-center text-sm text-muted">
                Tidak ada konten yang menunggu tinjauan saat ini.
              </p>
            ) : (
              <>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="soft-input"
                >
                  {antrian.map((item) => (
                    <option key={item.id_konten} value={item.id_konten}>
                      {item.judul} ({item.tipe_media})
                    </option>
                  ))}
                </select>

                {current && (
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <span className="rounded-full bg-rose-soft px-2.5 py-0.5 text-[11px] font-bold text-rose-primary">
                      {current.tipe_media} · {current.kategori}
                    </span>
                    <h2 className="font-display mt-2 text-[19px] font-semibold text-ink">
                      {current.judul}
                    </h2>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4e4356]">
                      {current.isi_konten || "Tidak ada pratinjau teks."}
                    </p>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[12px] font-bold text-muted">
                    Nomor STR Aktif
                  </label>
                  <input
                    value={nomorStr}
                    onChange={(e) => setNomorStr(e.target.value)}
                    className="soft-input font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-bold text-muted">
                    Catatan revisi (wajib bila meminta revisi)
                  </label>
                  <textarea
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Contoh: Tambahkan rujukan pedoman klinis..."
                    className="soft-input resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => submitReview("Approved")}
                    className="btn-primary flex-1"
                  >
                    <BadgeCheck className="h-4 w-4" /> Setujui konten
                  </button>
                  <button
                    type="button"
                    onClick={() => submitReview("Revision_Needed")}
                    className="btn-secondary flex-1"
                  >
                    Minta revisi
                  </button>
                </div>
              </>
            )}
          </section>

          <section className="soft-card space-y-3 p-5">
            <h2 className="font-display text-[20px] italic text-ink">Riwayat Tinjauan</h2>
            <div className="space-y-2.5">
              {riwayat.map((r) => (
                <div key={r.id_tinjauan} className="rounded-2xl border border-line bg-canvas/70 p-3.5 text-[13px]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-ink">{r.judul}</p>
                    <StatusBadge
                      status={r.status_persetujuan}
                      label={REVIEW_STATUS_LABELS[r.status_persetujuan]}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    STR {r.nomor_str_aktif} · {formatDateTime(r.tanggal_tinjauan)}
                  </p>
                  {r.catatan_revisi && (
                    <p className="mt-1.5 text-[12.5px] text-err-ink">{r.catatan_revisi}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
