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

export async function sendConfirmationEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "The OG Nexus Vipers <onboarding@resend.dev>";

  if (!apiKey || !params.to) {
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    return true;
  } catch (err) {
    console.warn("[Resend] Error enviando correo:", err);
    return false;
  }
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
