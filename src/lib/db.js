import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { formatSqlPreview, recordTransaction } from "./tx-log";

function getDataDir() {
  const configured = process.env.PGLITE_DATA_DIR || "./data/pglite";
  return path.resolve(process.cwd(), configured);
}

function hashDemoPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

async function seedIfNeeded(db, force = false) {
  if (!force) {
    const check = await db.query(
      `SELECT to_regclass('public.akun') AS tbl;`
    );
    if (check.rows[0]?.tbl) {
      // Pastikan migrasi aditif & hash demo selalu siap meski folder data lama dipakai.
      const migPath = path.join(process.cwd(), "database", "app-migrations.sql");
      if (fs.existsSync(migPath)) {
        await db.exec(fs.readFileSync(migPath, "utf8"));
      }
      await upgradeDemoHashes(db);
      return;
    }
  }

  const schemaSql = fs.readFileSync(
    path.join(process.cwd(), "database", "schema-seed.sql"),
    "utf8"
  );
  await db.exec(schemaSql);

  const migPath = path.join(process.cwd(), "database", "app-migrations.sql");
  if (fs.existsSync(migPath)) {
    await db.exec(fs.readFileSync(migPath, "utf8"));
  }

  await upgradeDemoHashes(db);
}

async function upgradeDemoHashes(db) {
  const res = await db.query(
    `SELECT id_akun FROM Akun WHERE kata_sandi_hash = 'DEMO_ONLY_NOT_A_REAL_HASH'`
  );
  if (res.rows.length === 0) return;
  const demoHash = hashDemoPassword("demo123");
  await db.query(
    `UPDATE Akun SET kata_sandi_hash = $1 WHERE kata_sandi_hash = 'DEMO_ONLY_NOT_A_REAL_HASH'`,
    [demoHash]
  );
}

export async function getDb() {
  if (!globalThis.__anindyaDbPromise) {
    globalThis.__anindyaDbPromise = (async () => {
      const dataDir = getDataDir();
      fs.mkdirSync(dataDir, { recursive: true });
      const db = new PGlite(dataDir);
      await db.waitReady;
      await seedIfNeeded(db, false);
      return db;
    })();
  }
  return globalThis.__anindyaDbPromise;
}

export async function query(sql, params = []) {
  const db = await getDb();
  return db.query(sql, params);
}

/**
 * Menjalankan satu blok operasi tulis dalam transaksi PostgreSQL atomik
 * (BEGIN / COMMIT / ROLLBACK) dan mencatat preview SQL ke Inspektor DB.
 */
export async function withTransaction(meta, fn) {
  const db = await getDb();
  const statements = [];
  const label = meta?.label || "Transaksi Basis Data";
  const method = meta?.method || "POST";
  const reqPath = meta?.path || "";

  await db.query("BEGIN");
  const tx = {
    async query(sql, params = []) {
      const isWrite = /^\s*(INSERT|UPDATE|DELETE)\b/i.test(sql);
      if (isWrite) {
        statements.push(formatSqlPreview(sql, params));
      }
      return db.query(sql, params);
    },
  };

  try {
    const result = await fn(tx);
    await db.query("COMMIT");
    if (statements.length > 0) {
      recordTransaction({
        label,
        method,
        path: reqPath,
        status: "COMMIT",
        statements,
      });
    }
    return result;
  } catch (err) {
    await db.query("ROLLBACK");
    recordTransaction({
      label,
      method,
      path: reqPath,
      status: "ROLLBACK",
      statements,
      error: err?.message || "Transaksi dibatalkan.",
    });
    throw err;
  }
}

export async function resetDatabase() {
  const db = await getDb();
  await seedIfNeeded(db, true);
  recordTransaction({
    label: "Reset Data Demo (schema-seed.sql)",
    method: "POST",
    path: "/api/db/reset",
    status: "COMMIT",
    statements: [
      "-- Menjalankan ulang database/schema-seed.sql",
      "-- Menjalankan database/app-migrations.sql",
      "-- Mengatur hash scrypt untuk akun demo (demo123)",
    ],
  });
}
