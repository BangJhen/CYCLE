"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw, RotateCcw, Trash2, X } from "lucide-react";
import { INSPECTOR_TABLES } from "@/lib/constants";

export default function DbInspectorDrawer() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("log");
  const [logs, setLogs] = useState([]);
  const [selectedTable, setSelectedTable] = useState("SiklusMenstruasi");
  const [tableData, setTableData] = useState({ columns: [], rows: [] });
  const [summary, setSummary] = useState([]);
  const [busy, setBusy] = useState(false);

  const loadLogs = useCallback(async () => {
    const res = await fetch("/api/db/log");
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs || []);
    }
  }, []);

  const loadTable = useCallback(async (tbl) => {
    const [sumRes, rowRes] = await Promise.all([
      fetch("/api/db/tables?summary=1"),
      fetch(`/api/db/tables?table=${encodeURIComponent(tbl)}`),
    ]);
    if (sumRes.ok) {
      const sd = await sumRes.json();
      setSummary(sd.tables || []);
    }
    if (rowRes.ok) {
      const rd = await rowRes.json();
      setTableData(rd);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (tab === "log") loadLogs();
    if (tab === "tables") loadTable(selectedTable);
  }, [open, tab, selectedTable, loadLogs, loadTable]);

  async function handleResetDb() {
    if (!window.confirm("Jalankan ulang schema-seed.sql dan reset semua data lokal?")) return;
    setBusy(true);
    try {
      await fetch("/api/db/reset", { method: "POST" });
      await loadLogs();
      await loadTable(selectedTable);
      window.location.href = "/login";
    } finally {
      setBusy(false);
    }
  }

  async function handleClearLogs() {
    await fetch("/api/db/log", { method: "DELETE" });
    setLogs([]);
  }

  const countMap = Object.fromEntries(summary.map((s) => [s.name, s.count]));

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-3.5 bottom-[74px] z-40 inline-flex items-center gap-2 rounded-full bg-[#2b2430] px-4 py-2 text-[12px] font-bold text-white shadow-lg transition hover:bg-[#3d3345] md:bottom-4"
        >
          <Database className="h-3.5 w-3.5 text-[#ff9bb8]" />
          Inspektor DB
        </button>
      )}

      {open && (
        <aside className="fixed inset-y-0 right-0 z-[60] flex w-full max-w-[460px] flex-col bg-[#1e1824] text-[#ede7f2] shadow-2xl">
          <div className="flex items-center gap-2.5 border-b border-[#342a3d] px-4 py-3.5">
            <Database className="h-4 w-4 text-[#ff9bb8]" />
            <div className="flex-1">
              <p className="text-[13.5px] font-bold">Inspektor PostgreSQL (PGlite)</p>
              <p className="text-[11px] text-[#a79ab2]">
                Lokal · tanpa Docker · data/pglite
              </p>
            </div>
            <button
              type="button"
              onClick={() => (tab === "log" ? loadLogs() : loadTable(selectedTable))}
              className="grid h-7 w-7 place-items-center rounded-full bg-[#342a3d] text-white hover:bg-[#463a52]"
              aria-label="Segarkan"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-7 w-7 place-items-center rounded-full bg-[#342a3d] text-white hover:bg-[#463a52]"
              aria-label="Tutup inspektor"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex gap-1 border-b border-[#342a3d] px-3 py-2 text-[12px] font-bold">
            {[
              ["log", "Log Transaksi"],
              ["tables", "Isi Tabel"],
              ["repro", "Reproduksi"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-full px-3 py-1.5 transition ${
                  tab === key
                    ? "bg-[#3c2f48] text-white"
                    : "text-[#a79ab2] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain p-3.5 text-[12.5px]">
            {tab === "log" && (
              <div className="space-y-2.5">
                <p className="text-[11.5px] leading-relaxed text-[#a79ab2]">
                  Setiap mutasi API berjalan dalam transaksi PostgreSQL atomik:{" "}
                  <strong className="text-[#8ef0c2]">COMMIT</strong> saat valid atau{" "}
                  <strong className="text-[#ffadad]">ROLLBACK</strong> saat validasi gagal.
                </p>
                {logs.length === 0 ? (
                  <p className="rounded-xl bg-[#2a2132] p-4 text-center text-[#a79ab2]">
                    Belum ada transaksi pada sesi server ini. Coba catat siklus atau gejala!
                  </p>
                ) : (
                  logs.map((entry) => (
                    <div key={entry.id} className="rounded-xl bg-[#2a2132] p-3">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="font-bold text-white">
                          #{entry.id} {entry.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            entry.status === "COMMIT"
                              ? "bg-[#1a563d] text-[#a6f4d0]"
                              : "bg-[#682128] text-[#ffc9ce]"
                          }`}
                        >
                          {entry.status}
                        </span>
                      </div>
                      <p className="mb-2 text-[11px] text-[#a79ab2]">
                        {entry.at} · {entry.method} {entry.path}
                      </p>
                      <pre className="whitespace-pre-wrap break-all rounded-lg bg-[#140f19] p-2.5 font-mono text-[11px] leading-relaxed text-[#cfe3ff]">
                        {entry.status === "COMMIT"
                          ? `BEGIN;\n${entry.statements.join("\n")}\nCOMMIT;`
                          : `BEGIN;\n-- ${entry.error || "Validasi gagal"}\nROLLBACK;`}
                      </pre>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "tables" && (
              <div className="space-y-3">
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="w-full rounded-xl border border-[#3f334b] bg-[#2a2132] px-3 py-2 text-[12.5px] font-semibold text-white focus:outline-none"
                >
                  {INSPECTOR_TABLES.map((name) => (
                    <option key={name} value={name}>
                      {name} {countMap[name] !== undefined ? `(${countMap[name]})` : ""}
                    </option>
                  ))}
                </select>
                <div className="space-y-2">
                  {tableData.rows?.map((row, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#342a3d] bg-[#251d2d] p-2.5 text-[11px]"
                    >
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#ff9bb8]">
                        Baris #{idx + 1}
                      </p>
                      <dl className="grid grid-cols-[minmax(0,115px)_1fr] gap-x-2 gap-y-1">
                        {tableData.columns?.map((col) => {
                          const raw = row[col];
                          const val =
                            raw === null || raw === undefined
                              ? "NULL"
                              : typeof raw === "boolean"
                              ? raw
                                ? "TRUE"
                                : "FALSE"
                              : String(raw);
                          return (
                            <div key={col} className="contents">
                              <dt className="truncate font-semibold text-[#a79ab2]" title={col}>
                                {col}
                              </dt>
                              <dd className="break-all font-mono text-[#ece5f3]">
                                {val}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                    </div>
                  ))}
                  {(!tableData.rows || tableData.rows.length === 0) && (
                    <p className="rounded-xl bg-[#2a2132] p-4 text-center text-[#a79ab2]">
                      Tabel kosong.
                    </p>
                  )}
                </div>
              </div>
            )}

            {tab === "repro" && (
              <div className="space-y-3">
                <p className="text-[12px] leading-relaxed text-[#cfc4d8]">
                  Basis data ini menjalankan skema asli{" "}
                  <code className="text-[#ff9bb8]">database/schema-seed.sql</code>{" "}
                  (salinan <code>CYCLE PostgreSQL.sql</code>) langsung di dalam proses Node.js
                  memakai <strong>PGlite</strong>. Tidak butuh Docker atau instalasi PostgreSQL.
                </p>
                <pre className="rounded-xl bg-[#140f19] p-3 font-mono text-[11px] leading-relaxed text-[#cfe3ff]">
{`npm install
npm run db:init    # inisialisasi PGlite lokal
npm run db:verify  # uji 32 query SQL asli
npm run db:reset   # reset ulang ke seed awal`}
                </pre>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetDb}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-primary px-4 py-2.5 text-[12.5px] font-bold text-white hover:brightness-105 disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Data Demo ke Awal
                </button>
                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#342a3d] px-4 py-2 text-[12px] font-semibold text-[#e6dff0] hover:bg-[#43374f]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Kosongkan Log Transaksi
                </button>
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
