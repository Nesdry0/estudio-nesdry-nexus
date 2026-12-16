import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "nesdry_admin_session";

export type AdminAccountId = "nesdry" | "paolo" | "stiward";
export type AdminRole = "owner" | "wr_admin";

export interface AdminSession {
  account: AdminAccountId;
  role: AdminRole;
  staffName: string;
}

interface AdminTokenPayload extends AdminSession {
  exp: number;
}

/**
 * Las claves reales SIEMPRE vienen de variables de entorno (Vercel / .env.local).
 * Solo en desarrollo local (npm run dev) existe una clave de respaldo para poder probar.
 * En producción, si falta la variable, ese perfil queda BLOQUEADO (no hay clave por defecto).
 */
function envPassword(name: string, devFallback: string): string {
  const value = process.env[name]?.trim();
  if (value) return value;
  return process.env.NODE_ENV === "production" ? "" : devFallback;
}

export function getOwnerPassword(): string {
  return envPassword("ADMIN_PASSWORD", "nexus-admin-2026");
}

export function getPaoloPassword(): string {
  return envPassword("PAOLO_ADMIN_PASSWORD", "paolo-vipers-2026");
}

export function getStiwardPassword(): string {
  return envPassword("STIWARD_ADMIN_PASSWORD", "stiward-vipers-2026");
}

function getSigningSecret(): string {
  const userSecret =
    process.env.USER_SESSION_SECRET?.trim() || "nesdry-admin-rbac-v2";
  return `${getOwnerPassword()}::${userSecret}`;
}

function timingSafeCompare(candidate: string, expected: string): boolean {
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const STAFF_DIRECTORY: Array<{
  account: AdminAccountId;
  role: AdminRole;
  staffName: string;
  getPassword: () => string;
}> = [
  {
    account: "nesdry",
    role: "owner",
    staffName: "Nesdry",
    getPassword: getOwnerPassword,
  },
  {
    account: "paolo",
    role: "wr_admin",
    staffName: "Paolo",
    getPassword: getPaoloPassword,
  },
  {
    account: "stiward",
    role: "wr_admin",
    staffName: "Stiward",
    getPassword: getStiwardPassword,
  },
];

export function verifyStaffCredentials(
  account: string | undefined,
  candidate: string
): AdminSession | null {
  if (!candidate) return null;
  const cleanAccount = account?.trim().toLowerCase();

  if (cleanAccount === "nesdry" || cleanAccount === "paolo" || cleanAccount === "stiward") {
    const entry = STAFF_DIRECTORY.find((item) => item.account === cleanAccount);
    if (!entry) return null;
    if (!timingSafeCompare(candidate, entry.getPassword())) return null;
    return {
      account: entry.account,
      role: entry.role,
      staffName: entry.staffName,
    };
  }

  for (const entry of STAFF_DIRECTORY) {
    if (timingSafeCompare(candidate, entry.getPassword())) {
      return {
        account: entry.account,
        role: entry.role,
        staffName: entry.staffName,
      };
    }
  }

  return null;
}

export function createAdminSessionToken(session: AdminSession): string {
  const payload: AdminTokenPayload = {
    account: session.account,
    role: session.role,
    staffName: session.staffName,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sigHex = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("hex");
  return `${payloadB64}.${sigHex}`;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigHex) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("hex");

  if (!timingSafeCompare(sigHex, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as Partial<AdminTokenPayload>;
    if (!parsed.exp || parsed.exp <= Date.now()) return null;
    if (
      parsed.account !== "nesdry" &&
      parsed.account !== "paolo" &&
      parsed.account !== "stiward"
    ) {
      return null;
    }
    if (parsed.role !== "owner" && parsed.role !== "wr_admin") {
      return null;
    }
    return {
      account: parsed.account,
      role: parsed.role,
      staffName: String(parsed.staffName || parsed.account),
    };
  } catch {
    return null;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return Boolean(await getAdminSession());
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  return (await getAdminSession())?.role === "owner";
}
