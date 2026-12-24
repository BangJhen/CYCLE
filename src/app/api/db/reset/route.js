import { NextResponse } from "next/server";
import { resetDatabase } from "@/lib/db";
import { clearSessionCookie } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function POST() {
  try {
    await resetDatabase();
    const response = NextResponse.json({
      ok: true,
      message: "Basis data PostgreSQL lokal berhasil direset ke kondisi awal.",
    });
    clearSessionCookie(response);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
