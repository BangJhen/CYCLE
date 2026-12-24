"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DayLogSheet from "@/components/cycle/DayLogSheet";
import { getDayPhase } from "@/components/cycle/WeekStrip";
import { DAY_NAMES_SHORT, MONTH_NAMES, todayISO } from "@/lib/dates";

const CELL_STYLES = {
  haid: "bg-period text-white font-semibold",
  prd: "border-2 border-dashed border-rose-primary bg-white text-rose-primary font-semibold",
  sub: "bg-fertile-bg text-fertile-ink font-semibold",
  ov: "bg-ovulation text-white font-bold",
  "": "text-ink hover:bg-rose-soft/60",
};

export default function KalenderPage() {
  const [home, setHome] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [sheetDate, setSheetDate] = useState(null);
  const [offset, setOffset] = useState(0);

  const loadAll = useCallback(async () => {
    const [hRes, sRes, gRes] = await Promise.all([
      fetch("/api/home"),
      fetch("/api/siklus"),
      fetch("/api/gejala"),
    ]);
    if (hRes.ok) setHome(await hRes.json());
    if (sRes.ok) setCycles(await sRes.json());
    if (gRes.ok) setSymptoms(await gRes.json());
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const today = todayISO();
  const base = new Date(`${today}T12:00:00`);
  const months = [-2, -1, 0, 1].map((delta) => {
    const d = new Date(base.getFullYear(), base.getMonth() + offset + delta, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pt-1">
        <h1 className="font-display text-[28px] italic text-ink">Kalender</h1>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOffset((v) => v - 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:border-rose-action"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOffset(0)}
            className="rounded-full border border-line bg-white px-3 py-1 text-[11.5px] font-bold text-rose-primary hover:bg-rose-soft"
          >
            Bulan ini
          </button>
          <button
            type="button"
            onClick={() => setOffset((v) => v + 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:border-rose-action"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-[12px] font-semibold text-muted">
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-full bg-period" /> Haid
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-full border-2 border-dashed border-rose-primary" /> Prediksi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-full bg-fertile-bg" /> Masa subur
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="h-3 w-3 rounded-full bg-ovulation" /> Ovulasi
        </span>
      </div>

      <div className="space-y-4">
        {months.map(({ year, month }) => {
          const firstDay = new Date(year, month, 1).getDay();
          const daysCount = new Date(year, month + 1, 0).getDate();
          return (
            <section key={`${year}-${month}`} className="soft-card p-4">
              <h2 className="font-display mb-3 text-center text-[18px] font-semibold text-ink">
                {MONTH_NAMES[month]} {year}
              </h2>
              <div className="grid grid-cols-7 gap-y-1.5 text-center">
                {DAY_NAMES_SHORT.map((name) => (
                  <span key={name} className="pb-1 text-[11px] font-bold text-muted">
                    {name}
                  </span>
                ))}
                {Array.from({ length: firstDay }, (_, i) => (
                  <span key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysCount }, (_, i) => {
                  const day = i + 1;
                  const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const phase = getDayPhase(home?.kalender, key);
                  const isToday = key === today;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSheetDate(key)}
                      className="flex justify-center"
                    >
                      <span
                        className={`grid h-9 w-9 place-items-center rounded-full text-[13.5px] transition ${
                          CELL_STYLES[phase]
                        } ${isToday ? "ring-2 ring-ink ring-offset-1" : ""}`}
                      >
                        {day}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="text-center text-[12.5px] font-medium text-muted">
        Ketuk tanggal mana pun untuk mencatat haid, gejala, atau mood.
      </p>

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
