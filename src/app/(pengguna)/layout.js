import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_HOME_PATHS } from "@/lib/constants";
import BottomNav from "@/components/layout/BottomNav";

export const dynamic = "force-dynamic";

export default async function PenggunaLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.peran !== "Pengguna") redirect(ROLE_HOME_PATHS[user.peran] || "/login");

  return (
    <div className="mx-auto min-h-screen w-full max-w-[440px] bg-gradient-to-b from-rose-blush via-[#fffafd] to-white shadow-[0_0_50px_-10px_rgba(214,51,108,0.16)]">
      <main className="px-4 pb-24 pt-5">{children}</main>
      <BottomNav />
    </div>
  );
}
