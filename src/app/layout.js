import { Playfair_Display, Quicksand } from "next/font/google";
import "./globals.css";
import DbInspectorDrawer from "@/components/layout/DbInspectorDrawer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-quicksand",
});

export const metadata = {
  title: "Anindya — Pemantauan Kesehatan Reproduksi",
  description:
    "Prototipe Sistem Informasi Pemantauan Kesehatan Reproduksi Perempuan oleh Kelompok Tiga Bait, Telkom University.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${playfair.variable} ${quicksand.variable}`}>
      <body className="antialiased selection:bg-rose-soft selection:text-rose-primary">
        {children}
        <DbInspectorDrawer />
      </body>
    </html>
  );
}
