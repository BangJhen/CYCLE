import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export function needFields(body, fields) {
  for (const field of fields) {
    const val = body?.[field];
    if (val === undefined || val === null || val === "") {
      throw new HttpError(`Kolom '${field}' wajib diisi.`, 400);
    }
  }
}

export function handleApiError(err) {
  if (err instanceof HttpError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  // Kode error PostgreSQL umum agar pesan tetap ramah & aman.
  const code = err?.code;
  if (code === "23505") {
    return NextResponse.json(
      { error: "Data duplikat melanggar aturan keunikan basis data." },
      { status: 409 }
    );
  }
  if (code === "23514") {
    return NextResponse.json(
      { error: "Nilai masukan tidak memenuhi batasan validasi basis data." },
      { status: 400 }
    );
  }
  if (code === "22P02") {
    return NextResponse.json(
      { error: "Format data atau ID tidak valid." },
      { status: 400 }
    );
  }
  console.error("[API Error]", err);
  return NextResponse.json(
    { error: err?.message || "Terjadi kesalahan pada server." },
    { status: 500 }
  );
}
