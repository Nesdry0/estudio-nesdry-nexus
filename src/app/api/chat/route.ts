import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { SERVICES_CATALOG } from "@/lib/default-data";
import { getPublicSettings, getTournaments } from "@/lib/store";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const ipHits = new Map<string, number[]>();

const ALLOWED_DOMAIN_KEYWORDS = [
  "hola",
  "buenas",
  "buenos",
  "gracias",
  "ayuda",
  "nesdry",
  "servicio",
  "logo",
  "logotipo",
  "ux",
  "ui",
  "figma",
  "canva",
  "video",
  "edicion",
  "edición",
  "campana",
  "campaña",
  "ia",
  "bot",
  "facebook",
  "instagram",
  "compra",
  "programa",
  "sistema",
  "web",
  "contab",
  "precio",
  "cotiz",
  "cuanto",
  "cuánto",
  "coaching",
  "respir",
  "concentr",
  "paz",
  "sesion",
  "sesión",
  "wild",
  "rift",
  "nexus",
  "viper",
  "torneo",
  "1v1",
  "2v2",
  "3v3",
  "4v4",
  "5v5",
  "fearless",
  "bo3",
  "bo5",
  "suizo",
  "swiss",
  "regla",
  "conducta",
  "inscri",
  "doble",
  "validac",
  "pago",
  "transfer",
  "astropay",
  "discord",
  "whatsapp",
  "tiktok",
  "patrocin",
  "sponsor",
  "camiseta",
  "campeon",
  "campeón",
  "paolo",
  "stiward",
  "sorteo",
  "ruleta",
  "cuenta",
  "registro",
  "login",
  "admin",
  "soporte",
  "ticket",
  "bravenest",
  "portafolio",
  "sobre mi",
  "sobre mí",
  "correo",
];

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

function matchesScope(q: string): boolean {
  return ALLOWED_DOMAIN_KEYWORDS.some((kw) => q.includes(kw));
}

function buildFallbackReply(
  lastUserText: string,
  context: string,
  tournamentsSummary: string,
  communityWhatsappUrl: string,
  discordUrl: string,
  contactEmail: string
): string {
  const q = lastUserText.toLowerCase().trim();

  if (!matchesScope(q)) {
    return "Solo respondo consultas reales sobre los servicios creativos, contables y de automatización IA de Nesdry Osorio, su espacio de Coaching o la comunidad The OG Nexus Vipers (torneos Wild Rift, sorteos y soporte). Si necesitas ayuda puntual, usa la pestaña Soporte arriba de este chat.";
  }

  if (
    q === "hola" ||
    q.startsWith("hola ") ||
    q.includes("buenas") ||
    q.includes("buenos")
  ) {
    if (context === "wild-rift") {
      return "¡Hola! Bienvenido a The OG Nexus Vipers. Puedo orientarte sobre los torneos 1v1 a 5v5, reglas Fearless + conducta, doble validación, sorteos o enlaces de Discord y WhatsApp.";
    }
    if (context === "coaching") {
      return "¡Hola! En el espacio de Coaching trabajamos foco, orden mental y paz en sesiones 1 a 1. Puedes probar la respiración 4-4-6 en pantalla o abrir Soporte para agendar.";
    }
    return "¡Hola! Soy el asistente de Nesdry Osorio. Puedo ayudarte a cotizar logotipos, UX/UI en Figma, Canva, bots IA, programación, servicios contables o resolver dudas de The OG Nexus Vipers.";
  }

  if (q.includes("gracias")) {
    return "¡Con gusto! Si necesitas abrir un caso directo o enviar una propuesta, tienes el botón Soporte aquí arriba.";
  }

  if (
    q.includes("ia") ||
    q.includes("bot") ||
    q.includes("facebook") ||
    q.includes("instagram") ||
    q.includes("compra") ||
    q.includes("programa") ||
    q.includes("sistema") ||
    q.includes("contab") ||
    q.includes("bravenest") ||
    q.includes("portafolio")
  ) {
    return [
      "Servicios técnicos y contables de Nesdry:",
      "• Automatización con IA y Bots de Venta (desde $110.000 CLP / $120 USD): conectados a Facebook, Instagram, WhatsApp y Web.",
      "• Desarrollo de Programas y Sistemas (desde $150.000 CLP / $170 USD): soluciones a medida de Analista Programadora.",
      "• Servicios Contables (desde $45.000 CLP / $50 USD): conciliaciones, control de ingresos/costos y orden financiero.",
      "",
      "Puedes calcular el estimado exacto en el Cotizador de la página principal.",
    ].join("\n");
  }

  if (
    q.includes("canva") ||
    q.includes("figma") ||
    q.includes("ux") ||
    q.includes("ui") ||
    q.includes("logo") ||
    q.includes("video") ||
    q.includes("campana") ||
    q.includes("campaña") ||
    q.includes("precio") ||
    q.includes("cotiz")
  ) {
    return [
      "Valores base orientativos del Estudio Creativo (trabajamos con Canva editable, Figma e IA):",
      ...SERVICES_CATALOG.map((s) => `• ${s.title}: ${s.priceClp} (${s.priceUsd})`),
      "",
      "El valor final se ajusta en el Cotizador según alcance y extras que necesites.",
    ].join("\n");
  }

  if (
    q.includes("doble") ||
    q.includes("validac") ||
    q.includes("astropay") ||
    q.includes("pago") ||
    q.includes("transfer")
  ) {
    return "Los torneos usan Doble Validación privada: en el Paso 1 envías tu solicitud de participación (sin ver datos bancarios públicos) y recibes un enlace privado del Paso 2 por correo para completar tu transferencia (Chile CLP) o AstroPay (USD).";
  }

  if (q.includes("patrocin") || q.includes("sponsor") || q.includes("camiseta")) {
    return "Todas las camisetas y torneos de The OG Nexus Vipers están abiertos a patrocinadores. Haz clic en '¿Quieres patrocinar The OG Nexus Vipers?' en /wild-rift o envíanos tu propuesta en la pestaña Soporte.";
  }

  if (
    q.includes("paolo") ||
    q.includes("stiward") ||
    q.includes("admin") ||
    q.includes("login")
  ) {
    return "El equipo fundador de The OG Nexus Vipers está liderado por Nesdry junto a sus administradores Paolo y Stiward. Los jugadores pueden crear su cuenta o iniciar sesión en /cuenta para recibir anuncios y participar en los sorteos de la comunidad.";
  }

  if (q.includes("sorteo") || q.includes("ruleta") || q.includes("cuenta")) {
    return "En /cuenta los jugadores crean su perfil con Riot ID para recibir anuncios oficiales, sumar boletos participando en torneos (y como miembros nuevos) y entrar a la Ruleta de Sorteos de Nexus Vipers.";
  }

  if (
    q.includes("comunidad") ||
    q.includes("nexus") ||
    q.includes("grupo") ||
    (context === "wild-rift" && q.includes("whatsapp"))
  ) {
    return [
      `Únete a The OG Nexus Vipers ${communityWhatsappUrl ? `por WhatsApp grupal (${communityWhatsappUrl})` : ""} y en Discord (${discordUrl}).`,
      `Por privacidad no publicamos ningún teléfono personal de Nesdry; para temas directos escribe a ${contactEmail} o abre un ticket en Soporte.`,
    ].join("\n");
  }

  if (
    q.includes("teléfono") ||
    q.includes("telefono") ||
    q.includes("whatsapp") ||
    q.includes("correo")
  ) {
    return communityWhatsappUrl
      ? `Por privacidad no publicamos ningún número telefónico personal. Para servicios escribe a ${contactEmail} o usa el botón Soporte; para la comunidad Wild Rift, el grupo oficial es ${communityWhatsappUrl}.`
      : `Por privacidad no publicamos teléfonos personales. Escribe a ${contactEmail} o abre un ticket en Soporte.`;
  }

  if (
    q.includes("coaching") ||
    q.includes("respir") ||
    q.includes("concentr") ||
    q.includes("paz") ||
    q.includes("sesion") ||
    q.includes("sesión")
  ) {
    return "En /coaching trabajamos concentración, orden mental y calma en sesiones 1 a 1. Puedes hacer la respiración guiada 4-4-6 en pantalla o abrir Soporte para coordinar.";
  }

  if (
    q.includes("fearless") ||
    q.includes("regla") ||
    q.includes("conducta") ||
    q.includes("bo3") ||
    q.includes("bo5") ||
    q.includes("suizo") ||
    q.includes("swiss") ||
    q.includes("torneo") ||
    q.includes("1v1") ||
    q.includes("2v2") ||
    q.includes("3v3") ||
    q.includes("4v4") ||
    q.includes("5v5") ||
    q.includes("inscri") ||
    q.includes("campeon") ||
    q.includes("campeón") ||
    q.includes("wild") ||
    q.includes("rift")
  ) {
    return [
      "Torneos oficiales 1v1 a 5v5 de The OG Nexus Vipers (reglas de jugabilidad Fearless BO3/BO5 + código de conducta):",
      tournamentsSummary,
      "",
      "Elige tu campeón favorito en /wild-rift y solicita tu cupo en el Paso 1.",
    ].join("\n");
  }

  return "Solo respondo consultas reales sobre los servicios de Nesdry, Coaching o The OG Nexus Vipers (Wild Rift). Si tienes un caso específico, abre la pestaña Soporte arriba de este chat.";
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
      getPublicSettings(),
      getTournaments(),
    ]);

    const openTournaments = tournaments.filter((t) => t.status === "open");
    const tournamentsSummary =
      openTournaments.length > 0
        ? openTournaments
            .map(
              (t) =>
                `- [${t.mode}] ${t.title}: $${t.fee_clp.toLocaleString("es-CL")} CLP / $${t.fee_usd} USD (${t.event_date})`
            )
            .join("\n")
        : "- Por ahora no hay torneos activos abiertos; la próxima convocatoria oficial (1v1 a 5v5) se anunciará en /cuenta, Discord y WhatsApp.";

    const qLower = lastMessage.toLowerCase().trim();
    if (!matchesScope(qLower)) {
      return NextResponse.json({
        reply: buildFallbackReply(
          lastMessage,
          context,
          tournamentsSummary,
          settings.community_whatsapp_url,
          settings.discord_url,
          settings.contact_email
        ),
        mode: "scope_guard",
      });
    }

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: buildFallbackReply(
          lastMessage,
          context,
          tournamentsSummary,
          settings.community_whatsapp_url,
          settings.discord_url,
          settings.contact_email
        ),
        mode: "fallback",
      });
    }

    const systemInstruction = `
Eres el asistente oficial del sitio web de ${settings.site_title} (${settings.tagline}) y de su comunidad ${settings.community_name} (Wild Rift Chile).

REGLAS ESTRICTAS DE VERACIDAD Y TEMÁTICA (NO ROMPER):
1. SOLO respondes preguntas relacionadas con:
   (a) Servicios del Estudio Creativo, Contables, Programación y Bots IA de Nesdry Osorio.
   (b) Espacio de Coaching y respiración 4-4-6 en /coaching.
   (c) Comunidad The OG Nexus Vipers (Wild Rift Chile: torneos 1v1 a 5v5, reglas Fearless BO3/BO5 y conducta, doble validación Paso 1/Paso 2, sorteos/ruleta en /cuenta, staff Nesdry/Paolo/Stiward, Discord, WhatsApp grupal, TikTok @vipersnxs y patrocinios).
2. Si el visitante pregunta algo FUERA DE TEMA (recetas, tareas escolares, política, clima, noticias, código ajeno, temas al azar), NO intentes responderlo ni inventes nada: responde cortésmente en 1-2 frases que solo atiendes consultas sobre los servicios de Nesdry, Coaching o The OG Nexus Vipers, e invítalo a usar el botón Soporte si necesita ayuda puntual.
3. NUNCA inventes precios, fechas, cuentas bancarias, claves ni reglas que no estén abajo. Si no sabes un dato específico, indícale usar el botón "Soporte" arriba del chat.
4. NUNCA entregues ningún número telefónico personal. Para temas personales/servicios usa correo (${settings.contact_email}) o Soporte. Solo para la comunidad Wild Rift puedes compartir Discord (${settings.discord_url}) o WhatsApp grupal (${settings.community_whatsapp_url}).
5. Responde en español natural, directo y breve (máximo 110 palabras). Contexto actual: "${context}".

DATOS OFICIALES VERIFICADOS:
- Servicios y precios base:
${SERVICES_CATALOG.map((s) => `- ${s.title}: ${s.priceClp} / ${s.priceUsd} (${s.description})`).join("\n")}
- Torneos activos (1v1, 2v2, 3v3, 4v4, 5v5 con Doble Validación Paso 1 -> Paso 2):
${tournamentsSummary}
- Staff fundadores (The Originals): Nesdry (Líder), Paolo (Admin) y Stiward (Mod/Admin). Los jugadores se registran en /cuenta para sorteos y anuncios de la comunidad.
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
      config: {
        systemInstruction,
        maxOutputTokens: 260,
        temperature: 0.2,
      },
    });

    const reply =
      response.text?.trim() ||
      buildFallbackReply(
        lastMessage,
        context,
        tournamentsSummary,
        settings.community_whatsapp_url,
        settings.discord_url,
        settings.contact_email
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
