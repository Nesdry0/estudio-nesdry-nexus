import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  sendConfirmationEmailDetailed,
  sendDiscordWebhook,
} from "@/lib/notifications";
import {
  createTicket,
  deleteTicket,
  getPublicSettings,
  getTickets,
  updateTicketStatus,
} from "@/lib/store";
import { SupportTicket } from "@/lib/types";

const ALLOWED_ORIGINS: SupportTicket["origin"][] = [
  "servicios",
  "wild-rift",
  "general",
  "sponsor",
];

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const tickets = await getTickets();
  if (session.role === "owner") {
    return NextResponse.json({ tickets });
  }
  return NextResponse.json({
    tickets: tickets.filter(
      (t) => t.origin === "wild-rift" || t.origin === "sponsor"
    ),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const subject = String(body.subject || "").trim().slice(0, 180);
    const message = String(body.message || "").trim().slice(0, 2000);
    const rawOrigin = String(body.origin || "general").trim();
    const origin: SupportTicket["origin"] = ALLOWED_ORIGINS.includes(
      rawOrigin as SupportTicket["origin"]
    )
      ? (rawOrigin as SupportTicket["origin"])
      : "general";

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Completa todos los campos del ticket de soporte." },
        { status: 400 }
      );
    }

    if (!email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido para poder responderte." },
        { status: 400 }
      );
    }

    const [ticket, settings] = await Promise.all([
      createTicket({
        origin,
        name,
        email,
        subject,
        message,
      }),
      getPublicSettings().catch(() => null),
    ]);

    const ownerEmail = settings?.contact_email?.trim() || "";
    const emailPromises = [
      sendDiscordWebhook(
        `Nuevo Ticket de Soporte (${ticket.origin})`,
        ticket.subject,
        [
          { name: "Remitente", value: ticket.name, inline: true },
          { name: "Correo", value: ticket.email, inline: true },
          {
            name: "Mensaje",
            value: ticket.message.slice(0, 500),
            inline: false,
          },
        ],
        ticket.origin === "sponsor" ? 0xf59e0b : 0x06b6d4
      ),
      sendConfirmationEmailDetailed({
        to: ticket.email,
        subject: `Ticket recibido: ${ticket.subject}`,
        html: `
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:auto;padding:24px;background:#FAF8F3;color:#17152E;border-radius:16px;border:1px solid #43389C25;">
            <span style="display:inline-block;background:#43389C1A;color:#43389C;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">
              Soporte · ${escapeHtml(ticket.origin)}
            </span>
            <h2 style="color:#0D0B21;margin:12px 0 8px;">Recibimos tu mensaje, ${escapeHtml(ticket.name)}</h2>
            <p style="margin:6px 0;font-size:14px;"><strong>Asunto:</strong> ${escapeHtml(ticket.subject)}</p>
            <p style="margin:12px 0;padding:12px;background:#FFFFFF;border-radius:10px;border:1px solid #E2E8F0;font-size:13px;white-space:pre-line;">${escapeHtml(ticket.message)}</p>
            <p style="font-size:13px;color:#4D496E;">Revisaremos tu caso y te responderemos directamente a este correo.</p>
          </div>
        `,
      }),
      ownerEmail && ownerEmail.includes("@") && ownerEmail.toLowerCase() !== ticket.email.toLowerCase()
        ? sendConfirmationEmailDetailed({
            to: ownerEmail,
            subject: `[Nuevo Soporte · ${ticket.origin}] ${ticket.subject}`,
            html: `
              <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:auto;padding:24px;background:#0D0B21;color:#FAF8F3;border-radius:16px;">
                <h2 style="color:#DFC793;margin:0 0 10px;">Nuevo ticket de soporte en tu web</h2>
                <p style="margin:4px 0;font-size:13px;"><strong>Origen:</strong> ${escapeHtml(ticket.origin)}</p>
                <p style="margin:4px 0;font-size:13px;"><strong>Remitente:</strong> ${escapeHtml(ticket.name)}</p>
                <p style="margin:4px 0;font-size:13px;"><strong>Responder a:</strong> ${escapeHtml(ticket.email)}</p>
                <p style="margin:4px 0;font-size:13px;"><strong>Asunto:</strong> ${escapeHtml(ticket.subject)}</p>
                <p style="margin:12px 0 0;padding:12px;background:#17152E;border-radius:10px;font-size:13px;white-space:pre-line;">${escapeHtml(ticket.message)}</p>
              </div>
            `,
          })
        : Promise.resolve({ ok: false }),
    ];

    const settled = await Promise.allSettled(emailPromises);
    const visitorMail = settled[1];
    const email_sent =
      visitorMail.status === "fulfilled" &&
      Boolean((visitorMail.value as { ok?: boolean })?.ok);

    return NextResponse.json({ ticket, email_sent }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudo registrar el ticket de soporte.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (session.role !== "owner") {
      const all = await getTickets();
      const target = all.find((t) => t.id === body.id);
      if (
        !target ||
        (target.origin !== "wild-rift" && target.origin !== "sponsor")
      ) {
        return NextResponse.json(
          { error: "Solo puedes gestionar tickets de Wild Rift o Sponsors" },
          { status: 403 }
        );
      }
    }
    const ticket = await updateTicketStatus(body.id, body.status);
    return NextResponse.json({ ticket });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "No se pudo actualizar el ticket",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  try {
    if (session.role !== "owner") {
      const all = await getTickets();
      const target = all.find((t) => t.id === id);
      if (
        !target ||
        (target.origin !== "wild-rift" && target.origin !== "sponsor")
      ) {
        return NextResponse.json(
          { error: "Solo puedes eliminar tickets de Wild Rift o Sponsors" },
          { status: 403 }
        );
      }
    }
    await deleteTicket(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
