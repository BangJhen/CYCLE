import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const dataDir = path.resolve(process.cwd(), process.env.PGLITE_DATA_DIR || "./data/pglite");

async function main() {
  const db = new PGlite(dataDir);
  await db.waitReady;

  const raw = fs.readFileSync(path.join(process.cwd(), "database", "queries.sql"), "utf8");
  const cleaned = raw
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  const statements = cleaned
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  let ok = 0;
  for (let i = 0; i < statements.length; i += 1) {
    const res = await db.query(statements[i]);
    ok += 1;
    console.log(`Query #${i + 1}: OK (${res.rows.length} baris)`);
  }
  console.log(`\nSemua ${ok} query dari CYCLE PostgreSQL Queries .sql berhasil dieksekusi di PGlite.`);
  await db.close();
}

main().catch((err) => {
  console.error("Verifikasi query gagal:", err);
  process.exit(1);
});
