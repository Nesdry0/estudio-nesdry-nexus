import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { detectSiteHost } from "@/lib/domains";
import { sendConfirmationEmail, sendDiscordWebhook } from "@/lib/notifications";
import {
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

/**
 * PASO 1 (Doble Validación): Pre-inscripción ("Quiero participar").
 * No solicita ni expone datos bancarios en el formulario público;
 * envía el enlace privado del Paso 2 + datos de pago por correo al participante.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const tournament_id = String(body.tournament_id || "");
    const team_name = String(body.team_name || "");
    const captain_email = String(body.captain_email || "");
    const captain_discord = String(body.captain_discord || "");
    const favorite_champion = String(body.favorite_champion || "");
    const payment_method = (
      body.payment_method === "astropay" ? "astropay" : "chile_transfer"
    ) as PaymentMethod;
    const players = (body.players as TournamentPlayer[]) || [];
    const substitute = (body.substitute as TournamentPlayer | null) || null;

    const isAdminManual = Boolean(body.manual) && (await isAdminAuthenticated());

    if (!tournament_id || players.length === 0 || (!isAdminManual && (!captain_email || !captain_discord))) {
      return NextResponse.json(
        { error: "Completa correo, Discord, torneo y todos los Riot ID." },
        { status: 400 }
      );
    }

    const [tournaments, settings] = await Promise.all([
      getTournaments(),
      getSettings(),
    ]);
    const tourney = tournaments.find((t) => t.id === tournament_id);

    const registration = await createRegistration({
      tournament_id,
      team_name: team_name || players[0]?.riot_id || "Participante",
      captain_email: captain_email || "manual@nexusvipers.local",
      captain_discord: captain_discord || "Coordinado en Discord",
      favorite_champion,
      players,
      substitute,
      payment_method,
    });

    if (isAdminManual) {
      const targetStatus: RegistrationStatus =
        body.status === "approved" || body.status === "payment_submitted"
          ? body.status
          : "approved";
      const updated = await updateRegistrationStatus(registration.id, targetStatus);
      return NextResponse.json(
        {
          registration: updated ?? { ...registration, status: targetStatus },
          payment_url: `/wild-rift/pago/${registration.payment_token}`,
        },
        { status: 201 }
      );
    }

    const reqHost =
      req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    const hostInfo = detectSiteHost(reqHost);
    const origin =
      req.headers.get("origin") ||
      (reqHost ? `https://${reqHost}` : process.env.NEXT_PUBLIC_SITE_URL) ||
      "http://localhost:3000";
    const paymentPath = hostInfo.isWildRiftHost
      ? `/pago/${registration.payment_token}`
      : `/wild-rift/pago/${registration.payment_token}`;
    const paymentLink = `${origin}${paymentPath}`;
    const privatePaymentInfo =
      payment_method === "chile_transfer"
        ? settings.chile_bank_info
        : settings.astropay_info;

    await Promise.allSettled([
      sendDiscordWebhook(
        "Paso 1 · Nueva Solicitud de Participación · Nexus Vipers",
        `Torneo: ${tourney?.title ?? tournament_id}`,
        [
          { name: "Equipo / Jugador", value: registration.team_name, inline: true },
          { name: "Discord", value: captain_discord, inline: true },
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
      sendConfirmationEmail({
        to: captain_email,
        subject: `Paso 2 · Completa tu inscripción en ${tourney?.title ?? "The OG Nexus Vipers"}`,
        html: `
          <div style="font-family:sans-serif;max-width:580px;margin:auto;padding:24px;background:#0D131D;color:#F8FAFC;border-radius:16px;">
            <h2 style="color:#10B981;">¡Recibimos tu solicitud (Paso 1 de 2)!</h2>
            <p><strong>Torneo:</strong> ${tourney?.title ?? "Wild Rift Chile"}</p>
            <p><strong>Equipo / Participante:</strong> ${registration.team_name}</p>
            <hr style="border-color:#1E293B;margin:16px 0;" />
            <h3 style="color:#38BDF8;">Datos privados para realizar tu aporte (Paso 2):</h3>
            <p><strong>Monto:</strong> ${
              payment_method === "chile_transfer"
                ? `$${tourney?.fee_clp.toLocaleString("es-CL") ?? ""} CLP`
                : `$${tourney?.fee_usd ?? ""} USD`
            }</p>
            <p style="background:#070B10;padding:12px;border-radius:10px;border:1px solid #334155;">${privatePaymentInfo}</p>
            <p style="margin-top:16px;">Cuando tengas tu comprobante, súbelo en tu enlace privado de validación:</p>
            <p><a href="${paymentLink}" style="display:inline-block;background:#10B981;color:#052e16;font-weight:bold;padding:12px 20px;border-radius:999px;text-decoration:none;">Validar mi pago (Paso 2)</a></p>
          </div>
        `,
      }),
    ]);

    return NextResponse.json(
      {
        registration,
        payment_url: paymentPath,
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
    const status = String(body.status ?? "") as RegistrationStatus;
    const allowed: RegistrationStatus[] = [
      "pre_registered",
      "payment_submitted",
      "approved",
      "rejected",
    ];
    if (!id || !allowed.includes(status)) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    const updated = await updateRegistrationStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inscripción no encontrada" },
        { status: 404 }
      );
    }

    if (
      status === "approved" &&
      updated.captain_email.includes("@") &&
      !updated.captain_email.endsWith(".local")
    ) {
      await sendConfirmationEmail({
        to: updated.captain_email,
        subject: "¡Pago aprobado y cupo oficial confirmado! · The OG Nexus Vipers",
        html: `
        <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#0D131D;color:#F8FAFC;border-radius:16px;">
          <h2 style="color:#10B981;">¡Cupo confirmado en The OG Nexus Vipers!</h2>
          <p>Aprobamos tu comprobante para <strong>${updated.team_name}</strong>.</p>
          <p>Conéctate en nuestro Discord 15 minutos antes del inicio para el check-in oficial.</p>
        </div>
      `,
      });
    }

    return NextResponse.json({ registration: updated });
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
