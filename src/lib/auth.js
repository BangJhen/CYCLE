import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";
import { HttpError } from "./http";

const COOKIE_NAME = "anindya_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

function getSecret() {
  return process.env.SESSION_SECRET || "anindya-local-demo-secret-change-in-production";
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  if (!storedHash.startsWith("scrypt:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function signPayload(payloadObj) {
  const data = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(response, payload, isHttps = false) {
  const token = signPayload({
    ...payload,
    exp: Date.now() + MAX_AGE_SECONDS * 1000,
  });
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
    secure: isHttps || process.env.FORCE_SECURE_COOKIE === "true",
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionPayload() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifyToken(token);
}

export async function getCurrentUser() {
  const payload = await getSessionPayload();
  if (!payload?.id_akun) return null;

  const akunRes = await query(
    `SELECT id_akun, email, tanggal_daftar, peran FROM Akun WHERE id_akun = $1`,
    [payload.id_akun]
  );
  const akun = akunRes.rows[0];
  if (!akun) return null;

  if (akun.peran === "Pengguna") {
    const res = await query(
      `SELECT id_pengguna, nama, usia, tujuan, mode_anonim, tgl_dibuat
       FROM Pengguna WHERE id_akun = $1`,
      [akun.id_akun]
    );
    return { ...akun, ...(res.rows[0] || {}) };
  }
  if (akun.peran === "Partner") {
    const res = await query(
      `SELECT id_partner, hubungan FROM Partner WHERE id_akun = $1`,
      [akun.id_akun]
    );
    return { ...akun, ...(res.rows[0] || {}) };
  }
  if (akun.peran === "Admin") {
    const res = await query(
      `SELECT id_admin, nama_admin FROM Admin WHERE id_akun = $1`,
      [akun.id_akun]
    );
    return { ...akun, ...(res.rows[0] || {}) };
  }
  if (akun.peran === "TenagaMedis") {
    const res = await query(
      `SELECT id_tenaga_medis, spesialisasi FROM TenagaMedis WHERE id_akun = $1`,
      [akun.id_akun]
    );
    return { ...akun, ...(res.rows[0] || {}) };
  }
  return akun;
}

export async function requireRole(allowedRoles) {
  const user = await getCurrentUser();
  if (!user) {
    throw new HttpError("Silakan masuk terlebih dahulu.", 401);
  }
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  if (roles.length > 0 && !roles.includes(user.peran)) {
    throw new HttpError("Akses tidak diizinkan untuk peran Anda.", 403);
  }
  return user;
}
