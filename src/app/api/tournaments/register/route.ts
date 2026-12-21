import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { detectSiteHost, WILDRIFT_HOST } from "@/lib/domains";
import {
  buildPaymentAuthorizedEmail,
  buildPreRegistrationEmail,
  buildTournamentConfirmedEmail,
  sendConfirmationEmail,
  sendConfirmationEmailDetailed,
  sendDiscordWebhook,
} from "@/lib/notifications";
import {
  authorizeRegistrationPayment,
  createRegistration,
  deleteRegistration,
  getRegistrations,
  getSettings,
  getTournaments,
  updateRegistrationStatus,
} from "@/lib/store";
import { PaymentMethod, RegistrationStatus, TournamentPlayer } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const registrations = await getRegistrations();
  return NextResponse.json({ registrations });
}

function resolvePublicPaymentUrl(req: Request, token: string): string {
  const reqHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const hostInfo = detectSiteHost(reqHost);
  if (hostInfo.isLocalOrPreview) {
    const origin =
      req.headers.get("origin") ||
      (reqHost ? `http://${reqHost}` : "http://localhost:3000");
    return `${origin}/wild-rift/pago/${token}`;
  }
  return `https://${WILDRIFT_HOST}/pago/${token}`;
}

function isDeliverableEmail(email?: string): boolean {
  const clean = String(email || "").trim().toLowerCase();
  return Boolean(clean && clean.includes("@") && !clean.endsWith(".local"));
}

/**
 * PASO 1 (Pre-inscripción): "Quiero participar".
 * Solicita teléfono / WhatsApp y NO expone ni envía datos de pago hasta que
 * la administración autorice manualmente la pre-inscripción.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const tournament_id = String(body.tournament_id || "");
    const team_name = String(body.team_name || "").trim();
    const captain_email = String(body.captain_email || "").trim();
    const captain_discord = String(body.captain_discord || "").trim();
    const captain_phone = String(body.captain_phone || "").trim();
    const favorite_champion = String(body.favorite_champion || "").trim();
    const payment_method = (
      body.payment_method === "astropay" ? "astropay" : "chile_transfer"
    ) as PaymentMethod;
    const players = (body.players as TournamentPlayer[]) || [];
    const substitute = (body.substitute as TournamentPlayer | null) || null;

    const isAdminManual = Boolean(body.manual) && (await isAdminAuthenticated());

    if (
      !tournament_id ||
      players.length === 0 ||
      (!isAdminManual && (!captain_email || !captain_discord || !captain_phone))
    ) {
      return NextResponse.json(
        {
          error:
            "Completa correo, teléfono / WhatsApp, Discord, torneo y todos los Riot ID.",
        },
        { status: 400 }
      );
    }

    const phoneDigits = captain_phone.replace(/\D/g, "");
    if (!isAdminManual && phoneDigits.length < 7) {
      return NextResponse.json(
        {
          error:
            "Ingresa un número de teléfono o WhatsApp válido (mínimo 7 dígitos).",
        },
        { status: 400 }
      );
    }

    const tournaments = await getTournaments();
    const tourney = tournaments.find((t) => t.id === tournament_id);

    const registration = await createRegistration({
      tournament_id,
      team_name: team_name || players[0]?.riot_id || "Participante",
      captain_email: captain_email || "manual@nexusvipers.local",
      captain_discord: captain_discord || "Coordinado en Discord",
      captain_phone,
      favorite_champion,
      players,
      substitute,
      payment_method,
      payment_authorized: isAdminManual,
    });

    if (isAdminManual) {
      const targetStatus: RegistrationStatus =
        body.status === "approved" || body.status === "payment_submitted"
          ? body.status
          : "pre_registered";
      const updated = await updateRegistrationStatus(
        registration.id,
        targetStatus
      );
      return NextResponse.json(
        {
          registration: updated ?? {
            ...registration,
            status: targetStatus,
            tournament_title: tourney?.title ?? "Torneo",
          },
        },
        { status: 201 }
      );
    }

    await Promise.allSettled([
      sendDiscordWebhook(
        "Paso 1 · Nueva Pre-inscripción (Pendiente de autorización)",
        `Torneo: ${tourney?.title ?? tournament_id}`,
        [
          { name: "Equipo / Jugador", value: registration.team_name, inline: true },
          { name: "Discord", value: captain_discord, inline: true },
          { name: "Teléfono / WhatsApp", value: captain_phone, inline: true },
          {
            name: "Campeón Fav.",
            value: favorite_champion || "Sin elegir",
            inline: true,
          },
          {
            name: "Región / Medio",
            value:
              payment_method === "chile_transfer"
                ? "Chile (CLP)"
                : "Internacional (AstroPay USD)",
            inline: true,
          },
          {
            name: "Jugadores",
            value: players.map((p) => `${p.riot_id} (${p.role})`).join("\n"),
            inline: false,
          },
        ],
        0x4f46e5
      ),
      isDeliverableEmail(captain_email)
        ? sendConfirmationEmail({
            to: captain_email,
            subject: `Pre-inscripción recibida · ${tourney?.title ?? "The OG Nexus Vipers"}`,
            html: buildPreRegistrationEmail({
              tournamentTitle: tourney?.title ?? "Wild Rift Chile",
              mode: tourney?.mode ?? "1v1",
              teamName: registration.team_name,
              captainPhone: captain_phone,
              captainDiscord: captain_discord,
              players,
            }),
          })
        : Promise.resolve(false),
    ]);

    return NextResponse.json(
      {
        registration: {
          ...registration,
          tournament_title: tourney?.title ?? "Torneo",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Error procesando pre-inscripción",
      },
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

    // PASO 2: Autorizar pago y enviar datos privados + enlace para subir comprobante
    if (body.action === "authorize_payment") {
      const updated = await authorizeRegistrationPayment(id);
      if (!updated) {
        return NextResponse.json(
          { error: "Inscripción no encontrada" },
          { status: 404 }
        );
      }

      const [settings, tournaments] = await Promise.all([
        getSettings(),
        getTournaments(),
      ]);
      const tourney = tournaments.find((t) => t.id === updated.tournament_id);
      const paymentLink = resolvePublicPaymentUrl(req, updated.payment_token);
      const privatePaymentInfo =
        updated.payment_method === "chile_transfer"
          ? settings.chile_bank_info
          : settings.astropay_info;

      let email_sent = false;
      let email_error: string | undefined;
      if (!isDeliverableEmail(updated.captain_email)) {
        email_error = "Esta inscripción no tiene un correo real cargado.";
      } else {
        const mail = await sendConfirmationEmailDetailed({
          to: updated.captain_email,
          subject: `Pago autorizado · Datos para completar tu inscripción en ${tourney?.title ?? "The OG Nexus Vipers"}`,
          html: buildPaymentAuthorizedEmail({
            tournamentTitle:
              tourney?.title ?? updated.tournament_title ?? "Torneo Wild Rift",
            mode: tourney?.mode ?? "1v1",
            teamName: updated.team_name,
            paymentMethod: updated.payment_method,
            feeClp: tourney?.fee_clp ?? 0,
            feeUsd: tourney?.fee_usd ?? 0,
            privatePaymentInfo,
            paymentLink,
          }),
        });
        email_sent = mail.ok;
        email_error = mail.error;
      }

      // Nunca devolver datos bancarios/AstroPay en la respuesta JSON al navegador
      return NextResponse.json({
        registration: updated,
        email_sent,
        email_error,
        payment_url: paymentLink,
      });
    }

    const status = String(body.status ?? "") as RegistrationStatus;
    const allowed: RegistrationStatus[] = [
      "pre_registered",
      "payment_submitted",
      "approved",
      "rejected",
    ];
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    const updated = await updateRegistrationStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inscripción no encontrada" },
        { status: 404 }
      );
    }

    let email_sent = false;
    let email_error: string | undefined;
    if (status === "approved") {
      if (!isDeliverableEmail(updated.captain_email)) {
        email_error = "Esta inscripción no tiene un correo real cargado.";
      } else {
        const [settings, tournaments] = await Promise.all([
          getSettings(),
          getTournaments(),
        ]);
        const tourney = tournaments.find((t) => t.id === updated.tournament_id);

        const mail = await sendConfirmationEmailDetailed({
          to: updated.captain_email,
          subject: `¡Inscripción Oficial Confirmada! · ${tourney?.title ?? "The OG Nexus Vipers"}`,
          html: buildTournamentConfirmedEmail({
            tournamentTitle:
              tourney?.title ?? updated.tournament_title ?? "Torneo Wild Rift",
            mode: tourney?.mode ?? "1v1",
            formatBadge: tourney?.format_badge,
            eventDate: tourney?.event_date,
            teamName: updated.team_name,
            players: updated.players,
            discordUrl: settings.discord_url,
            whatsappUrl: settings.community_whatsapp_url,
            challongeUrl: tourney?.challonge_url,
          }),
        });
        email_sent = mail.ok;
        email_error = mail.error;
      }
    }

    return NextResponse.json({ registration: updated, email_sent, email_error });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Error actualizando inscripción",
      },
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
    await deleteRegistration(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
