import { Resend } from "resend";

interface DiscordField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface BroadcastResult {
  sent: number;
  total: number;
  warning?: string;
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendDiscordWebhook(
  title: string,
  description: string,
  fields: DiscordField[],
  color = 0x43389c
): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [
          {
            title,
            description,
            color,
            fields: fields.slice(0, 10),
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch (err) {
    console.warn("[Discord Webhook] Error enviando notificación:", err);
  }
}

export async function sendConfirmationEmailDetailed(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "The OG Nexus Vipers <onboarding@resend.dev>";

  if (!apiKey) {
    return { ok: false, error: "Falta RESEND_API_KEY en Vercel." };
  }
  if (!params.to) {
    return { ok: false, error: "El participante no tiene correo registrado." };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (error) {
      console.warn("[Resend] Error enviando correo:", error);
      return {
        ok: false,
        error: `${error.message || "Error de Resend"} (remitente: ${from})`,
      };
    }
    return { ok: true };
  } catch (err) {
    console.warn("[Resend] Error enviando correo:", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Error inesperado en Resend",
    };
  }
}

export async function sendConfirmationEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const res = await sendConfirmationEmailDetailed(params);
  return res.ok;
}

export function buildPreRegistrationEmail(params: {
  tournamentTitle: string;
  mode: string;
  teamName: string;
  captainPhone: string;
  captainDiscord: string;
  players: Array<{ riot_id: string; role: string }>;
}): string {
  const rosterHtml = params.players
    .map(
      (p) =>
        `<li style="padding:4px 0;color:#E2E8F0;font-size:13px;"><strong>${escapeHtml(p.riot_id)}</strong> <span style="color:#94A3B8;">(${escapeHtml(p.role)})</span></li>`
    )
    .join("");

  return `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:580px;margin:auto;background:#090D14;color:#F8FAFC;border-radius:20px;overflow:hidden;border:1px solid #334155;">
      <div style="background:linear-gradient(135deg,#064E3B,#0F172A 65%,#312E81);padding:26px 28px;border-bottom:1px solid #1E293B;">
        <span style="display:inline-block;background:#34D39926;color:#34D399;border:1px solid #34D39966;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;padding:4px 12px;border-radius:999px;">
          Paso 1 · Pre-inscripción recibida
        </span>
        <h1 style="margin:14px 0 6px;font-size:22px;line-height:1.25;color:#FFFFFF;">
          ¡Recibimos tu pre-inscripción en The OG Nexus Vipers!
        </h1>
        <p style="margin:0;color:#CBD5E1;font-size:13px;">
          Tu solicitud quedó registrada y está en revisión por el staff.
        </p>
      </div>
      <div style="padding:24px 28px;">
        <table style="width:100%;border-collapse:collapse;background:#0F172A;border:1px solid #1E293B;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="padding:10px 14px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;width:38%;"><strong>Torneo</strong></td>
            <td style="padding:10px 14px;color:#F8FAFC;font-size:13px;border-bottom:1px solid #1E293B;">${escapeHtml(params.tournamentTitle)} (${escapeHtml(params.mode)})</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>Equipo / Jugador</strong></td>
            <td style="padding:10px 14px;color:#F8FAFC;font-size:13px;border-bottom:1px solid #1E293B;">${escapeHtml(params.teamName)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>Discord</strong></td>
            <td style="padding:10px 14px;color:#F8FAFC;font-size:13px;border-bottom:1px solid #1E293B;">${escapeHtml(params.captainDiscord)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#94A3B8;font-size:12px;"><strong>Teléfono / WhatsApp</strong></td>
            <td style="padding:10px 14px;color:#F8FAFC;font-size:13px;">${escapeHtml(params.captainPhone)}</td>
          </tr>
        </table>

        <div style="margin:18px 0;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#34D399;">
            Jugadores registrados
          </p>
          <ul style="margin:0;padding-left:18px;">${rosterHtml}</ul>
        </div>

        <div style="background:#0F172A;border:1px solid #38BDF844;border-radius:14px;padding:14px 16px;font-size:13px;color:#CBD5E1;line-height:1.55;">
          <strong style="color:#38BDF8;">¿Qué sigue ahora?</strong><br />
          Nuestro equipo revisará tus datos. Apenas autoricemos tu cupo, recibirás un segundo correo con los <strong>datos privados de pago</strong> y tu enlace personal para subir el comprobante. No realices ninguna transferencia antes de recibir ese correo.
        </div>

        <p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #1E293B;font-size:11px;color:#64748B;">
          The OG Nexus Vipers · Comunidad de Wild Rift Chile
        </p>
      </div>
    </div>
  `;
}

export function buildPaymentAuthorizedEmail(params: {
  tournamentTitle: string;
  mode: string;
  teamName: string;
  paymentMethod: "chile_transfer" | "astropay";
  feeClp: number;
  feeUsd: number;
  privatePaymentInfo: string;
  paymentLink: string;
}): string {
  const isChile = params.paymentMethod === "chile_transfer";
  const amountText = isChile
    ? params.feeClp > 0
      ? `$${params.feeClp.toLocaleString("es-CL")} CLP`
      : "Inscripción gratuita ($0 CLP)"
    : params.feeUsd > 0
      ? `$${params.feeUsd} USD`
      : "Inscripción gratuita ($0 USD)";

  const paymentBox = params.privatePaymentInfo.trim()
    ? `<pre style="margin:8px 0 0;white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.6;color:#F8FAFC;background:#070B10;padding:14px;border-radius:12px;border:1px solid #334155;">${escapeHtml(params.privatePaymentInfo.trim())}</pre>`
    : `<p style="margin:8px 0 0;font-size:13px;color:#CBD5E1;">Los datos de pago están disponibles dentro de tu enlace privado de validación.</p>`;

  return `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:580px;margin:auto;background:#090D14;color:#F8FAFC;border-radius:20px;overflow:hidden;border:1px solid #10B98155;">
      <div style="background:linear-gradient(135deg,#065F46,#0E7490 60%,#1E1B4B);padding:26px 28px;border-bottom:1px solid #1E293B;">
        <span style="display:inline-block;background:#FFFFFF22;color:#ECFDF5;border:1px solid #FFFFFF44;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;padding:4px 12px;border-radius:999px;">
          Paso 2 · Pago autorizado
        </span>
        <h1 style="margin:14px 0 6px;font-size:22px;line-height:1.25;color:#FFFFFF;">
          ¡Tu cupo está autorizado para transferencia!
        </h1>
        <p style="margin:0;color:#E2E8F0;font-size:13px;">
          Hola <strong>${escapeHtml(params.teamName)}</strong>, ya puedes completar tu inscripción en <strong>${escapeHtml(params.tournamentTitle)}</strong> (${escapeHtml(params.mode)}).
        </p>
      </div>
      <div style="padding:24px 28px;">
        <div style="background:#0F172A;border:1px solid #10B98144;border-radius:14px;padding:16px;">
          <p style="margin:0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#34D399;">
            ${isChile ? "Transferencia Bancaria Chile" : "AstroPay Internacional"}
          </p>
          <p style="margin:6px 0 10px;font-size:20px;font-weight:800;color:#FFFFFF;">
            ${escapeHtml(amountText)}
          </p>
          ${paymentBox}
        </div>

        <p style="margin:18px 0 14px;font-size:13px;color:#CBD5E1;line-height:1.6;">
          Cuando realices la transferencia, sube la captura o PDF del comprobante usando tu enlace privado. Una vez que verifiquemos el pago, recibirás tu correo oficial de inscripción confirmada.
        </p>

        <p style="margin:20px 0;">
          <a href="${escapeHtml(params.paymentLink)}" style="display:inline-block;background:linear-gradient(90deg,#10B981,#06B6D4);color:#042F2E;font-weight:800;font-size:14px;padding:13px 26px;border-radius:999px;text-decoration:none;">
            Subir comprobante de transferencia →
          </a>
        </p>

        <p style="margin:16px 0 0;padding-top:14px;border-top:1px solid #1E293B;font-size:11px;color:#64748B;">
          Este enlace es personal y privado para tu equipo. No lo compartas públicamente.<br />
          The OG Nexus Vipers · Wild Rift Chile
        </p>
      </div>
    </div>
  `;
}

export function buildTournamentConfirmedEmail(params: {
  tournamentTitle: string;
  mode: string;
  formatBadge?: string;
  eventDate?: string;
  teamName: string;
  players: Array<{ riot_id: string; role: string }>;
  discordUrl?: string;
  whatsappUrl?: string;
  challongeUrl?: string;
}): string {
  const rosterHtml = params.players
    .map(
      (p) =>
        `<span style="display:inline-block;margin:3px 6px 3px 0;padding:4px 10px;border-radius:999px;background:#10B98122;border:1px solid #10B98155;color:#A7F3D0;font-size:12px;font-weight:600;">${escapeHtml(p.riot_id)} · ${escapeHtml(p.role)}</span>`
    )
    .join("");

  const buttons: string[] = [];
  if (params.discordUrl) {
    buttons.push(
      `<a href="${escapeHtml(params.discordUrl)}" style="display:inline-block;margin:4px 8px 4px 0;background:#4F46E5;color:#FFFFFF;font-weight:700;font-size:13px;padding:11px 20px;border-radius:999px;text-decoration:none;">Entrar a Discord Oficial</a>`
    );
  }
  if (params.whatsappUrl) {
    buttons.push(
      `<a href="${escapeHtml(params.whatsappUrl)}" style="display:inline-block;margin:4px 8px 4px 0;background:#10B981;color:#052E16;font-weight:800;font-size:13px;padding:11px 20px;border-radius:999px;text-decoration:none;">Grupo WhatsApp Comunidad</a>`
    );
  }
  if (params.challongeUrl) {
    buttons.push(
      `<a href="${escapeHtml(params.challongeUrl)}" style="display:inline-block;margin:4px 8px 4px 0;background:#0F172A;color:#FDE68A;border:1px solid #F59E0B66;font-weight:700;font-size:13px;padding:11px 20px;border-radius:999px;text-decoration:none;">Ver llaves Challonge ↗</a>`
    );
  }

  return `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;margin:auto;background:#070B10;color:#F8FAFC;border-radius:22px;overflow:hidden;border:1px solid #10B98166;">
      <div style="background:linear-gradient(135deg,#047857 0%,#065F46 40%,#312E81 85%,#78350F 100%);padding:32px 28px;text-align:center;">
        <span style="display:inline-block;background:#FDE68A;color:#451A03;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;padding:5px 14px;border-radius:999px;">
          ✓ Inscripción Oficial Confirmada
        </span>
        <h1 style="margin:16px 0 6px;font-size:26px;line-height:1.2;color:#FFFFFF;">
          ¡Nos vemos en la Grieta, ${escapeHtml(params.teamName)}!
        </h1>
        <p style="margin:0;color:#D1FAE5;font-size:14px;">
          Verificamos tu transferencia correctamente. Tu cupo ya está asegurado en <strong>The OG Nexus Vipers</strong>.
        </p>
      </div>

      <div style="padding:26px 28px;">
        <div style="background:#0F172A;border:1px solid #1E293B;border-radius:16px;overflow:hidden;">
          <div style="background:#10B9811A;padding:10px 16px;border-bottom:1px solid #1E293B;">
            <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#34D399;">
              Ticket Oficial del Torneo
            </span>
          </div>
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 16px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;width:36%;"><strong>Torneo</strong></td>
              <td style="padding:10px 16px;color:#FFFFFF;font-size:14px;font-weight:700;border-bottom:1px solid #1E293B;">${escapeHtml(params.tournamentTitle)}</td>
            </tr>
            <tr>
              <td style="padding:10px 16px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>Modalidad / Formato</strong></td>
              <td style="padding:10px 16px;color:#E2E8F0;font-size:13px;border-bottom:1px solid #1E293B;">${escapeHtml(params.mode)}${params.formatBadge ? ` · ${escapeHtml(params.formatBadge)}` : ""}</td>
            </tr>
            <tr>
              <td style="padding:10px 16px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>Fecha / Hora Chile</strong></td>
              <td style="padding:10px 16px;color:#FDE68A;font-size:13px;font-weight:600;border-bottom:1px solid #1E293B;">${escapeHtml(params.eventDate || "Por confirmar en Discord")}</td>
            </tr>
            <tr>
              <td style="padding:10px 16px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>Equipo / Participante</strong></td>
              <td style="padding:10px 16px;color:#FFFFFF;font-size:13px;font-weight:700;border-bottom:1px solid #1E293B;">${escapeHtml(params.teamName)}</td>
            </tr>
            <tr>
              <td style="padding:10px 16px;color:#94A3B8;font-size:12px;vertical-align:top;"><strong>Alineación</strong></td>
              <td style="padding:10px 16px;">${rosterHtml}</td>
            </tr>
          </table>
        </div>

        <div style="margin:18px 0;background:#1E1B4B66;border:1px solid #6366F155;border-radius:14px;padding:14px 16px;font-size:13px;color:#E0E7FF;line-height:1.55;">
          <strong>⏰ Recordatorio de Check-in:</strong> Conéctate a nuestro Discord <strong>15 minutos antes</strong> del inicio del torneo para confirmar asistencia y recibir la sala personalizada.
        </div>

        ${buttons.length > 0 ? `<div style="margin:20px 0 10px;text-align:center;">${buttons.join("")}</div>` : ""}

        <p style="margin:22px 0 0;padding-top:14px;border-top:1px solid #1E293B;text-align:center;font-size:11px;color:#64748B;">
          Más que una comunidad, somos una familia · The OG Nexus Vipers<br />
          Wild Rift Chile · Organizado por Nesdry, Paolo & Stiward
        </p>
      </div>
    </div>
  `;
}

export async function sendCommunityBroadcast(params: {
  subject: string;
  heading: string;
  badge: string;
  bodyText: string;
  details?: Array<{ label: string; value: string }>;
  ctaLabel: string;
  ctaUrl: string;
  recipients: Array<{ email: string; name?: string }>;
}): Promise<BroadcastResult> {
  const uniqueMap = new Map<string, string>();
  for (const r of params.recipients) {
    const email = String(r.email || "").trim().toLowerCase();
    if (email && email.includes("@") && !email.endsWith(".local")) {
      if (!uniqueMap.has(email)) {
        uniqueMap.set(email, String(r.name || "Invocador").trim());
      }
    }
  }

  const list = Array.from(uniqueMap.entries());
  const total = list.length;
  if (total === 0) {
    return { sent: 0, total: 0 };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      sent: 0,
      total,
      warning: "Falta RESEND_API_KEY en Vercel para enviar correos.",
    };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "The OG Nexus Vipers <onboarding@resend.dev>";

  const detailsHtml =
    params.details && params.details.length > 0
      ? `<table style="width:100%;border-collapse:collapse;margin:16px 0;background:#070B10;border:1px solid #1E293B;border-radius:12px;">
          ${params.details
            .map(
              (d) => `<tr>
                <td style="padding:8px 14px;color:#94A3B8;font-size:12px;border-bottom:1px solid #1E293B;"><strong>${escapeHtml(d.label)}</strong></td>
                <td style="padding:8px 14px;color:#F8FAFC;font-size:13px;border-bottom:1px solid #1E293B;">${escapeHtml(d.value)}</td>
              </tr>`
            )
            .join("")}
        </table>`
      : "";

  const htmlFor = (name: string) => `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:580px;margin:auto;padding:28px;background:#0D131D;color:#F8FAFC;border-radius:18px;border:1px solid #10B98140;">
      <span style="display:inline-block;background:#10B98122;color:#34D399;border:1px solid #10B98155;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;padding:4px 10px;border-radius:999px;">
        ${escapeHtml(params.badge)}
      </span>
      <h2 style="margin:14px 0 8px;color:#FFFFFF;font-size:22px;line-height:1.25;">
        ${escapeHtml(params.heading)}
      </h2>
      <p style="margin:0 0 12px;color:#CBD5E1;font-size:14px;">
        Hola ${escapeHtml(name)},
      </p>
      <p style="margin:0 0 14px;color:#E2E8F0;font-size:14px;line-height:1.6;white-space:pre-line;">
        ${escapeHtml(params.bodyText)}
      </p>
      ${detailsHtml}
      <p style="margin:22px 0 12px;">
        <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background:#10B981;color:#052E16;font-weight:800;font-size:14px;padding:12px 24px;border-radius:999px;text-decoration:none;">
          ${escapeHtml(params.ctaLabel)}
        </a>
      </p>
      <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #1E293B;font-size:11px;color:#64748B;">
        Recibes este aviso porque tienes una cuenta registrada en The OG Nexus Vipers (Wild Rift Chile).
      </p>
    </div>
  `;

  try {
    const resend = new Resend(apiKey);
    let sent = 0;

    for (let i = 0; i < list.length; i += 100) {
      const chunk = list.slice(i, i + 100);
      const { error } = await resend.batch.send(
        chunk.map(([email, name]) => ({
          from,
          to: email,
          subject: params.subject,
          html: htmlFor(name),
        }))
      );
      if (error) {
        console.warn("[Resend Batch] Error:", error);
        return {
          sent,
          total,
          warning:
            "Verifica nesdryosorio.dev en Resend y actualiza RESEND_FROM_EMAIL en Vercel para enviar correos a todos los jugadores.",
        };
      }
      sent += chunk.length;
    }

    return { sent, total };
  } catch (err) {
    console.warn("[Resend Batch] Excepción:", err);
    return {
      sent: 0,
      total,
      warning:
        "Verifica nesdryosorio.dev en Resend y actualiza RESEND_FROM_EMAIL en Vercel para enviar correos a todos los jugadores.",
    };
  }
}
