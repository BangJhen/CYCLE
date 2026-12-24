"use client";

import { useRouter } from "next/navigation";
import { LogOut, RotateCcw } from "lucide-react";
import BrandMark from "@/components/ui/BrandMark";
import { ROLE_LABELS } from "@/lib/constants";

export default function PortalHeader({ user, subtitle }) {
  const router = useRouter();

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
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <BrandMark size={34} />
          <div>
            <p className="font-display text-[20px] italic leading-tight text-ink">
              Anindya{" "}
              <span className="font-sans text-[11px] font-bold not-italic uppercase tracking-[0.09em] text-rose-primary">
                {ROLE_LABELS[user?.peran] || user?.peran}
              </span>
            </p>
            <p className="text-[12px] font-medium text-muted">
              {subtitle || user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleReset} className="btn-secondary py-1.5 px-3.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
          <button type="button" onClick={handleLogout} className="btn-secondary py-1.5 px-3.5 text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
