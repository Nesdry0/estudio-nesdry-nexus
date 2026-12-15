import { NextResponse } from "next/server";
import {
  getUserActivityByEmail,
  getUserById,
  updateUserProfile,
} from "@/lib/store";
import { getAuthenticatedUserSession } from "@/lib/user-auth";

export async function GET() {
  const session = await getAuthenticatedUserSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const activity = await getUserActivityByEmail(user.email);
  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      riot_id: user.riot_id || "",
      discord: user.discord || "",
      favorite_champion: user.favorite_champion || "",
    },
    ...activity,
  });
}

export async function PATCH(req: Request) {
  const session = await getAuthenticatedUserSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const body = await req.json();
  const updated = await updateUserProfile(session.userId, {
    name: body.name ? String(body.name) : undefined,
    riot_id: body.riot_id !== undefined ? String(body.riot_id) : undefined,
    discord: body.discord !== undefined ? String(body.discord) : undefined,
    favorite_champion:
      body.favorite_champion !== undefined
        ? String(body.favorite_champion)
        : undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      riot_id: updated.riot_id || "",
      discord: updated.discord || "",
      favorite_champion: updated.favorite_champion || "",
    },
  });
}
