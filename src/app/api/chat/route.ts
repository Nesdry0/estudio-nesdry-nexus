import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { SERVICES_CATALOG } from "@/lib/default-data";
import { getSettings, getTournaments } from "@/lib/store";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function buildFallbackReply(
  lastUserText: string,
  context: string,
  tournamentsSummary: string,
  communityWhatsappUrl: string,
  discordUrl: string
): string {
  const q = lastUserText.toLowerCase();

  if (
    q.includes("ia") ||
    q.includes("bot") ||
    q.includes("facebook") ||
    q.includes("instagram") ||
    q.includes("compra") ||
    q.includes("programa") ||
    q.includes("sistema") ||
    q.includes("contab")
  ) {
    return [
      "Además del diseño creativo, Nesdry ofrece:",
      "• Automatización con IA y Bots de Venta (desde $85.000 CLP / $95 USD): conecta IAs a Facebook, Instagram, WhatsApp y web para compras y atención 24/7.",
      "• Desarrollo de Programas y Sistemas (desde $95.000 CLP / $110 USD): soluciones a medida de Analista Programadora.",
      "• Servicios Contables (desde $40.000 CLP / $45 USD): conciliaciones bancarias, control de costos y orden financiero como Técnica en Contabilidad.",
      "",
      "Puedes calcular tu estimado en el Cotizador de la página principal.",
    ].join("\n");
  }

  if (q.includes("canva") || q.includes("figma") || q.includes("ux") || q.includes("ui") || q.includes("precio") || q.includes("cotiz")) {
    return [
      "Nesdry trabaja con Canva (incluyendo plantillas editables para clientes), Figma e IA creativa/generativa. Valores base orientativos:",
      "• Diseño de Logotipos (kit listo para Canva/redes): desde $35.000 CLP ($40 USD)",
      "• Diseño UX/UI en Figma: desde $65.000 CLP ($75 USD)",
      "• Edición de Video con IA: desde $18.000 CLP ($22 USD)",
      "• Diseño de Campañas (Canva editable + IA): desde $45.000 CLP ($50 USD)",
      "• Automatización con IA (FB/IG/WhatsApp/Web): desde $85.000 CLP ($95 USD)",
      "• Desarrollo de Programas y Sistemas: desde $95.000 CLP ($110 USD)",
      "• Servicios Contables: desde $40.000 CLP ($45 USD)",
      "",
      "En la sección Cotizador de la página principal puedes calcular tu rango exacto en CLP o USD y enviarlo para recibir confirmación por correo.",
    ].join("\n");
  }

  if (q.includes("doble") || q.includes("validac") || q.includes("astropay") || q.includes("pago") || q.includes("transfer")) {
    return "Los torneos usan Doble Validación privada: en el Paso 1 envías tu solicitud de participación (Riot IDs y Discord) y recibes un correo con tu enlace privado del Paso 2 para completar tu aporte (Transferencia Chile o AstroPay) de forma segura.";
  }

  if (q.includes("patrocin") || q.includes("sponsor")) {
    return "¡Nos encantaría conversar! En la página de Wild Rift Chile haz clic en '¿Quieres patrocinar The OG Nexus Vipers?' o abre la pestaña Soporte arriba de este chat para enviarnos tu propuesta de marca.";
  }

  if (
    q.includes("comunidad") ||
    q.includes("nexus") ||
    q.includes("grupo") ||
    (context === "wild-rift" && q.includes("whatsapp"))
  ) {
    return [
      `Puedes unirte directo a la familia ${communityWhatsappUrl ? `por WhatsApp grupal (${communityWhatsappUrl})` : ""} y al servidor de Discord (${discordUrl}).`,
      "Por privacidad no se comparte ningún teléfono personal de Nesdry.",
    ].join("\n");
  }

  if (q.includes("teléfono") || q.includes("telefono") || q.includes("whatsapp") || q.includes("numero")) {
    return communityWhatsappUrl
      ? `Por privacidad no publicamos ningún número telefónico personal de Nesdry. Para temas del estudio usa correo o el botón Soporte aquí arriba; si buscas la comunidad Wild Rift, el grupo oficial es ${communityWhatsappUrl}.`
      : "Por privacidad no publicamos un número telefónico personal en la web. Puedes escribirnos directo por correo, redes oficiales o abrir un ticket en el botón Soporte de este chat.";
  }

  if (context === "coaching") {
    return "En el espacio de Coaching trabajamos foco, orden mental y calma en sesiones 1 a 1. Puedes usar la pausa de respiración 4-4-6 en la página o abrir el botón Soporte para agendar.";
  }

  if (q.includes("fearless") || q.includes("regla") || q.includes("bo3") || q.includes("bo5") || q.includes("torneo") || q.includes("1v1") || q.includes("5v5") || q.includes("inscrib") || context === "wild-rift") {
    return [
      "En The OG Nexus Vipers jugamos con reglas profesionales (Hard Fearless Draft BO3/BO5, Swiss Stage y Viper Strike 1v1–5v5):",
      tournamentsSummary,
      "",
      "Para participar completa el Paso 1 en el formulario (con tu campeón favorito y Riot ID) y recibirás el enlace privado de validación.",
    ].join("\n");
  }

  return "Puedo ayudarte a cotizar servicios creativos (Logotipos, UX/UI en Figma, Edición de Video, Campañas), explicarte cómo inscribirte a los torneos 1v1–5v5 de The OG Nexus Vipers, o abrir un ticket en el botón Soporte.";
}

export async function POST(req: Request) {
  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          reply:
            "Has enviado muchas consultas seguidas. Espera un minuto o usa el botón Soporte arriba para dejar tu mensaje directo.",
          mode: "rate_limited",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const context = String(body.context || "servicios");
    const messages = (body.messages as IncomingMessage[]) || [];
    const lastMessage = (messages[messages.length - 1]?.text || "").slice(
      0,
      600
    );

    const [settings, tournaments] = await Promise.all([
      getSettings(),
      getTournaments(),
    ]);

    const tournamentsSummary = tournaments
      .map(
        (t) =>
          `- [${t.mode}] ${t.title}: $${t.fee_clp.toLocaleString("es-CL")} CLP / $${t.fee_usd} USD (${t.event_date})`
      )
      .join("\n");

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: buildFallbackReply(
          lastMessage,
          context,
          tournamentsSummary,
          settings.community_whatsapp_url,
          settings.discord_url
        ),
        mode: "fallback",
      });
    }

    const systemInstruction = `
Eres el asistente virtual de ${settings.site_title} (${settings.tagline}) y de su comunidad gamer ${settings.community_name} (Wild Rift Chile).
Reglas estrictas:
1. Responde siempre en español natural, cálido, breve y claro (máximo 120 palabras).
2. NUNCA entregues ningún número de teléfono personal de Nesdry. Si piden teléfono o WhatsApp personal del estudio, indica correo (${settings.contact_email}) o el botón "Soporte". Solo si preguntan por la comunidad gamer The OG Nexus Vipers puedes compartir el enlace grupal público de Discord (${settings.discord_url}) o del grupo de WhatsApp (${settings.community_whatsapp_url}).
3. Contexto actual del visitante: "${context}".
4. Herramientas y servicios disponibles (Nesdry trabaja con Canva incluyendo plantillas editables para clientes, Figma e IA creativa/generativa, además de bots/programación y servicios contables):
${SERVICES_CATALOG.map((s) => `- ${s.title}: ${s.priceClp} / ${s.priceUsd} (${s.description})`).join("\n")}
5. Torneos activos en The OG Nexus Vipers (1v1, 2v2, 3v3, 4v4, 5v5 con reglas Fearless BO3/BO5 y Swiss):
${tournamentsSummary}
Flujo de Doble Validación: Paso 1 = solicitud de participación (sin mostrar datos bancarios públicos); Paso 2 = el participante recibe por correo su enlace privado para subir comprobante (Chile o AstroPay). NUNCA inventes ni entregues datos bancarios aquí.
6. Si alguien necesita soporte técnico, tiene problemas con un comprobante o quiere proponer un patrocinio, indícale hacer clic en el botón "Soporte" en la parte superior del chat.
`;

    const conversationText = messages
      .slice(-8)
      .map(
        (m) =>
          `${m.role === "user" ? "Visitante" : "Asistente"}: ${String(m.text || "").slice(0, 600)}`
      )
      .join("\n");

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: conversationText,
      config: { systemInstruction, maxOutputTokens: 280 },
    });

    const reply =
      response.text?.trim() ||
      buildFallbackReply(
        lastMessage,
        context,
        tournamentsSummary,
        settings.community_whatsapp_url,
        settings.discord_url
      );

    return NextResponse.json({ reply, mode: "gemini" });
  } catch (err) {
    console.warn("[API Chat]", err);
    return NextResponse.json({
      reply:
        "Tuve un breve inconveniente procesando tu consulta. Puedes usar el botón Soporte aquí arriba para dejar tu mensaje directo.",
      mode: "error_fallback",
    });
  }
}
