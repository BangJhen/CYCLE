"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import PortalHeader from "@/components/layout/PortalHeader";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import { FLOW_LABEL_MAP, SHARE_STATUS_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/dates";

export default function PartnerPage() {
  const [user, setUser] = useState(null);
  const [connections, setConnections] = useState([]);
  const [token, setToken] = useState("demo-token-01");
  const [shared, setShared] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const [meRes, kRes] = await Promise.all([fetch("/api/auth/me"), fetch("/api/berbagi")]);
    if (meRes.ok) {
      const md = await meRes.json();
      setUser(md.user);
    }
    if (kRes.ok) setConnections(await kRes.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function acceptToken(e) {
    e?.preventDefault?.();
    setMsg(null);
    const res = await fetch("/api/berbagi/terima", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    if (!res.ok) {
      setShared(null);
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setShared(data);
    setMsg({ tone: "success", text: "Menampilkan data sesuai izin yang diberikan Pengguna." });
    await load();
  }

  return (
    <div className="min-h-screen">
      <PortalHeader user={user} subtitle="Akses baca-saja sesuai persetujuan Pengguna (UC-17)" />
      <main className="mx-auto max-w-[1040px] space-y-5 px-4 py-6 sm:px-6">
        <FeedbackBanner message={msg?.text} tone={msg?.tone} />

        <div className="grid gap-5 md:grid-cols-[360px_1fr]">
          <section className="soft-card space-y-4 p-5">
            <div className="flex items-center gap-2 text-ink">
              <KeyRound className="h-4 w-4 text-rose-primary" />
              <h1 className="font-display text-[22px] italic">Terima Tautan</h1>
            </div>
            <form onSubmit={acceptToken} className="space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-bold text-muted">
                  Token Tautan (64 karakter / demo)
                </label>
                <input
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="soft-input font-mono text-xs"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Lihat data terbagi
              </button>
            </form>

            <div className="border-t border-line pt-4">
              <p className="mb-2 text-[12px] font-bold text-muted">Koneksi tersedia untuk akun Anda</p>
              <div className="space-y-2">
                {connections.map((c) => (
                  <button
                    key={c.id_berbagi}
                    type="button"
                    onClick={() => setToken(c.token_tautan)}
                    className="w-full rounded-2xl border border-line bg-canvas p-3 text-left transition hover:border-rose-action"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-ink">
                        {c.nama_pengguna || "(Mode anonim)"}
                      </span>
                      <StatusBadge
                        status={c.status_koneksi}
                        label={SHARE_STATUS_LABELS[c.status_koneksi]}
                      />
                    </div>
                    <p className="mt-1 truncate font-mono text-[11px] text-muted">
                      {c.token_tautan}
                    </p>
                  </button>
                ))}
                {connections.length === 0 && (
                  <p className="text-[12.5px] text-muted">Belum ada koneksi aktif.</p>
                )}
              </div>
            </div>
          </section>

          <section className="soft-card p-5">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-rose-primary" />
              <h2 className="font-display text-[22px] italic text-ink">
                Data Bersama
                {shared ? (
                  <span className="ml-2 rounded-full bg-rose-soft px-2.5 py-0.5 align-middle font-sans text-[12px] font-bold not-italic text-rose-primary">
                    {shared.nama || "Anonim"}
                  </span>
                ) : null}
              </h2>
            </div>

            {!shared ? (
              <p className="rounded-2xl bg-canvas p-6 text-center text-sm text-muted">
                Masukkan token dari Pengguna untuk melihat ringkasan yang diizinkan.
              </p>
            ) : (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl bg-canvas p-4">
                  <p className="text-[11.5px] font-bold uppercase tracking-wide text-muted">
                    Siklus Haid Terakhir
                  </p>
                  {shared.izin.siklus && shared.siklus ? (
                    <div className="mt-1.5 space-y-1 text-[13.5px]">
                      <p className="font-display text-[20px] italic text-rose-primary">
                        {formatShortDate(shared.siklus.tanggal_mulai)}
                      </p>
                      <p className="text-muted">
                        Durasi {shared.siklus.durasi_haid} hari ·{" "}
                        {FLOW_LABEL_MAP[shared.siklus.intensitas_aliran] || shared.siklus.intensitas_aliran}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-[13px] text-muted">Tidak diizinkan atau belum ada data.</p>
                  )}
                </div>

                <div className="rounded-2xl bg-canvas p-4">
                  <p className="text-[11.5px] font-bold uppercase tracking-wide text-muted">
                    Prediksi Masa Subur
                  </p>
                  {shared.izin.subur && shared.subur ? (
                    <div className="mt-1.5 space-y-1 text-[13.5px]">
                      <p className="font-display text-[19px] italic text-fertile-ink">
                        {formatShortDate(shared.subur.awal_masa_subur)} s.d.{" "}
                        {formatShortDate(shared.subur.akhir_masa_subur)}
                      </p>
                      <p className="text-muted">
                        Ovulasi {formatShortDate(shared.subur.tanggal_ovulasi)} · Haid berikutnya{" "}
                        {formatShortDate(shared.subur.tanggal_haid_berikutnya)}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-[13px] text-muted">Tidak diizinkan atau belum ada prediksi.</p>
                  )}
                </div>

                <div className="rounded-2xl bg-canvas p-4 sm:col-span-2">
                  <p className="text-[11.5px] font-bold uppercase tracking-wide text-muted">
                    Status Kehamilan
                  </p>
                  {shared.izin.hamil && shared.hamil ? (
                    <p className="mt-1.5 text-[14px] font-semibold text-ink">
                      Trimester {shared.hamil.trimester_aktif} ·{" "}
                      {shared.hamil.usia_kehamilan_minggu} minggu · HPL{" "}
                      {formatShortDate(shared.hamil.hpl)}
                    </p>
                  ) : (
                    <p className="mt-1 text-[13px] text-muted">
                      {shared.izin.hamil
                        ? "Tidak ada kehamilan aktif saat ini."
                        : "Izin kehamilan tidak dibagikan."}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
