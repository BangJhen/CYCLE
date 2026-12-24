"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import { USER_GOALS } from "@/lib/constants";

export default function ProfilPage() {
  const [form, setForm] = useState({
    nama: "",
    usia: 25,
    tujuan: "Lacak Siklus",
    mode_anonim: false,
  });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setForm({
            nama: d.user.nama || "",
            usia: d.user.usia || 25,
            tujuan: d.user.tujuan || "Lacak Siklus",
            mode_anonim: Boolean(d.user.mode_anonim),
          });
        }
      });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/profil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, usia: Number(form.usia) }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg({ tone: "error", text: data.error });
      return;
    }
    setMsg({ tone: "success", text: "Profil dan preferensi anonim berhasil disimpan." });
  }

  return (
    <div className="space-y-4">
      <Link href="/saya" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-rose-primary">
        <ChevronLeft className="h-4 w-4" /> Kembali
      </Link>
      <h1 className="font-display text-[26px] italic text-ink">Profil & Mode Anonim</h1>
      <FeedbackBanner message={msg?.text} tone={msg?.tone} />

      <form onSubmit={handleSubmit} className="soft-card space-y-3.5 p-4">
        <div>
          <label className="mb-1 block text-[12px] font-bold text-muted">Nama</label>
          <input
            required
            value={form.nama}
            onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
            className="soft-input"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-bold text-muted">Usia (15 sampai 49 tahun)</label>
          <input
            required
            type="number"
            min={15}
            max={49}
            value={form.usia}
            onChange={(e) => setForm((f) => ({ ...f, usia: e.target.value }))}
            className="soft-input"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-bold text-muted">Tujuan utama</label>
          <select
            value={form.tujuan}
            onChange={(e) => setForm((f) => ({ ...f, tujuan: e.target.value }))}
            className="soft-input"
          >
            {USER_GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-canvas p-3">
          <input
            type="checkbox"
            checked={form.mode_anonim}
            onChange={(e) => setForm((f) => ({ ...f, mode_anonim: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-rose-primary"
          />
          <span className="text-[13px] leading-snug text-ink">
            <strong>Aktifkan mode anonim</strong>
            <br />
            <span className="text-muted">Namamu tidak akan ditampilkan kepada Partner pada data terbagi.</span>
          </span>
        </label>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Menyimpan..." : "Simpan profil"}
        </button>
      </form>
    </div>
  );
}
