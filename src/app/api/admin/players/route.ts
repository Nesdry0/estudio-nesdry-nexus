import { NextResponse } from "next/server";
import { getAdminSession, isOwnerAuthenticated } from "@/lib/admin-auth";
import {
  deleteUser,
  getRegisteredPlayers,
  updateUserProfile,
} from "@/lib/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const players = await getRegisteredPlayers(session.role === "owner");
  return NextResponse.json({ players });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Falta id del jugador" }, { status: 400 });
    }
    const updated = await updateUserProfile(id, {
      ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
      ...(body.riot_id !== undefined
        ? { riot_id: String(body.riot_id).trim() }
        : {}),
      ...(body.discord !== undefined
        ? { discord: String(body.discord).trim() }
        : {}),
      ...(body.favorite_champion !== undefined
        ? { favorite_champion: String(body.favorite_champion).trim() }
        : {}),
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Jugador no encontrado" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      player: {
        id: updated.id,
        name: updated.name,
        ...(session.role === "owner" ? { email: updated.email } : {}),
        riot_id: updated.riot_id || "",
        discord: updated.discord || "",
        favorite_champion: updated.favorite_champion || "",
        created_at: updated.created_at,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "No se pudo actualizar el jugador",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  try {
    await deleteUser(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "No se pudo eliminar la cuenta",
      },
      { status: 500 }
    );
  }
}
