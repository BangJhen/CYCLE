"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarHeart, LineChart, SunMedium, UserRound } from "lucide-react";

const NAV_ITEMS = [
  { href: "/beranda", label: "Hari Ini", icon: SunMedium },
  { href: "/kalender", label: "Kalender", icon: CalendarHeart },
  { href: "/wawasan", label: "Wawasan", icon: LineChart },
  { href: "/edukasi", label: "Edukasi", icon: BookOpen },
  { href: "/saya", label: "Saya", icon: UserRound },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-[440px] -translate-x-1/2 border-t border-line bg-white/95 backdrop-blur-md"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href === "/saya" && pathname.startsWith("/saya/"));
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-bold tracking-wide transition ${
              active ? "text-rose-primary" : "text-[#9d91a6] hover:text-rose-action"
            }`}
          >
            <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.65} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
