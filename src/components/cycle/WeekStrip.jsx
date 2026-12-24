import { addDays, DAY_NAMES_SHORT } from "@/lib/dates";

export function getDayPhase(kalender, dateStr) {
  if (!kalender) return "";
  if (kalender.ovulasi?.includes(dateStr)) return "ov";
  if (kalender.haid?.includes(dateStr)) return "haid";
  if (kalender.haid_prediksi?.includes(dateStr)) return "prd";
  if (kalender.subur?.includes(dateStr)) return "sub";
  return "";
}

const PHASE_CLASSES = {
  haid: "bg-period text-white",
  prd: "border-2 border-dashed border-rose-primary bg-white text-rose-primary",
  sub: "bg-fertile-bg text-fertile-ink",
  ov: "bg-ovulation text-white",
  "": "bg-white text-ink",
};

export default function WeekStrip({ today, kalender, onSelectDate }) {
  const dt = new Date(`${today}T12:00:00`);
  const weekStart = addDays(today, -dt.getDay());

  return (
    <div className="my-2 grid grid-cols-7 gap-1">
      {Array.from({ length: 7 }, (_, idx) => {
        const d = addDays(weekStart, idx);
        const phase = getDayPhase(kalender, d);
        const isToday = d === today;
        return (
          <button
            key={d}
            type="button"
            onClick={() => onSelectDate?.(d)}
            className="group flex flex-col items-center gap-1 py-1 text-center"
            aria-label={`Catat tanggal ${d}`}
          >
            <span className="text-[11px] font-semibold text-muted">
              {DAY_NAMES_SHORT[idx]}
            </span>
            <span
              className={`grid h-9 w-9 place-items-center rounded-full text-[13.5px] font-semibold transition group-hover:scale-105 ${
                PHASE_CLASSES[phase]
              } ${isToday ? "ring-2 ring-ink ring-offset-2 ring-offset-rose-blush font-bold" : ""}`}
            >
              {Number(d.slice(8))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
