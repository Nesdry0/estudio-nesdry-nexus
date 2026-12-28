import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { DEFAULT_DATABASE, SERVICES_CATALOG } from "@/lib/default-data";
import { getPublicSettings, getTournaments } from "@/lib/store";
import { SiteSettings } from "@/lib/types";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const ipHits = new Map<string, number[]>();

const GEMINI_MODELS = [
  "gemini-3-flash-preview",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const ALLOWED_DOMAIN_KEYWORDS = [
  "hola",
  "buenas",
  "buenos",
  "gracias",
  "ayuda",
  "ayudame",
  "ayúdame",
  "nesdry",
  "servicio",
  "logo",
  "logotipo",
  "branding",
  "ux",
  "ui",
  "figma",
  "canva",
  "video",
  "edicion",
  "edición",
  "campana",
  "campaña",
  "diseño",
  "diseno",
  "tarjeta",
  "ia",
  "bot",
  "facebook",
  "instagram",
  "compra",
  "programa",
  "sistema",
  "web",
  "pagina",
  "página",
  "sitio",
  "contab",
  "precio",
  "cotiz",
  "cuanto",
  "cuánto",
  "valor",
  "costo",
  "presupuesto",
  "contratar",
  "proyecto",
  "trabajo",
  "cliente",
  "contacto",
  "contactar",
  "info",
  "informacion",
  "información",
  "duda",
  "consulta",
  "problema",
  "error",
  "soporte",
  "ticket",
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
  "pre-inscri",
  "preinscri",
  "cupo",
  "doble",
  "validac",
  "autoriz",
  "comprobante",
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
  "bravenest",
  "portafolio",
  "sobre mi",
  "sobre mí",
  "correo",
  "email",
  "mail",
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
  businessWhatsappUrl: string,
  discordUrl: string,
  contactEmail: string
): string {
  const q = lastUserText.toLowerCase().trim();

  if (!matchesScope(q)) {
    return "Solo respondo consultas sobre los servicios creativos, contables y de automatización IA de Nesdry Osorio, su espacio de Coaching o la comunidad The OG Nexus Vipers (torneos Wild Rift, sorteos y soporte). Si necesitas ayuda puntual, usa la pestaña Soporte Directo arriba de este chat.";
  }

  if (
    q.includes("problema") ||
    q.includes("error") ||
    q.includes("soporte") ||
    q.includes("ticket") ||
    q.includes("ayudame") ||
    q.includes("ayúdame")
  ) {
    return "Para resolver tu caso directamente, cambia a la pestaña **Soporte Directo** aquí arriba y envía tu ticket con tu correo y detalle del problema. Llega al panel privado y al correo del equipo para responderte pronto.";
  }

  if (
    q === "hola" ||
    q.startsWith("hola ") ||
    q.includes("buenas") ||
    q.includes("buenos")
  ) {
    if (context === "wild-rift") {
      return "¡Hola! Bienvenido a The OG Nexus Vipers. Puedo orientarte sobre torneos 1v1 a 5v5, reglas Fearless + conducta, el flujo de pre-inscripción y autorización de pago, sorteos o abrir Soporte Directo.";
    }
    if (context === "coaching") {
      return "¡Hola! En el espacio de Coaching trabajamos foco, orden mental y paz en sesiones 1 a 1. Puedes probar la respiración 4-4-6 en pantalla o abrir Soporte Directo para agendar.";
    }
    return "¡Hola! Soy el asistente de Nesdry Osorio. Puedo ayudarte a cotizar logotipos, UX/UI en Figma, Canva, tarjetas, bots IA, páginas web, sistemas, servicios contables o resolver dudas de The OG Nexus Vipers.";
  }

  if (q.includes("gracias")) {
    return "¡Con gusto! Si necesitas abrir un caso directo o enviar una propuesta, tienes la pestaña Soporte Directo aquí arriba o los botones flotantes de contacto.";
  }

  if (
    q.includes("ia") ||
    q.includes("bot") ||
    q.includes("facebook") ||
    q.includes("instagram") ||
    q.includes("compra") ||
    q.includes("programa") ||
    q.includes("sistema") ||
    q.includes("pagina") ||
    q.includes("página") ||
    q.includes("sitio") ||
    q.includes("web") ||
    q.includes("contab") ||
    q.includes("bravenest") ||
    q.includes("portafolio")
  ) {
    return [
      "Servicios técnicos, web y contables de Nesdry:",
      "• Automatización con IA y Bots de Venta (desde $110.000 CLP / $120 USD): conectados a Facebook, Instagram, WhatsApp y Web.",
      "• Desarrollo de Programas y Páginas Web (desde $150.000 CLP / $170 USD): soluciones a medida de Analista Programadora.",
      "• Servicios Contables (desde $45.000 CLP / $50 USD): conciliaciones, control de ingresos/costos y orden financiero.",
      "",
      "Puedes calcular tu estimado en el Cotizador (botón flotante Cotizar) o dejar tu consulta en Soporte Directo.",
    ].join("\n");
  }

  if (
    q.includes("canva") ||
    q.includes("figma") ||
    q.includes("ux") ||
    q.includes("ui") ||
    q.includes("logo") ||
    q.includes("branding") ||
    q.includes("diseño") ||
    q.includes("diseno") ||
    q.includes("tarjeta") ||
    q.includes("video") ||
    q.includes("campana") ||
    q.includes("campaña") ||
    q.includes("precio") ||
    q.includes("valor") ||
    q.includes("costo") ||
    q.includes("presupuesto") ||
    q.includes("cotiz") ||
    q.includes("contratar")
  ) {
    return [
      "Valores base orientativos del Estudio Creativo (trabajamos con Canva editable, Figma e IA):",
      ...SERVICES_CATALOG.map((s) => `• ${s.title}: ${s.priceClp} (${s.priceUsd})`),
      "",
      "El valor final se ajusta en el Cotizador según alcance y extras. Para una propuesta rápida usa el botón Cotizar o Soporte Directo.",
    ].join("\n");
  }

  if (
    q.includes("doble") ||
    q.includes("validac") ||
    q.includes("autoriz") ||
    q.includes("comprobante") ||
    q.includes("astropay") ||
    q.includes("pago") ||
    q.includes("transfer") ||
    q.includes("cupo")
  ) {
    return [
      "Proceso oficial de inscripción en torneos (4 pasos privados):",
      "1. Pre-inscripción con tus datos, Riot IDs y teléfono / WhatsApp.",
      "2. El staff revisa y autoriza tu cupo; te llegan al correo los datos privados de transferencia (Chile CLP o AstroPay USD) y tu enlace personal.",
      "3. Transfieres y subes tu comprobante en ese enlace privado.",
      "4. Al chequear el pago recibes tu correo oficial de inscripción confirmada.",
    ].join("\n");
  }

  if (q.includes("patrocin") || q.includes("sponsor") || q.includes("camiseta")) {
    return "Todas las camisetas y torneos de The OG Nexus Vipers están abiertos a patrocinadores. Haz clic en '¿Quieres patrocinar The OG Nexus Vipers?' en Wild Rift o envíanos tu propuesta por Soporte Directo.";
  }

  if (
    q.includes("paolo") ||
    q.includes("stiward") ||
    q.includes("admin") ||
    q.includes("login")
  ) {
    return "El equipo fundador de The OG Nexus Vipers está liderado por Nesdry junto a sus administradores Paolo y Stiward. Los jugadores pueden crear su cuenta o iniciar sesión en /cuenta para recibir anuncios y participar en sorteos.";
  }

  if (q.includes("sorteo") || q.includes("ruleta") || q.includes("cuenta")) {
    return "En /cuenta los jugadores crean su perfil con Riot ID para recibir anuncios oficiales, sumar boletos participando en torneos y entrar a la Ruleta de Sorteos de Nexus Vipers.";
  }

  if (
    q.includes("comunidad") ||
    q.includes("nexus") ||
    q.includes("grupo") ||
    (context === "wild-rift" && q.includes("whatsapp"))
  ) {
    return [
      `Únete a The OG Nexus Vipers ${communityWhatsappUrl ? `por WhatsApp grupal (${communityWhatsappUrl})` : ""} y en Discord (${discordUrl}).`,
      `Por privacidad no publicamos ningún teléfono personal de Nesdry; para temas directos escribe a ${contactEmail} o abre Soporte Directo.`,
    ].join("\n");
  }

  if (
    q.includes("teléfono") ||
    q.includes("telefono") ||
    q.includes("whatsapp") ||
    q.includes("correo") ||
    q.includes("email") ||
    q.includes("contacto") ||
    q.includes("contactar")
  ) {
    const waNote =
      context !== "wild-rift" && businessWhatsappUrl
        ? ` o escribir a WhatsApp Business (${businessWhatsappUrl})`
        : "";
    return `Por privacidad no publicamos ningún número telefónico personal. Para servicios puedes escribir a ${contactEmail}${waNote} o usar la pestaña Soporte Directo; para la comunidad Wild Rift, el grupo oficial es ${communityWhatsappUrl || discordUrl}.`;
  }

  if (
    q.includes("coaching") ||
    q.includes("respir") ||
    q.includes("concentr") ||
    q.includes("paz") ||
    q.includes("sesion") ||
    q.includes("sesión")
  ) {
    return "En /coaching trabajamos concentración, orden mental y calma en sesiones 1 a 1. Puedes hacer la respiración guiada 4-4-6 en pantalla o abrir Soporte Directo para coordinar.";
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
      "Elige tu campeón favorito en Wild Rift y envía tu pre-inscripción para que el staff autorice tu cupo.",
    ].join("\n");
  }

  return "Puedo ayudarte con cotizaciones de servicios digitales, automatización IA, contabilidad o torneos de The OG Nexus Vipers. Para un caso puntual, abre la pestaña Soporte Directo aquí arriba.";
}

export async function POST(req: Request) {
  let context = "servicios";
  let lastMessage = "";
  let messages: IncomingMessage[] = [];
  let settings: SiteSettings = DEFAULT_DATABASE.settings;
  let tournamentsSummary =
    "- Por ahora no hay torneos activos abiertos; la próxima convocatoria oficial (1v1 a 5v5) se anunciará en /cuenta, Discord y WhatsApp.";

  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          reply:
            "Has enviado muchas consultas seguidas. Espera un minuto o usa la pestaña Soporte Directo aquí arriba para dejar tu mensaje.",
          mode: "rate_limited",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    context = String(body.context || "servicios");
    messages = (body.messages as IncomingMessage[]) || [];
    lastMessage = String(messages[messages.length - 1]?.text || "").slice(
      0,
      600
    );

    const [loadedSettings, tournaments] = await Promise.all([
      getPublicSettings().catch(() => DEFAULT_DATABASE.settings),
      getTournaments().catch(() => []),
    ]);
    settings = loadedSettings;

    const openTournaments = tournaments.filter((t) => t.status === "open");
    if (openTournaments.length > 0) {
      tournamentsSummary = openTournaments
        .map(
          (t) =>
            `- [${t.mode}] ${t.title}: $${t.fee_clp.toLocaleString("es-CL")} CLP / $${t.fee_usd} USD (${t.event_date})`
        )
        .join("\n");
    }

    const fallback = () =>
      buildFallbackReply(
        lastMessage,
        context,
        tournamentsSummary,
        settings.community_whatsapp_url,
        settings.business_whatsapp_url || "",
        settings.discord_url,
        settings.contact_email
      );

    const qLower = lastMessage.toLowerCase().trim();
    if (!matchesScope(qLower)) {
      return NextResponse.json({
        reply: fallback(),
        mode: "scope_guard",
      });
    }

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() ||
      process.env.Gemini_API_Key?.trim() ||
      process.env.GOOGLE_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: fallback(),
        mode: "smart_fallback",
      });
    }

    const systemInstruction = `
Eres el asistente oficial del sitio web de ${settings.site_title} (${settings.tagline}) y de su comunidad ${settings.community_name} (Wild Rift Chile).

REGLAS ESTRICTAS DE VERACIDAD Y TEMÁTICA (NO ROMPER):
1. SOLO respondes preguntas relacionadas con:
   (a) Servicios del Estudio Creativo, Contables, Programación, Páginas Web y Bots IA de Nesdry Osorio.
   (b) Espacio de Coaching y respiración 4-4-6 en /coaching.
   (c) Comunidad The OG Nexus Vipers (Wild Rift Chile: torneos 1v1 a 5v5, reglas Fearless BO3/BO5 y conducta, flujo de 4 etapas: pre-inscripción con teléfono -> autorización del staff -> pago privado y comprobante -> correo oficial de confirmación, sorteos/ruleta en /cuenta, staff Nesdry/Paolo/Stiward, Discord, WhatsApp grupal, TikTok @vipersnxs y patrocinios).
2. Si el visitante pregunta algo FUERA DE TEMA (recetas, tareas escolares, política, clima, noticias, código ajeno, temas al azar), responde cortésmente en 1-2 frases que solo atiendes consultas sobre los servicios de Nesdry, Coaching o The OG Nexus Vipers, e invítalo a usar la pestaña Soporte Directo si necesita ayuda puntual.
3. NUNCA inventes precios, fechas, cuentas bancarias, claves ni reglas que no estén abajo. Si no sabes un dato específico, indícale usar la pestaña "Soporte Directo".
4. NUNCA entregues ningún número telefónico personal. Para temas personales/servicios usa correo (${settings.contact_email}) o Soporte Directo. Para la comunidad Wild Rift comparte Discord (${settings.discord_url}) o WhatsApp grupal (${settings.community_whatsapp_url}).
5. Responde en español natural, directo y breve (máximo 110 palabras). Contexto actual: "${context}".

DATOS OFICIALES VERIFICADOS:
- Servicios y precios base:
${SERVICES_CATALOG.map((s) => `- ${s.title}: ${s.priceClp} / ${s.priceUsd} (${s.description})`).join("\n")}
- Torneos activos (1v1, 2v2, 3v3, 4v4, 5v5 con flujo de 4 pasos y autorización manual):
${tournamentsSummary}
- Staff fundadores (The Originals): Nesdry (Líder), Paolo (Admin) y Stiward (Mod/Admin). Los jugadores se registran en /cuenta para sorteos y anuncios.
`;

    const conversationText = messages
      .slice(-8)
      .map(
        (m) =>
          `${m.role === "user" ? "Visitante" : "Asistente"}: ${String(m.text || "").slice(0, 600)}`
      )
      .join("\n");

    const ai = new GoogleGenAI({ apiKey });
    for (const model of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: conversationText,
          config: {
            systemInstruction,
            maxOutputTokens: 280,
            temperature: 0.2,
          },
        });
        const reply = response.text?.trim();
        if (reply) {
          return NextResponse.json({ reply, mode: "gemini", model });
        }
      } catch (modelErr) {
        console.warn(`[API Chat] Modelo ${model} falló:`, modelErr);
      }
    }

    return NextResponse.json({
      reply: fallback(),
      mode: "smart_fallback",
    });
  } catch (err) {
    console.warn("[API Chat]", err);
    return NextResponse.json({
      reply: buildFallbackReply(
        lastMessage,
        context,
        tournamentsSummary,
        settings.community_whatsapp_url,
        settings.business_whatsapp_url || "",
        settings.discord_url,
        settings.contact_email
      ),
      mode: "smart_fallback",
    });
  }
}
