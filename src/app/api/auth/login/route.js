import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { handleApiError, HttpError, needFields } from "@/lib/http";
import { ROLE_HOME_PATHS } from "@/lib/constants";

export async function POST(request) {
  try {
    const body = await request.json();
    needFields(body, ["email", "kata_sandi"]);
    const email = String(body.email).trim().toLowerCase();
    const res = await query(
      `SELECT id_akun, email, kata_sandi_hash, peran FROM Akun WHERE email = $1`,
      [email]
    );
    const akun = res.rows[0];
    if (!akun || !verifyPassword(String(body.kata_sandi), akun.kata_sandi_hash)) {
      throw new HttpError("Email atau kata sandi salah.", 401);
    }

    const response = NextResponse.json({
      ok: true,
      peran: akun.peran,
      email: akun.email,
      redirectTo: ROLE_HOME_PATHS[akun.peran] || "/beranda",
    });
    const proto = request.headers.get("x-forwarded-proto") || "";
    const isHttps = proto === "https" || request.url.startsWith("https://");
    setSessionCookie(response, { id_akun: akun.id_akun, peran: akun.peran }, isHttps);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
