import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PGlite } from "@electric-sql/pglite";

const dataDir = path.resolve(process.cwd(), process.env.PGLITE_DATA_DIR || "./data/pglite");
const forceReset = process.argv.includes("--reset");

function hashDemoPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

async function main() {
  if (forceReset && fs.existsSync(dataDir)) {
    fs.rmSync(dataDir, { recursive: true, force: true });
    console.log("Menghapus folder data lama:", dataDir);
  }
  fs.mkdirSync(dataDir, { recursive: true });

  const db = new PGlite(dataDir);
  await db.waitReady;

  const exists = await db.query(`SELECT to_regclass('public.akun') AS tbl;`);
  if (forceReset || !exists.rows[0]?.tbl) {
    console.log("Menjalankan database/schema-seed.sql ...");
    await db.exec(fs.readFileSync(path.join(process.cwd(), "database", "schema-seed.sql"), "utf8"));
  } else {
    console.log("Skema PostgreSQL lokal sudah ada. Menjalankan migrasi aditif...");
  }

  const migPath = path.join(process.cwd(), "database", "app-migrations.sql");
  if (fs.existsSync(migPath)) {
    await db.exec(fs.readFileSync(migPath, "utf8"));
  }

  const placeholders = await db.query(
    `SELECT COUNT(*)::int AS cnt FROM Akun WHERE kata_sandi_hash = 'DEMO_ONLY_NOT_A_REAL_HASH'`
  );
  if (placeholders.rows[0].cnt > 0) {
    await db.query(
      `UPDATE Akun SET kata_sandi_hash = $1 WHERE kata_sandi_hash = 'DEMO_ONLY_NOT_A_REAL_HASH'`,
      [hashDemoPassword("demo123")]
    );
    console.log(`Hash scrypt demo123 diperbarui untuk ${placeholders.rows[0].cnt} akun.`);
  }

  const summary = await db.query(`
    SELECT
      (SELECT COUNT(*)::int FROM Akun) AS akun,
      (SELECT COUNT(*)::int FROM Pengguna) AS pengguna,
      (SELECT COUNT(*)::int FROM SiklusMenstruasi) AS siklus,
      (SELECT COUNT(*)::int FROM Gejala) AS gejala,
      (SELECT COUNT(*)::int FROM Konten) AS konten
  `);
  console.log("PostgreSQL lokal (PGlite) siap di:", dataDir);
  console.log("Ringkasan data:", summary.rows[0]);
  await db.close();
}

main().catch((err) => {
  console.error("Gagal inisialisasi basis data:", err);
  process.exit(1);
});
