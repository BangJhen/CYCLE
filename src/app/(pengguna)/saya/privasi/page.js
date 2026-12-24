"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, ChevronLeft, ShieldCheck, Trash2 } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import StatusBadge from "@/components/ui/StatusBadge";
import { CONSENT_TYPES } from "@/lib/constants";

export default function PrivasiPage() {
  const [state, setState] = useState({ mode_anonim: false, persetujuan: [], notifikasi: [] });
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/privasi");
    if (res.ok) setState(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleConsent(jenisData, currentStatus) {
    const next = currentStatus === "Granted" ? "Revoked" : "Granted";
    const res = await fetch("/api/privasi", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "persetujuan", jenis_data: jenisData, status: next }),
    });
    if (res.ok) {
      setMsg({ tone: "success", text: `Persetujuan ${jenisData} diubah menjadi ${next}.` });
      await load();
    }
  }

  async function toggleNotif(jenis, currentAktif) {
    const res = await fetch("/api/privasi", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "notifikasi",
        jenis,
        waktu: new Date().toISOString(),
        aktif: !currentAktif,
      }),
    });
    if (res.ok) {
      setMsg({ tone: "success", text: `${jenis} ${!currentAktif ? "diaktifkan" : "dinonaktifkan"}.` });
      await load();
    }
  }

  async function deleteAllHealthData(e) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/privasi", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kata_sandi: password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setPassword("");
    setMsg({ tone: "success", text: data.message });
    await load();
  }

  const consentMap = Object.fromEntries(state.persetujuan.map((c) => [c.jenis_data, c.status]));
  const notifMap = Object.fromEntries(state.notifikasi.map((n) => [n.jenis, n.aktif]));

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Privasi & Notifikasi</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <section className="soft-card space-y-3 p-4">
        <div className="flex items-center gap-2 text-ink">
          <ShieldCheck className="h-4 w-4 text-rose-primary" />
          <h2 className="font-display text-[17px] font-semibold">Persetujuan Data (UU PDP)</h2>
        </div>
        {CONSENT_TYPES.map((item) => {
          const st = consentMap[item.value] || "Revoked";
          return (
            <div key={item.value} className="flex items-start justify-between gap-3 rounded-2xl bg-canvas p-3">
              <div>
                <p className="text-[13.5px] font-bold text-ink">{item.label}</p>
                <p className="text-[12px] text-muted">{item.desc}</p>
                <StatusBadge status={st} label={st === "Granted" ? "Diizinkan" : "Dicabut"} className="mt-1.5" />
              </div>
              <button
                type="button"
                onClick={() => toggleConsent(item.value, st)}
                className={st === "Granted" ? "btn-danger shrink-0 py-1 px-3 text-xs" : "btn-secondary shrink-0 py-1 px-3 text-xs"}
              >
                {st === "Granted" ? "Cabut" : "Izinkan"}
              </button>
            </div>
          );
        })}
      </section>

      <section className="soft-card space-y-2.5 p-4">
        <div className="flex items-center gap-2 text-ink">
          <Bell className="h-4 w-4 text-lavender" />
          <h2 className="font-display text-[17px] font-semibold">Pengingat</h2>
        </div>
        {["Pengingat Haid", "Pengingat Masa Subur"].map((jenis) => {
          const aktif = Boolean(notifMap[jenis]);
          return (
            <div key={jenis} className="flex items-center justify-between rounded-2xl bg-canvas p-3">
              <span className="text-[13.5px] font-bold text-ink">{jenis}</span>
              <button
                type="button"
                onClick={() => toggleNotif(jenis, aktif)}
                className={`chip ${aktif ? "chip-active" : ""}`}
              >
                {aktif ? "Aktif" : "Nonaktif"}
              </button>
            </div>
          );
        })}
      </section>

      <form onSubmit={deleteAllHealthData} className="soft-card space-y-3 border-[#f5c2c5] p-4">
        <div className="flex items-center gap-2 text-err-ink">
          <Trash2 className="h-4 w-4" />
          <h2 className="font-display text-[17px] font-semibold">Hapus Permanen Data Kesehatan</h2>
        </div>
        <p className="text-[12.5px] leading-relaxed text-muted">
          Menghapus siklus, gejala, prediksi, kehamilan, mood, notifikasi, wearable, dan koneksi
          berbagi. Akun, profil, dan log persetujuan tetap disimpan (UC-14).
        </p>
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan kata sandi untuk konfirmasi"
          className="soft-input"
        />
        <button type="submit" className="btn-danger w-full">
          Hapus semua data kesehatan
        </button>
      </form>
    </div>
  );
}
