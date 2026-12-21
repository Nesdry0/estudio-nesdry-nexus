import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { WILDRIFT_HOST } from "@/lib/domains";
import { sendCommunityBroadcast } from "@/lib/notifications";
import {
  createCommunityGiveaway,
  deleteCommunityGiveaway,
  drawCommunityGiveawayWinner,
  getCommunityGiveaways,
  getRegisteredPlayers,
  getUserById,
  joinCommunityGiveaway,
  updateCommunityGiveaway,
  updateCommunityGiveawayStatus,
  updateUserProfile,
} from "@/lib/store";
import { getAuthenticatedUserSession } from "@/lib/user-auth";

export async function GET() {
  const [giveaways, isAdmin, session] = await Promise.all([
    getCommunityGiveaways(),
    isAdminAuthenticated(),
    getAuthenticatedUserSession(),
  ]);

  if (isAdmin) {
    return NextResponse.json({ giveaways });
  }

  const publicGiveaways = giveaways.map((g) => ({
    id: g.id,
    title: g.title,
    prize: g.prize,
    description: g.description,
    ends_at: g.ends_at,
    requirements: g.requirements,
    status: g.status,
    entries_count: g.entries.length,
    joined: Boolean(
      session && g.entries.some((e) => e.user_id === session.userId)
    ),
    participants: g.entries.map((e) => ({
      user_name: e.user_name,
      riot_id: e.riot_id,
    })),
    winner: g.winner
      ? {
          user_name: g.winner.user_name,
          riot_id: g.winner.riot_id,
        }
      : null,
    created_at: g.created_at,
  }));

  return NextResponse.json({ giveaways: publicGiveaways });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const prize = String(body.prize ?? "").trim();
    const description = String(body.description ?? "").trim();
    const ends_at = String(body.ends_at ?? "").trim() || "Por definir";
    const requirements = String(body.requirements ?? "").trim();

    if (!title || !prize || !description) {
      return NextResponse.json(
        { error: "Título, premio y descripción son obligatorios" },
        { status: 400 }
      );
    }

    const giveaway = await createCommunityGiveaway({
      title: title.slice(0, 140),
      prize: prize.slice(0, 180),
      description: description.slice(0, 1200),
      ends_at: ends_at.slice(0, 80),
      requirements: requirements.slice(0, 300),
    });

    let email_broadcast = null;
    if (body.notify_players) {
      const players = await getRegisteredPlayers(true);
      email_broadcast = await sendCommunityBroadcast({
        subject: `Nuevo Sorteo: ${giveaway.title} · The OG Nexus Vipers`,
        heading: giveaway.title,
        badge: "Sorteo Exclusivo",
        bodyText: giveaway.description,
        details: [
          { label: "Premio", value: giveaway.prize },
          { label: "Cierre", value: giveaway.ends_at },
          ...(giveaway.requirements
            ? [{ label: "Requisitos", value: giveaway.requirements }]
            : []),
        ],
        ctaLabel: "Participar en el sorteo",
        ctaUrl: `https://${WILDRIFT_HOST}/cuenta`,
        recipients: players.map((p) => ({ email: p.email || "", name: p.name })),
      });
    }

    return NextResponse.json({ giveaway, email_broadcast }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando sorteo" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const action = String(body.action ?? "");
    const id = String(body.id ?? "").trim();

    if (!id) {
      return NextResponse.json({ error: "Falta id del sorteo" }, { status: 400 });
    }

    if (action === "join") {
      const session = await getAuthenticatedUserSession();
      if (!session) {
        return NextResponse.json(
          { error: "Inicia sesión con tu cuenta de jugador para participar" },
          { status: 401 }
        );
      }

      const user = await getUserById(session.userId);
      if (!user) {
        return NextResponse.json(
          { error: "Usuario no encontrado" },
          { status: 404 }
        );
      }

      const incomingRiotId = String(body.riot_id ?? "").trim();
      const incomingDiscord = String(body.discord ?? "").trim();
      const riotId = incomingRiotId || (user.riot_id || "").trim();
      const discord = incomingDiscord || (user.discord || "").trim();

      if (!riotId || !riotId.includes("#")) {
        return NextResponse.json(
          {
            error:
              "Necesitas un Riot ID válido (ej. Jugador#LAS) para participar en los sorteos.",
          },
          { status: 400 }
        );
      }

      if (
        (incomingRiotId && incomingRiotId !== user.riot_id) ||
        (incomingDiscord && incomingDiscord !== user.discord)
      ) {
        await updateUserProfile(user.id, {
          riot_id: riotId,
          discord,
        });
      }

      const { giveaway, alreadyJoined } = await joinCommunityGiveaway(id, {
        user_id: user.id,
        user_name: user.name,
        riot_id: riotId,
        discord,
        joined_at: new Date().toISOString(),
      });

      if (!giveaway) {
        return NextResponse.json(
          { error: "Este sorteo no existe o ya cerró inscripciones" },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        joined: true,
        alreadyJoined,
        entries_count: giveaway.entries.length,
      });
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    if (action === "draw") {
      const giveaway = await drawCommunityGiveawayWinner(id);
      if (!giveaway) {
        return NextResponse.json(
          { error: "Necesitas al menos 1 participante para sortear" },
          { status: 400 }
        );
      }
      return NextResponse.json({ giveaway, winner: giveaway.winner });
    }

    if (action === "status") {
      const status = body.status === "closed" ? "closed" : "open";
      const giveaway = await updateCommunityGiveawayStatus(id, status);
      if (!giveaway) {
        return NextResponse.json(
          { error: "Sorteo no encontrado" },
          { status: 404 }
        );
      }
      return NextResponse.json({ giveaway });
    }

    if (action === "edit") {
      const title = String(body.title ?? "").trim();
      const prize = String(body.prize ?? "").trim();
      const description = String(body.description ?? "").trim();
      if (!title || !prize || !description) {
        return NextResponse.json(
          { error: "Título, premio y descripción son obligatorios" },
          { status: 400 }
        );
      }
      const giveaway = await updateCommunityGiveaway(id, {
        title: title.slice(0, 140),
        prize: prize.slice(0, 180),
        description: description.slice(0, 1200),
        ends_at: (String(body.ends_at ?? "").trim() || "Por definir").slice(0, 80),
        requirements: String(body.requirements ?? "").trim().slice(0, 300),
      });
      if (!giveaway) {
        return NextResponse.json(
          { error: "Sorteo no encontrado" },
          { status: 404 }
        );
      }
      return NextResponse.json({ giveaway });
    }

    if (action === "clear_winner") {
      const giveaway = await updateCommunityGiveaway(id, {
        winner: null,
        ...(body.reopen !== false ? { status: "open" } : {}),
      });
      if (!giveaway) {
        return NextResponse.json(
          { error: "Sorteo no encontrado" },
          { status: 404 }
        );
      }
      return NextResponse.json({ giveaway });
    }

    if (action === "remove_entry") {
      const entryUserId = String(body.entry_user_id ?? "").trim();
      if (!entryUserId) {
        return NextResponse.json(
          { error: "Falta entry_user_id" },
          { status: 400 }
        );
      }
      const all = await getCommunityGiveaways();
      const target = all.find((g) => g.id === id);
      if (!target) {
        return NextResponse.json(
          { error: "Sorteo no encontrado" },
          { status: 404 }
        );
      }
      const nextEntries = target.entries.filter(
        (e) => e.user_id !== entryUserId
      );
      const giveaway = await updateCommunityGiveaway(id, {
        entries: nextEntries,
      });
      return NextResponse.json({ giveaway });
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Error procesando actualización del sorteo",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }

  try {

    await deleteCommunityGiveaway(id);

    return NextResponse.json({ ok: true });

  } catch (err) {

    return NextResponse.json(

      { error: err instanceof Error ? err.message : "No se pudo eliminar" },

      { status: 500 }

    );

  }
}
