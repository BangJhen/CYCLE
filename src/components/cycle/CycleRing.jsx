import { diffDays } from "@/lib/dates";

export default function CycleRing({ home }) {
  const p = home?.prediksi;
  const s = home?.siklus_terakhir;

  if (!s || !p) {
    return (
      <div className="relative mx-auto my-2 h-[276px] w-[276px]">
        <svg viewBox="0 0 290 290" className="h-full w-full">
          <circle
            cx="145"
            cy="145"
            r="116"
            fill="none"
            stroke="#f0d6e0"
            strokeWidth="3"
            strokeDasharray="3 10"
            strokeLinecap="round"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[12.5px] font-semibold text-muted">Belum ada data</p>
            <p className="font-display text-[30px] italic text-ink">Catat haid</p>
            <p className="mt-1 text-[12.5px] font-semibold text-rose-primary">
              untuk memulai prediksi
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalSpan = Math.max(21, diffDays(p.tanggal_haid_berikutnya, s.tanggal_mulai));
  const cur = home.hari_siklus || 1;
  const n = Math.min(Math.max(totalSpan, cur), 60);
  const dur = Number(s.durasi_haid) || 5;
  const f1 = diffDays(p.awal_masa_subur, s.tanggal_mulai) + 1;
  const f2 = diffDays(p.akhir_masa_subur, s.tanggal_mulai) + 1;
  const ov = diffDays(p.tanggal_ovulasi, s.tanggal_mulai) + 1;
  const sisa = home.sisa_hari ?? 0;

  let fase = "Siklus berjalan";
  if (cur <= dur) fase = "Fase Haid";
  else if (cur === ov) fase = "Hari Ovulasi";
  else if (cur >= f1 && cur <= f2) fase = "Masa Subur";
  else if (sisa < 0) fase = "Melewati perkiraan";

  const dots = [];
  for (let i = 1; i <= n; i += 1) {
    const angle = ((i - 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x = Number((145 + 116 * Math.cos(angle)).toFixed(1));
    const y = Number((145 + 116 * Math.sin(angle)).toFixed(1));
    const color =
      i === ov
        ? "#3b8cf0"
        : i <= dur
        ? "#e84c7a"
        : i >= f1 && i <= f2
        ? "#a9cbff"
        : "#ebd9e1";

    if (i === cur) {
      dots.push(
        <g key={i}>
          <circle cx={x} cy={y} r="13.5" fill="#ffffff" stroke={color} strokeWidth="4" />
          <text
            x={x}
            y={y + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={color}
          >
            {cur}
          </text>
        </g>
      );
    } else {
      dots.push(
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i < cur ? 6 : 4.8}
          fill={color}
          opacity={i < cur ? 1 : 0.78}
        />
      );
    }
  }

  return (
    <div className="relative mx-auto my-2 h-[276px] w-[276px]">
      <svg viewBox="0 0 290 290" className="h-full w-full" aria-label={`Hari siklus ke-${cur}`}>
        <circle cx="145" cy="145" r="96" fill="#fff7fa" opacity="0.65" />
        {dots}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-8 text-center">
        <div>
          <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-muted">
            {fase}
          </p>
          <p className="font-display my-0.5 text-[34px] italic leading-tight text-ink">
            Hari ke-{cur}
          </p>
          <p className="text-[12.5px] font-semibold text-rose-primary">
            {sisa >= 0
              ? sisa === 0
                ? "Perkiraan haid hari ini"
                : `Haid berikutnya ${sisa} hari lagi`
              : `Terlambat ${Math.abs(sisa)} hari`}
          </p>
        </div>
      </div>
    </div>
  );
}
