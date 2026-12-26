"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/ui/BrandMark";
import FeedbackBanner from "@/components/ui/FeedbackBanner";
import { DEMO_ACCOUNTS } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("demo01@example.test");
  const [password, setPassword] = useState("demo123");
  const [nama, setNama] = useState("");
  const [usia, setUsia] = useState("21");
  const [peran, setPeran] = useState("Pengguna");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, kata_sandi: password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal masuk.");
        router.push(data.redirectTo || "/beranda");
        router.refresh();
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            kata_sandi: password,
            nama,
            usia: Number(usia),
            peran,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal mendaftar.");
        setMode("login");
        setMsg({
          tone: "success",
          text: "Pendaftaran berhasil. Silakan masuk dengan akun barumu.",
        });
      }
    } catch (err) {
      setMsg({ tone: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-blush via-white to-white sm:grid sm:place-items-center sm:bg-none sm:px-4 sm:py-8">
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-center bg-gradient-to-b from-rose-blush via-white to-white px-6 py-8 sm:min-h-0 sm:overflow-hidden sm:rounded-[32px] sm:border sm:border-line sm:px-7 sm:py-9 sm:shadow-[0_24px_60px_-28px_rgba(214,51,108,0.32)]">
        <div className="text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <BrandMark size={114} />
          </div>
          <h1 className="font-display text-[32px] italic leading-tight text-ink">
            {mode === "login" ? "Selamat datang" : "Buat akunmu"}
          </h1>
          <p className="mx-auto mt-1.5 max-w-[290px] text-[13.5px] font-medium leading-relaxed text-muted">
            {mode === "login"
              ? "Masuk untuk memantau siklus dan kesehatan reproduksimu dengan tenang."
              : "Mulai catat siklus, gejala, dan jurnal harian secara pribadi."}
          </p>
        </div>

        <FeedbackBanner message={msg?.text} tone={msg?.tone} className="mt-5" />

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === "register" && (
            <>
              <div>
                <label className="mb-1 ml-2 block text-[12px] font-bold text-muted">
                  Nama lengkap
                </label>
                <input
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Anindya Athaya"
                  className="soft-input rounded-[22px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 ml-2 block text-[12px] font-bold text-muted">
                    Usia (15 sampai 49)
                  </label>
                  <input
                    required={peran === "Pengguna"}
                    type="number"
                    min={15}
                    max={49}
                    value={usia}
                    onChange={(e) => setUsia(e.target.value)}
                    className="soft-input rounded-[22px]"
                  />
                </div>
                <div>
                  <label className="mb-1 ml-2 block text-[12px] font-bold text-muted">
                    Daftar sebagai
                  </label>
                  <div className="flex gap-1.5 pt-1">
                    {["Pengguna", "Partner"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setPeran(r)}
                        className={`chip flex-1 justify-center px-2 py-2 text-xs ${
                          peran === r ? "chip-active" : ""
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 ml-2 block text-[12px] font-bold text-muted">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@example.test"
              className="soft-input rounded-[22px]"
            />
          </div>

          <div>
            <label className="mb-1 ml-2 block text-[12px] font-bold text-muted">Kata sandi</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="soft-input rounded-[22px]"
            />
          </div>

          <button type="submit" disabled={busy} className="btn-primary mt-2 w-full py-3.5">
            {busy ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar sekarang"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setMsg(null);
              if (mode === "login") {
                setEmail("");
                setPassword("");
              } else {
                setEmail("demo01@example.test");
                setPassword("demo123");
              }
            }}
            className="text-[13.5px] font-bold text-rose-primary hover:underline"
          >
            {mode === "login"
              ? "Belum punya akun? Daftar"
              : "Sudah punya akun? Masuk"}
          </button>
        </div>

        {mode === "login" && (
          <div className="mt-6 border-t border-dashed border-line pt-5 text-center">
            <p className="mb-2.5 text-[11.5px] font-semibold text-muted">
              Coba akun demo lokal (kata sandi <span className="font-bold text-ink">demo123</span>)
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("demo123");
                  }}
                  title={acc.note}
                  className={`chip px-3 py-1.5 text-[11.5px] ${
                    email === acc.email ? "border-rose-action bg-rose-soft text-rose-primary" : ""
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
