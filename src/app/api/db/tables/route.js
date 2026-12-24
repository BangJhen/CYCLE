import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { INSPECTOR_TABLES } from "@/lib/constants";
import { handleApiError, HttpError } from "@/lib/http";

const ALLOWED_TABLES = new Set(INSPECTOR_TABLES);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const table = searchParams.get("table") || "SiklusMenstruasi";

    if (searchParams.get("summary") === "1") {
      const counts = await Promise.all(
        INSPECTOR_TABLES.map(async (name) => {
          const r = await query(`SELECT COUNT(*)::int AS cnt FROM ${name}`);
          return { name, count: r.rows[0]?.cnt ?? 0 };
        })
      );
      return NextResponse.json({ tables: counts });
    }

    if (!ALLOWED_TABLES.has(table)) {
      throw new HttpError("Tabel tidak tersedia pada inspektor.", 400);
    }

    const res = await query(`SELECT * FROM ${table} LIMIT 50`);
    const rows = res.rows.map((row) => {
      if ("kata_sandi_hash" in row) {
        return { ...row, kata_sandi_hash: "scrypt:<MASKED>" };
      }
      return row;
    });
    const columns = res.fields?.map((f) => f.name) || (rows[0] ? Object.keys(rows[0]) : []);

    return NextResponse.json({ table, columns, rows, total: rows.length });
  } catch (err) {
    return handleApiError(err);
  }
}
