# AGENTS.md - Workspace Context & Instructions

## Project Context
- **Application**: **CYCLE** — Sistem Informasi Pemantauan Kesehatan Reproduksi Perempuan (*Femtech*)
- **Course / Team**: Rekayasa Sistem Informasi (RSI), Telkom University — Kelompok Tiga Bait
- **Role**: **Full-Stack Web Prototype Engineer & UI/UX Designer**
- **Reference Documents**:
  - `database/schema-seed.sql` (skema & data sintetis PostgreSQL asli)
  - `database/queries.sql` (32 query analitik & operasional PostgreSQL)
  - [docs/DESIGN_GUIDELINE.md](docs/DESIGN_GUIDELINE.md) (**wajib diikuti** untuk seluruh komponen UI)

---

## Tech Stack & Architecture Rules
- **Framework**: Next.js 15 (App Router) dengan **JavaScript murni** (`.js` / `.jsx`, tanpa TypeScript).
- **Styling**: Tailwind CSS v4 dengan design tokens di `src/app/globals.css`.
- **Database**: **PGlite** (`@electric-sql/pglite`) — PostgreSQL lokal embedded (WASM) tanpa Docker.
  - Data tersimpan di `./data/pglite` (diabaikan git).
  - Reproduksi: `npm install && npm run db:init && npm run dev`.
  - Reset data demo: `npm run db:reset`.
- **Auth**: Cookie sesi `HttpOnly` bertanda tangan HMAC + hash kata sandi `scrypt` pada tabel `Akun`.
- **Simplicity First**: Jaga struktur modular, ringan, dan bebas horizontal scroll maupun scrollbar modal yang kasar.

---

## Strict Engineering & Design Rules
Wajib mematuhi [.agents/rules/web-prototype-guidelines.md](.agents/rules/web-prototype-guidelines.md), [.agents/rules/demo-video-production.md](.agents/rules/demo-video-production.md), dan [docs/DESIGN_GUIDELINE.md](docs/DESIGN_GUIDELINE.md):
1. Pertahankan nama tabel, kolom, UUID, dan nilai enum persis seperti `database/schema-seed.sql`.
2. Setiap operasi tulis melewati `withTransaction()` di `src/lib/db.js` dengan query parameterized.
3. Jaga estetika *Soft Editorial Wellness* (`Playfair Display` + `Quicksand`, palet blush/berry rose + periwinkle masa subur, ikon `lucide-react`) secara konsisten di semua peran.
4. Hindari horizontal scroll dan scrollbar kasar pada modal/sheet/chip filter; gunakan wrap atau tab segmented yang rapi.
5. Patuhi prinsip privasi UU PDP (`mode_anonim`, `Persetujuan`, dan tidak pernah mengembalikan `kata_sandi_hash`).

---

## Active Video & Web Skills
- **Web**: `frontend-design`, `vercel-react-best-practices`, `clerk-backend-api`.
- **Video Demo**: `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `orca-computer-use`.
- **Acuan Video**: [docs/DEMO_VIDEO_SCRIPT.md](docs/DEMO_VIDEO_SCRIPT.md) dan [docs/DEMO_SUBTITLES.srt](docs/DEMO_SUBTITLES.srt).
