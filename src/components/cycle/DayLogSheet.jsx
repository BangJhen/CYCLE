"use client";

import { useEffect, useState } from "react";
import { Activity, Droplets, Minus, Plus, Sparkles, Trash2, X } from "lucide-react";
import { FLOW_INTENSITIES, MOOD_OPTIONS, SYMPTOM_CATEGORIES } from "@/lib/constants";
import { addDays, diffDays, formatLongDate, formatShortDate, todayISO } from "@/lib/dates";
import FeedbackBanner from "@/components/ui/FeedbackBanner";

const TABS = [
  { id: "haid", label: "Haid", icon: Droplets },
  { id: "gejala", label: "Gejala", icon: Activity },
  { id: "mood", label: "Mood", icon: Sparkles },
];

const SEVERITY_LABELS = {
  1: "Sangat ringan",
  2: "Ringan",
  3: "Sedang",
  4: "Cukup berat",
  5: "Berat",
};

export default function DayLogSheet({
  date,
  cycles = [],
  symptoms = [],
  initialTab = "haid",
  onClose,
  onSaved,
}) {
  const today = todayISO();
  const isFuture = date > today;
  const activeCycle = cycles.find(
    (s) => date >= s.tanggal_mulai && date < addDays(s.tanggal_mulai, Number(s.durasi_haid))
  );
  const daySymptoms = symptoms.filter((g) => g.tanggal_pencatatan === date);

  const [tab, setTab] = useState(initialTab);
  const [durasi, setDurasi] = useState(activeCycle ? Number(activeCycle.durasi_haid) : 5);
  const [intensitas, setIntensitas] = useState(
    activeCycle ? activeCycle.intensitas_aliran : "Medium"
  );
  const [kategori, setKategori] = useState("");
  const [level, setLevel] = useState(3);
  const [mood, setMood] = useState("");
  const [catatan, setCatatan] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDurasi(activeCycle ? Number(activeCycle.durasi_haid) : 5);
    setIntensitas(activeCycle ? activeCycle.intensitas_aliran : "Medium");
    setKategori("");
    setLevel(3);
    setMsg(null);
  }, [date, activeCycle?.id_siklus]);

  // Kunci scroll latar & tutup dengan Escape.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  async function runAction(url, options, okText) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, options);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan data.");
      setMsg({ tone: "success", text: okText });
      await onSaved?.();
      return true;
    } catch (err) {
      setMsg({ tone: "error", text: err.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="backdrop-animate absolute inset-0 bg-[#251b2b]/40 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Catatan harian ${formatLongDate(date)}`}
        className="sheet-animate relative z-10 flex max-h-[86vh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_24px_64px_-16px_rgba(43,36,48,0.32)] sm:rounded-[28px]"
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#e8d5de]" />
        </div>

        {/* Sticky header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3.5 sm:pt-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-rose-primary">
              Catatan Harian
            </p>
            <h2 className="font-display mt-0.5 text-[23px] italic leading-tight text-ink">
              {formatLongDate(date)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup lembar catatan"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#faf1f5] text-muted transition hover:bg-rose-soft hover:text-rose-primary"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Segmented tabs */}
        {!isFuture && (
          <div className="px-5 pb-3">
            <div className="grid grid-cols-3 gap-1 rounded-full bg-[#faf0f4] p-1">
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                const badgeCount = id === "gejala" ? daySymptoms.length : 0;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setMsg(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] font-bold transition ${
                      active
                        ? "bg-white text-ink shadow-[0_2px_10px_-3px_rgba(214,51,108,0.22)]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        active
                          ? id === "gejala"
                            ? "text-lavender"
                            : "text-rose-primary"
                          : ""
                      }`}
                      strokeWidth={2}
                    />
                    <span>{label}</span>
                    {badgeCount > 0 && (
                      <span className="grid h-4 min-w-4 place-items-center rounded-full bg-lavender px-1 text-[10px] font-bold text-white">
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Scrollable body (tanpa scrollbar kasar) */}
        <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-1">
          <FeedbackBanner message={msg?.text} tone={msg?.tone} className="mb-3.5" />

          {isFuture ? (
            <div className="rounded-2xl bg-[#fff6f9] p-4 text-[13.5px] leading-relaxed text-muted">
              Tanggal mendatang belum dapat dicatat. Pilih hari ini atau tanggal sebelumnya.
            </div>
          ) : tab === "haid" ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#fff7fa] px-4 py-3 text-[13px] text-[#5e5066]">
                {activeCycle ? (
                  <>
                    Hari ke-<strong className="text-rose-primary">{diffDays(date, activeCycle.tanggal_mulai) + 1}</strong>{" "}
                    dari siklus mulai{" "}
                    <strong className="text-ink">{formatShortDate(activeCycle.tanggal_mulai)}</strong>.
                  </>
                ) : (
                  "Tandai apabila haid dimulai pada tanggal ini."
                )}
              </div>

              {/* Durasi */}
              <div>
                <p className="mb-2 text-[12px] font-bold text-muted">Durasi haid</p>
                <div className="flex items-center justify-between rounded-2xl border border-[#f2dde6] bg-[#fffcfd] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setDurasi((d) => Math.max(1, d - 1))}
                    aria-label="Kurangi durasi"
                    className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-sm ring-1 ring-[#f0d6e0] transition hover:bg-rose-soft hover:text-rose-primary"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <span className="font-display text-[22px] italic text-ink">{durasi}</span>
                    <span className="ml-1.5 text-[13px] font-semibold text-muted">hari</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDurasi((d) => Math.min(14, d + 1))}
                    aria-label="Tambah durasi"
                    className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-sm ring-1 ring-[#f0d6e0] transition hover:bg-rose-soft hover:text-rose-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Intensitas 4-kolom rapi */}
              <div>
                <p className="mb-2 text-[12px] font-bold text-muted">Intensitas aliran</p>
                <div className="grid grid-cols-4 gap-2">
                  {FLOW_INTENSITIES.map((item) => {
                    const active = intensitas === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setIntensitas(item.value)}
                        className={`rounded-2xl border py-2.5 text-[12.5px] font-bold transition ${
                          active
                            ? "border-rose-action bg-rose-action text-white shadow-[0_6px_14px_-6px_rgba(232,76,122,0.55)]"
                            : "border-[#f0d6e0] bg-white text-[#574c5f] hover:border-[#e69eb6] hover:bg-[#fff7fa]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                {activeCycle ? (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          `/api/siklus/${activeCycle.id_siklus}`,
                          {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              tanggal_mulai: activeCycle.tanggal_mulai,
                              durasi_haid: durasi,
                              intensitas_aliran: intensitas,
                            }),
                          },
                          "Perubahan siklus tersimpan dan prediksi diperbarui."
                        )
                      }
                      className="btn-primary flex-1 py-3"
                    >
                      {busy ? "Menyimpan..." : "Simpan perubahan"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          `/api/siklus/${activeCycle.id_siklus}`,
                          { method: "DELETE" },
                          "Siklus dihapus dan prediksi dihitung ulang."
                        )
                      }
                      className="btn-danger px-4"
                      aria-label="Hapus siklus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        "/api/siklus",
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            tanggal_mulai: date,
                            durasi_haid: durasi,
                            intensitas_aliran: intensitas,
                          }),
                        },
                        "Haid tercatat. Kalender & prediksi sudah diperbarui."
                      )
                    }
                    className="btn-primary w-full py-3"
                  >
                    {busy ? "Menyimpan..." : "Tandai haid mulai"}
                  </button>
                )}
              </div>
            </div>
          ) : tab === "gejala" ? (
            <div className="space-y-4">
              {daySymptoms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11.5px] font-bold text-muted">Tercatat hari ini</p>
                  {daySymptoms.map((g) => (
                    <div
                      key={g.id_gejala}
                      className="flex items-center justify-between rounded-2xl bg-[#f6f2ff] px-3.5 py-2 text-[13px]"
                    >
                      <span className="font-semibold text-ink">
                        {g.kategori_keluhan}{" "}
                        <span className="font-medium text-lavender">
                          · {g.tingkat_keparahan}/5
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            `/api/gejala/${g.id_gejala}`,
                            { method: "DELETE" },
                            "Catatan gejala dihapus."
                          )
                        }
                        className="rounded-full p-1 text-err-ink hover:bg-err-bg"
                        aria-label="Hapus gejala"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <p className="mb-2 text-[12px] font-bold text-muted">Pilih keluhan</p>
                <div className="grid grid-cols-2 gap-2">
                  {SYMPTOM_CATEGORIES.map((item) => {
                    const active = kategori === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setKategori(item)}
                        className={`rounded-2xl border px-3 py-2.5 text-[13px] font-bold transition ${
                          active
                            ? "border-lavender bg-lavender text-white shadow-[0_6px_14px_-6px_rgba(124,92,214,0.5)]"
                            : "border-[#ebe4f7] bg-white text-[#574c5f] hover:border-lavender/50 hover:bg-[#f9f6ff]"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-bold text-muted">Tingkat keparahan</span>
                  <span className="font-bold text-lavender">
                    {level}/5 · {SEVERITY_LABELS[level]}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setLevel(n)}
                      className={`h-10 rounded-2xl border text-sm font-bold transition ${
                        level === n
                          ? "border-lavender bg-lavender text-white shadow-sm"
                          : "border-[#ebe4f7] bg-white text-ink hover:border-lavender/50"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!kategori) {
                    setMsg({ tone: "error", text: "Pilih keluhan terlebih dahulu." });
                    return;
                  }
                  runAction(
                    "/api/gejala",
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        tanggal_pencatatan: date,
                        kategori_keluhan: kategori,
                        tingkat_keparahan: level,
                      }),
                    },
                    "Gejala berhasil ditambahkan."
                  ).then((ok) => ok && setKategori(""));
                }}
                className="inline-flex w-full items-center justify-center rounded-full bg-lavender py-3 text-[14.5px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(124,92,214,0.6)] transition hover:brightness-105 disabled:opacity-60"
              >
                {busy ? "Menyimpan..." : "Tambah gejala"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-[12px] font-bold text-muted">Bagaimana suasana hatimu?</p>
                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setMood(item)}
                      className={`chip px-4 py-2 ${mood === item ? "chip-active" : ""}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-bold text-muted">Catatan singkat (opsional)</p>
                <textarea
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tulis apa yang kamu rasakan hari ini..."
                  className="soft-input resize-none text-[13.5px]"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!mood) {
                    setMsg({ tone: "error", text: "Pilih suasana hati terlebih dahulu." });
                    return;
                  }
                  runAction(
                    "/api/mood",
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        mood,
                        catatan,
                        tanggal: `${date}T20:00:00`,
                      }),
                    },
                    "Mood & jurnal harian tersimpan."
                  ).then((ok) => {
                    if (ok) {
                      setMood("");
                      setCatatan("");
                    }
                  });
                }}
                className="btn-primary w-full py-3"
              >
                {busy ? "Menyimpan..." : "Simpan jurnal mood"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
