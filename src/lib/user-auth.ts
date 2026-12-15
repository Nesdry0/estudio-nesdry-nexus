import crypto from "crypto";
import { cookies } from "next/headers";

export const USER_COOKIE_NAME = "nesdry_user_session";

const loginFailures = new Map<string, number[]>();

export function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60_000;
  const recent = (loginFailures.get(ip) ?? []).filter(
    (ts) => now - ts < windowMs
  );
  loginFailures.set(ip, recent);
  return recent.length >= 6;
}

export function recordAuthFailure(ip: string): void {
  const now = Date.now();
  const windowMs = 10 * 60_000;
  const recent = (loginFailures.get(ip) ?? []).filter(
    (ts) => now - ts < windowMs
  );
  recent.push(now);
  loginFailures.set(ip, recent);
}

export function clearAuthFailures(ip: string): void {
  loginFailures.delete(ip);
}

function getSessionSecret(): string {
  return (
    process.env.USER_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "nesdry-user-session-secret-v1"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

export function createUserSessionToken(userId: string, email: string): string {
  const payload: SessionPayload = {
    userId,
    email,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyUserSessionToken(token: string): SessionPayload | null {
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (!payload.userId || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUserSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifyUserSessionToken(raw);
}
