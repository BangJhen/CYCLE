"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Baby,
  Calculator,
  ChevronRight,
  LogOut,
  RotateCcw,
  Share2,
  ShieldCheck,
  UserRound,
  Watch,
} from "lucide-react";

const LINKS = [
  { href: "/saya/profil", label: "Profil & mode anonim", desc: "Nama, usia, tujuan", icon: UserRound },
  { href: "/saya/kehamilan", label: "Pantau kehamilan", desc: "HPHT, HPL, dan trimester", icon: Baby },
  { href: "/saya/berbagi", label: "Berbagi ke partner", desc: "Izin granular & token 64-hex", icon: Share2 },
  { href: "/saya/kalkulator", label: "Kalkulator kesehatan", desc: "Masa subur & usia kehamilan", icon: Calculator },
  { href: "/saya/wearable", label: "Perangkat wearable", desc: "Sinkron suhu basal & detak", icon: Watch },
  { href: "/saya/privasi", label: "Privasi, notifikasi & hapus data", desc: "UU PDP (UC-12, UC-13, UC-14)", icon: ShieldCheck },
];

export default function SayaPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleReset() {
    if (!window.confirm("Reset basis data lokal ke kondisi data demo awal?")) return;
    await fetch("/api/db/reset", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <p className="text-[12px] font-semibold text-muted">{user?.email}</p>
        <h1 className="font-display text-[28px] italic text-ink">
          {user?.nama || "Profil Saya"}
        </h1>
        {user?.mode_anonim && (
          <span className="mt-1 inline-flex rounded-full bg-lavender-soft px-2.5 py-0.5 text-[11px] font-bold text-lavender">
            Mode anonim aktif
          </span>
        )}
      </div>

      <div className="soft-card divide-y divide-line overflow-hidden">
        {LINKS.map(({ href, label, desc, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-canvas"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-rose-soft text-rose-primary">
              <Icon className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </span>
            <div className="flex-1">
              <p className="text-[14.5px] font-bold text-ink">{label}</p>
              <p className="text-[12px] text-muted">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button type="button" onClick={handleReset} className="btn-secondary py-2.5">
          <RotateCcw className="h-4 w-4" />
          Reset demo
        </button>
        <button type="button" onClick={handleLogout} className="btn-secondary py-2.5">
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );
}
