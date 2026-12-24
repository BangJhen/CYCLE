"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, BookOpen, Film, Headphones, Image as ImageIcon, Sparkles } from "lucide-react";
import { CONTENT_CATEGORIES } from "@/lib/constants";

const MEDIA_ICONS = {
  Artikel: BookOpen,
  Gambar: ImageIcon,
  Audio: Headphones,
  Video: Film,
  Animasi: Sparkles,
};

export default function EdukasiPage() {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qs = kategori ? `?kategori=${encodeURIComponent(kategori)}` : "";
    setLoading(true);
    fetch(`/api/konten${qs}`)
      .then((r) => r.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [kategori]);

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h1 className="font-display text-[28px] italic text-ink">Edukasi</h1>
        <p className="text-[13px] text-muted">
          Materi kesehatan reproduksi yang telah ditinjau tenaga medis ber-STR.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setKategori("")}
          className={`chip whitespace-nowrap ${kategori === "" ? "chip-active" : ""}`}
        >
          Semua
        </button>
        {CONTENT_CATEGORIES.map((kat) => (
          <button
            key={kat}
            type="button"
            onClick={() => setKategori(kat)}
            className={`chip whitespace-nowrap ${kategori === kat ? "chip-active" : ""}`}
          >
            {kat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm text-muted">Memuat konten terbit...</p>
      ) : items.length === 0 ? (
        <div className="soft-card p-6 text-center text-sm text-muted">
          Belum ada konten terbit pada kategori ini.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const Icon = MEDIA_ICONS[item.tipe_media] || BookOpen;
            return (
              <article key={item.id_konten} className="soft-card p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-soft px-2.5 py-0.5 text-[11.5px] font-bold text-rose-primary">
                    <Icon className="h-3.5 w-3.5" />
                    {item.tipe_media} · {item.kategori}
                  </span>
                  {item.nomor_str_aktif && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ok-ink">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      STR {item.nomor_str_aktif}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-[19px] font-semibold leading-snug text-ink">
                  {item.judul}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4f4457]">
                  {item.isi_konten || "Konten edukasi terverifikasi."}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
