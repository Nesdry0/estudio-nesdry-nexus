import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminSession,
  verifyStaffCredentials,
} from "@/lib/admin-auth";
import {
  checkAuthRateLimit,
  clearAuthFailures,
  recordAuthFailure,
} from "@/lib/user-auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    session,
  });
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (checkAuthRateLimit(`admin:${ip}`)) {
    return NextResponse.json(
      {
        error:
          "Demasiados intentos fallidos. Por seguridad espera 10 minutos antes de reintentar.",
      },
      { status: 429 }
    );
  }

  const body = await req.json();
  const account =
    typeof body.account === "string" ? body.account.trim() : undefined;
  const password = String(body.password || "");
  const session = verifyStaffCredentials(account, password);

  if (!session) {
    recordAuthFailure(`admin:${ip}`);
    return NextResponse.json(
      { error: "Clave incorrecta para el perfil seleccionado." },
      { status: 401 }
    );
  }

  clearAuthFailures(`admin:${ip}`);
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, session });
  res.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
