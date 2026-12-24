export default function TrendBarChart({
  data = [],
  color = "#e84c7a",
  reference = null,
  unit = "hari",
}) {
  if (!data.length) {
    return (
      <p className="rounded-2xl bg-canvas px-4 py-6 text-center text-[13px] text-muted">
        Belum ada data yang cukup untuk grafik ini.
      </p>
    );
  }

  const W = 520;
  const H = 190;
  const pl = 34;
  const pb = 34;
  const maxVal = Math.max(...data.map((d) => Number(d.nilai) || 0), reference || 0, 1) * 1.22;
  const step = (W - pl - 12) / data.length;
  const barW = Math.min(44, Math.max(16, step - 12));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = H - pb - (H - pb - 14) * t;
        return (
          <g key={t}>
            <line x1={pl} x2={W - 6} y1={y} y2={y} stroke="#f3dde6" strokeWidth="1" />
            <text
              x={pl - 6}
              y={y + 3.5}
              fontSize="10"
              textAnchor="end"
              fill="#746a7b"
            >
              {Math.round(maxVal * t)}
            </text>
          </g>
        );
      })}

      {data.map((d, idx) => {
        const val = Number(d.nilai) || 0;
        const x = pl + 8 + idx * step + (step - barW) / 2;
        const h = ((H - pb - 14) * val) / maxVal;
        const y = H - pb - h;
        return (
          <g key={`${d.label}-${idx}`}>
            <rect x={x} y={y} width={barW} height={Math.max(2, h)} rx="6" fill={color} />
            <text
              x={x + barW / 2}
              y={y - 5}
              fontSize="11"
              fontWeight="700"
              textAnchor="middle"
              fill="#2b2430"
            >
              {val}
            </text>
            <text
              x={x + barW / 2}
              y={H - pb + 16}
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
              fill="#746a7b"
            >
              {d.label}
            </text>
          </g>
        );
      })}

      {reference !== null && reference > 0 && (
        <g>
          <line
            x1={pl}
            x2={W - 6}
            y1={H - pb - ((H - pb - 14) * reference) / maxVal}
            y2={H - pb - ((H - pb - 14) * reference) / maxVal}
            stroke="#2459a8"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x={W - 8}
            y={H - pb - ((H - pb - 14) * reference) / maxVal - 5}
            fontSize="10"
            fontWeight="700"
            textAnchor="end"
            fill="#2459a8"
          >
            rata-rata {reference.toFixed(1)} {unit}
          </text>
        </g>
      )}
    </svg>
  );
}
