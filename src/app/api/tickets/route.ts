import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { sendConfirmationEmail, sendDiscordWebhook } from "@/lib/notifications";
import {
  createTicket,
  deleteTicket,
  getTickets,
  updateTicketStatus,
} from "@/lib/store";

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
    if (!body.name || !body.email || !body.subject || !body.message) {
      return NextResponse.json(
        { error: "Completa todos los campos del ticket." },
        { status: 400 }
      );
    }

    const ticket = await createTicket({
      origin: body.origin || "general",
      name: String(body.name),
      email: String(body.email),
      subject: String(body.subject),
      message: String(body.message),
    });

    await Promise.allSettled([
      sendDiscordWebhook(
        `Nuevo Ticket (${ticket.origin})`,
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
      sendConfirmationEmail({
        to: ticket.email,
        subject: `Ticket recibido: ${ticket.subject}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#F6F2EA;color:#1C1B29;border-radius:16px;">
            <h2 style="color:#43389C;">Recibimos tu mensaje, ${ticket.name}</h2>
            <p><strong>Asunto:</strong> ${ticket.subject}</p>
            <p>Nuestro equipo / Nesdry revisará tu caso y te responderá a este correo.</p>
          </div>
        `,
      }),
    ]);

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando ticket" },
      { status: 400 }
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
