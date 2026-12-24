"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import BrandMark from "@/components/ui/BrandMark";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import CycleRing from "@/components/cycle/CycleRing";
import WeekStrip from "@/components/cycle/WeekStrip";
import DayLogSheet from "@/components/cycle/DayLogSheet";
import { SYMPTOM_CATEGORIES } from "@/lib/constants";
import { MONTH_NAMES } from "@/lib/dates";

function getPregnancyChance(home) {
  const p = home?.prediksi;
  if (!p) return "-";
  const t = home.hari_ini;
  if (t === p.tanggal_ovulasi) return "Tertinggi";
  if (t >= p.awal_masa_subur && t <= p.akhir_masa_subur) return "Tinggi";
  return "Rendah";
}

export default function BerandaPage() {
  const [user, setUser] = useState(null);
  const [home, setHome] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [sheetDate, setSheetDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [meRes, homeRes, sikRes, gejRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/home"),
        fetch("/api/siklus"),
        fetch("/api/gejala"),
      ]);
      if (!homeRes.ok) throw new Error("Gagal memuat data beranda.");
      const [meData, homeData, sikData, gejData] = await Promise.all([
        meRes.json(),
        homeRes.json(),
        sikRes.json(),
        gejRes.json(),
      ]);
      setUser(meData.user);
      setHome(homeData);
      setCycles(sikData);
      setSymptoms(gejData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function toggleQuickSymptom(kategori) {
    const today = home?.hari_ini;
    if (!today) return;
    const existing = symptoms.find(
      (g) => g.tanggal_pencatatan === today && g.kategori_keluhan === kategori
    );
    if (existing) {
      await fetch(`/api/gejala/${existing.id_gejala}`, { method: "DELETE" });
    } else {
      await fetch("/api/gejala", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal_pencatatan: today,
          kategori_keluhan: kategori,
          tingkat_keparahan: 3,
        }),
      });
    }
    await loadAll();
  }

  if (loading) {
    return (
      <div className="space-y-4 py-8 text-center text-sm font-medium text-muted">
        Memuat ringkasan siklus...
      </div>
    );
  }

  const today = home?.hari_ini;
  const dt = today ? new Date(`${today}T12:00:00`) : new Date();
  const todaySymptoms = new Set(
    symptoms.filter((g) => g.tanggal_pencatatan === today).map((g) => g.kategori_keluhan)
  );
  const article = home?.rekomendasi_konten?.[dt.getDate() % Math.max(1, home?.rekomendasi_konten?.length || 1)];

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2.5">
          <BrandMark size={36} />
          <div>
            <p className="text-[12px] font-semibold text-muted">
              Halo, {user?.nama || "Sahabat Anindya"}
            </p>
            <h1 className="font-display text-[26px] italic leading-none text-ink">
              {dt.getDate()} {MONTH_NAMES[dt.getMonth()]}
            </h1>
          </div>
        </div>
        <span className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-bold text-ink">
          {home?.n_siklus ?? 0} siklus tercatat
        </span>
      </div>

      <FeedbackBanner message={error} tone="error" />

      {home?.anomali && (
        <FeedbackBanner
          tone="warning"
          message={`Pola siklus terdeteksi ${home.anomali}. Aplikasi ini bukan pengganti diagnosis dokter — pertimbangkan berkonsultasi dengan tenaga medis.`}
        />
      )}

      {today && (
        <WeekStrip
          today={today}
          kalender={home?.kalender}
          onSelectDate={(d) => setSheetDate(d)}
        />
      )}

      <CycleRing home={home} />

      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-1.5 text-[13px] font-medium text-muted">
          Peluang hamil hari ini:{" "}
          <strong className="font-bold text-ink">{getPregnancyChance(home)}</strong>
        </span>
      </div>

      <button
        type="button"
        onClick={() => setSheetDate(today)}
        className="btn-primary w-full py-3.5"
      >
        <Plus className="h-4 w-4" strokeWidth={2.3} />
        Catat haid atau gejala
      </button>

      <section className="soft-card p-4">
        <h2 className="font-display mb-2.5 text-[17px] font-semibold text-ink">
          Bagaimana kondisi tubuhmu hari ini?
        </h2>
        <div className="flex flex-wrap gap-2">
          {SYMPTOM_CATEGORIES.map((kat) => {
            const on = todaySymptoms.has(kat);
            return (
              <button
                key={kat}
                type="button"
                onClick={() => toggleQuickSymptom(kat)}
                className={`chip ${on ? "chip-active" : ""}`}
              >
                {kat}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[12px] text-muted">
          Ketuk untuk catat cepat (keparahan 3/5). Atur detail tingkat & mood lewat tombol di atas.
        </p>
      </section>

      {article && (
        <Link
          href="/edukasi"
          className="block rounded-[20px] bg-gradient-to-br from-[#ffe3ec] via-[#f7e9f8] to-[#ede6ff] p-4 transition hover:brightness-[0.99]"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8a4a62]">
            Wawasan Hari Ini · {article.kategori}
          </p>
          <div className="mt-1 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-[17.5px] font-semibold leading-snug text-ink">
                {article.judul}
              </h3>
              <p className="mt-1 line-clamp-2 text-[13px] text-[#5c4f63]">
                {article.isi_konten || "Baca panduan medis terkurasi selengkapnya."}
              </p>
            </div>
            <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-rose-primary" />
          </div>
        </Link>
      )}

      {sheetDate && (
        <DayLogSheet
          date={sheetDate}
          cycles={cycles}
          symptoms={symptoms}
          onClose={() => setSheetDate(null)}
          onSaved={loadAll}
        />
      )}
    </div>
  );
}
