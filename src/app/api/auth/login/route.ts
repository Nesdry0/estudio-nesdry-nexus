import { NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/store";
import {
  checkAuthRateLimit,
  clearAuthFailures,
  createUserSessionToken,
  recordAuthFailure,
  USER_COOKIE_NAME,
  verifyPassword,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (checkAuthRateLimit(`user:${ip}`)) {
    return NextResponse.json(
      {
        error:
          "Demasiados intentos fallidos. Espera 10 minutos antes de volver a intentar.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const user = await getUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      recordAuthFailure(`user:${ip}`);
      return NextResponse.json(
        { error: "Correo o contraseña incorrectos." },
        { status: 401 }
      );
    }

    clearAuthFailures(`user:${ip}`);
    const token = createUserSessionToken(user.id, user.email);
    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        riot_id: user.riot_id,
        discord: user.discord,
        favorite_champion: user.favorite_champion,
      },
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Error iniciando sesión." },
      { status: 400 }
    );
  }
}
