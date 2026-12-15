import { NextResponse } from "next/server";
import { createUser } from "@/lib/store";
import {
  createUserSessionToken,
  hashPassword,
  USER_COOKIE_NAME,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const riot_id = String(body.riot_id || "").trim();
    const discord = String(body.discord || "").trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Ingresa tu nombre, correo válido y una contraseña de al menos 6 caracteres.",
        },
        { status: 400 }
      );
    }

    const user = await createUser({
      name,
      email,
      password_hash: hashPassword(password),
      riot_id: riot_id || undefined,
      discord: discord || undefined,
    });

    const token = createUserSessionToken(user.id, user.email);
    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          riot_id: user.riot_id,
          discord: user.discord,
          favorite_champion: user.favorite_champion,
        },
      },
      { status: 201 }
    );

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
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "No se pudo crear la cuenta.",
      },
      { status: 400 }
    );
  }
}
