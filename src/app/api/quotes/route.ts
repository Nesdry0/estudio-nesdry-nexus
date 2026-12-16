import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/admin-auth";
import { sendConfirmationEmail, sendDiscordWebhook } from "@/lib/notifications";
import {
  createQuote,
  deleteQuote,
  getQuotes,
  updateQuoteStatus,
} from "@/lib/store";

export async function GET() {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  const quotes = await getQuotes();
  return NextResponse.json({ quotes });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.client_name || !body.client_email || !body.service) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios de la cotización." },
        { status: 400 }
      );
    }

    const quote = await createQuote({
      client_name: String(body.client_name),
      client_email: String(body.client_email),
      service: String(body.service),
      scope: String(body.scope || "Profesional"),
      urgency: String(body.urgency || "Estándar"),
      currency: body.currency === "USD" ? "USD" : "CLP",
      estimated_range: String(body.estimated_range || "Por confirmar"),
      details: String(body.details || ""),
      source: body.source === "ai_bot" ? "ai_bot" : "calculator",
    });

    await Promise.allSettled([
      sendDiscordWebhook(
        "Nueva Cotización Creativa",
        `Solicitud recibida desde ${quote.source}`,
        [
          { name: "Cliente", value: quote.client_name, inline: true },
          { name: "Servicio", value: quote.service, inline: true },
          { name: "Estimado", value: quote.estimated_range, inline: true },
          { name: "Correo", value: quote.client_email, inline: false },
          {
            name: "Detalle",
            value: quote.details.slice(0, 400) || "Sin detalle adicional",
            inline: false,
          },
        ],
        0x43389c
      ),
      sendConfirmationEmail({
        to: quote.client_email,
        subject: `Recibimos tu cotización de ${quote.service} · Nesdry Osorio`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#F6F2EA;color:#1C1B29;border-radius:16px;">
            <h2 style="color:#43389C;">¡Gracias por escribir, ${quote.client_name}!</h2>
            <p>Tu solicitud de cotización quedó registrada correctamente:</p>
            <ul>
              <li><strong>Servicio:</strong> ${quote.service}</li>
              <li><strong>Alcance:</strong> ${quote.scope}</li>
              <li><strong>Estimado orientativo:</strong> ${quote.estimated_range}</li>
            </ul>
            <p>Revisaré tu proyecto y te responderé muy pronto a este mismo correo.</p>
            <p style="font-size:12px;color:#555;">Nesdry Osorio · Analista Programadora & Estudio Creativo</p>
          </div>
        `,
      }),
    ]);

    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando cotización" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    const quote = await updateQuoteStatus(body.id, body.status);
    return NextResponse.json({ quote });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "No se pudo actualizar cotización",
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
    await deleteQuote(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
