import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { WILDRIFT_HOST } from "@/lib/domains";
import { sendCommunityBroadcast, sendDiscordWebhook } from "@/lib/notifications";
import {
  createTournament,
  deleteTournament,
  getRegisteredPlayers,
  getTournaments,
  updateTournament,
} from "@/lib/store";

export async function GET() {
  const tournaments = await getTournaments();
  return NextResponse.json({ tournaments });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const tournament = await createTournament({
      title: String(body.title),
      mode: body.mode,
      format_badge: String(body.format_badge || `${body.mode || "1v1"} · BO3 Fearless`),
      event_date: String(body.event_date),
      max_slots: Number(body.max_slots || 16),
      fee_clp: Number(body.fee_clp || 0),
      fee_usd: Number(body.fee_usd || 0),
      prize_pool: String(body.prize_pool || ""),
      rules: String(body.rules || ""),
      challonge_url: String(body.challonge_url || ""),
      status: body.status || "open",
    });

    let email_broadcast = null;
    if (body.notify_players) {
      const players = await getRegisteredPlayers(true);
      const wrUrl = `https://${WILDRIFT_HOST}/?espacio=torneos`;
      const feeText =
        tournament.fee_clp === 0 && tournament.fee_usd === 0
          ? "Gratis"
          : `$${tournament.fee_clp.toLocaleString("es-CL")} CLP / $${tournament.fee_usd} USD`;

      const [broadcast] = await Promise.all([
        sendCommunityBroadcast({
          subject: `Nuevo Torneo ${tournament.mode}: ${tournament.title} · The OG Nexus Vipers`,
          heading: tournament.title,
          badge: `Torneo Oficial · ${tournament.mode}`,
          bodyText:
            "Abrimos convocatoria para un nuevo torneo oficial de The OG Nexus Vipers. Revisa las reglas y solicita tu cupo en el Paso 1 antes de que se agoten.",
          details: [
            { label: "Modalidad / Formato", value: `${tournament.mode} · ${tournament.format_badge}` },
            { label: "Fecha (Chile)", value: tournament.event_date },
            { label: "Cupos", value: String(tournament.max_slots) },
            { label: "Inscripción", value: feeText },
            { label: "Premio", value: tournament.prize_pool },
          ],
          ctaLabel: "Ver torneo e inscribirme",
          ctaUrl: wrUrl,
          recipients: players.map((p) => ({ email: p.email || "", name: p.name })),
        }),
        sendDiscordWebhook(
          `Nuevo Torneo · ${tournament.title}`,
          `${tournament.mode} · ${tournament.format_badge}`,
          [
            { name: "Fecha", value: tournament.event_date, inline: true },
            { name: "Cupos", value: String(tournament.max_slots), inline: true },
            { name: "Inscripción", value: feeText, inline: true },
            { name: "Premio", value: tournament.prize_pool, inline: false },
            { name: "Web", value: wrUrl, inline: false },
          ],
          0x10b981
        ),
      ]);
      email_broadcast = broadcast;
    }

    return NextResponse.json({ tournament, email_broadcast }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando torneo" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Falta id" }, { status: 400 });
    }
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = String(body.title).trim();
    if (body.mode !== undefined) patch.mode = body.mode;
    if (body.format_badge !== undefined)
      patch.format_badge = String(body.format_badge).trim();
    if (body.event_date !== undefined)
      patch.event_date = String(body.event_date).trim();
    if (body.max_slots !== undefined) patch.max_slots = Number(body.max_slots);
    if (body.fee_clp !== undefined) patch.fee_clp = Number(body.fee_clp);
    if (body.fee_usd !== undefined) patch.fee_usd = Number(body.fee_usd);
    if (body.prize_pool !== undefined)
      patch.prize_pool = String(body.prize_pool).trim();
    if (body.rules !== undefined) patch.rules = String(body.rules).trim();
    if (body.challonge_url !== undefined)
      patch.challonge_url = String(body.challonge_url).trim();
    if (body.status !== undefined) patch.status = body.status;

    const tournament = await updateTournament(id, patch);
    if (!tournament) {
      return NextResponse.json(
        { error: "Torneo no encontrado" },
        { status: 404 }
      );
    }
    return NextResponse.json({ tournament });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error actualizando torneo" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  try {
    await deleteTournament(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
