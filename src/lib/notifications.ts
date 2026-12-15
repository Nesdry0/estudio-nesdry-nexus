import { Resend } from "resend";

interface DiscordField {
  name: string;
  value: string;
  inline?: boolean;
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
    "Nesdry Studio & Nexus Vipers <onboarding@resend.dev>";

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
