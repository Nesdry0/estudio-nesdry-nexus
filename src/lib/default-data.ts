import { StoreDatabase, WildRiftChampion } from "./types";

const DD_VER = "14.24.1";

function champUrls(id: string) {
  return {
    avatarUrl: `https://ddragon.leagueoflegends.com/cdn/${DD_VER}/img/champion/${id}.png`,
    splashUrl: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_0.jpg`,
  };
}

export const WILD_RIFT_CHAMPIONS: WildRiftChampion[] = [
  {
    id: "Yasuo",
    name: "Yasuo",
    role: "Mid",
    title: "El Imperdonable",
    accent: "#06B6D4",
    quote: "La muerte es como el viento, siempre a mi lado.",
    ...champUrls("Yasuo"),
  },
  {
    id: "Ahri",
    name: "Ahri",
    role: "Mid",
    title: "La Mujer Zorro de Nueve Colas",
    accent: "#EC4899",
    quote: "¿Confías en mí? No juegues con fuego.",
    ...champUrls("Ahri"),
  },
  {
    id: "Jinx",
    name: "Jinx",
    role: "ADC / Dragón",
    title: "La Bala Perdida",
    accent: "#38BDF8",
    quote: "¡Las reglas se hicieron para romperse... como edificios!",
    ...champUrls("Jinx"),
  },
  {
    id: "LeeSin",
    name: "Lee Sin",
    role: "Jungla",
    title: "El Monje Ciego",
    accent: "#F59E0B",
    quote: "Tu voluntad, mis manos.",
    ...champUrls("LeeSin"),
  },
  {
    id: "Akali",
    name: "Akali",
    role: "Mid",
    title: "La Asesina Furtiva",
    accent: "#10B981",
    quote: "Teme a la asesina sin maestro.",
    ...champUrls("Akali"),
  },
  {
    id: "Zed",
    name: "Zed",
    role: "Mid",
    title: "El Maestro de las Sombras",
    accent: "#EF4444",
    quote: "La hoja invisible es la más mortífera.",
    ...champUrls("Zed"),
  },
  {
    id: "Kaisa",
    name: "Kai'Sa",
    role: "ADC / Dragón",
    title: "La Hija del Vacío",
    accent: "#A855F7",
    quote: "No soy un monstruo, soy la cazadora.",
    ...champUrls("Kaisa"),
  },
  {
    id: "Thresh",
    name: "Thresh",
    role: "Soporte",
    title: "El Carcelero Implacable",
    accent: "#14B8A6",
    quote: "¿Qué delicioso tormento nos espera hoy?",
    ...champUrls("Thresh"),
  },
  {
    id: "Lux",
    name: "Lux",
    role: "Soporte",
    title: "La Dama Luminosa",
    accent: "#6366F1",
    quote: "¡Iluminemos el mapa!",
    ...champUrls("Lux"),
  },
  {
    id: "Darius",
    name: "Darius",
    role: "Top / Barón",
    title: "La Mano de Noxus",
    accent: "#DC2626",
    quote: "Nadie interrumpirá la marcha de Noxus.",
    ...champUrls("Darius"),
  },
  {
    id: "Ezreal",
    name: "Ezreal",
    role: "ADC / Dragón",
    title: "El Explorador Pródigo",
    accent: "#3B82F6",
    quote: "¿Quién necesita un mapa?",
    ...champUrls("Ezreal"),
  },
  {
    id: "Seraphine",
    name: "Seraphine",
    role: "Soporte",
    title: "La Cantante Soñadora",
    accent: "#F472B6",
    quote: "Escuchemos juntos el ritmo de la Grieta.",
    ...champUrls("Seraphine"),
  },
  {
    id: "Irelia",
    name: "Irelia",
    role: "Top / Barón",
    title: "La Cuchilla Danzante",
    accent: "#8B5CF6",
    quote: "Mis cuchillas danzan por nuestra gente.",
    ...champUrls("Irelia"),
  },
  {
    id: "Evelynn",
    name: "Evelynn",
    role: "Jungla",
    title: "El Abrazo de la Agonía",
    accent: "#D946EF",
    quote: "Nadie escapa de las sombras.",
    ...champUrls("Evelynn"),
  },
];

export const DEFAULT_DATABASE: StoreDatabase = {
  settings: {
    id: "main",
    site_title: "Nesdry Osorio",
    tagline:
      "Analista Programadora (en Práctica Profesional) · Próximamente Ingeniera en Informática · Técnica en Contabilidad",
    coaching_enabled: true,
    instagram_url: "https://www.instagram.com/_ndsloo_/",
    personal_tiktok_url: "",
    community_name: "The OG Nexus Vipers",
    community_tiktok_url: "https://www.tiktok.com/@vipersnxs",
    community_whatsapp_url: "https://chat.whatsapp.com/F5ZFdIQ0Z96IHPCWiJm9mW",
    discord_url: "https://discord.gg/ZaXkS3835",
    github_url: "https://github.com/Nesdry0",
    linkedin_url:
      "https://www.linkedin.com/in/nesdry-osorio-ojeda-980374185/",
    contact_email: "Nesdry12@gmail.com",
    chile_bank_info:
      "Transferencia en CLP · Configura tus datos bancarios privados en el Panel Admin (solo visibles en el Paso 2 privado tras pre-inscripción).",
    astropay_info:
      "AstroPay Internacional en USD · Configura tu usuario/ID privado en el Panel Admin (solo visible en el Paso 2 privado tras pre-inscripción).",
    founders_story:
      "Creé The OG Nexus Vipers con un sueño claro: construir un espacio sano en Chile donde nadie juegue solo ni aguante toxicidad. Más que una comunidad somos una familia. Este proyecto nació junto a dos grandes amigos —nuestros administradores y moderadores— que me apoyaron desde el primer día y siguen sosteniendo esta casa con pasión y lealtad.",
    leader_name: "Nesdry · Creadora & Líder",
    admin1_name: "Paolo",
    admin1_ig_url: "",
    admin1_tiktok_url: "",
    admin2_name: "Stiward",
    admin2_ig_url: "",
    admin2_tiktok_url: "",
  },
  tournaments: [
    {
      id: "tourney-1v1-copa-nexo",
      title: "Copa Nexo 1v1 — Viper Strike",
      mode: "1v1",
      format_badge: "BO3 · Fearless & Mirror Decider",
      event_date: "Sábado 20:00 hrs (Chile)",
      max_slots: 16,
      fee_clp: 2500,
      fee_usd: 3,
      prize_pool: "70% del pozo + Rol Campeón Viper en Discord",
      rules:
        "JUGABILIDAD:\n1. Serie Al Mejor de 3 (BO3) en Abismo de los Lamentos o Mid Lane.\n2. Victoria por Primera Sangre, 100 súbditos o Primera Torre.\n3. Regla Fearless 1v1: No puedes repetir campeón ganado en Game 1 y 2; si empatan 1-1 se juega Mirror Match a ciegas.\n\nCONDUCTA & FAIR PLAY:\n4. Check-in obligatorio 10 min antes en Discord.\n5. Respeto total en chat y voz: insultos, burlas tóxicas o trampas implican descalificación inmediata.",
      challonge_url: "",
      status: "open",
      created_at: "2026-12-10T12:00:00.000Z",
    },
    {
      id: "tourney-2v2-duos",
      title: "Dúo Viper 2v2 — Veneno Creciente",
      mode: "2v2",
      format_badge: "BO3 · Fearless + Veneno Creciente",
      event_date: "Domingo 19:30 hrs (Chile)",
      max_slots: 12,
      fee_clp: 4000,
      fee_usd: 5,
      prize_pool: "Pozo acumulado + Clip destacado en @vipersnxs",
      rules:
        "JUGABILIDAD:\n1. Formato BO3 en Carril del Dragón (victoria por 2 asesinatos combinados o primera torre).\n2. Mecánica Veneno Creciente: el dúo ganador de un mapa no puede repetir campeones ni hechizos principales en el siguiente.\n\nCONDUCTA & FAIR PLAY:\n3. Cada jugador participa con su Riot ID real (prohibido smurfing no autorizado).\n4. Máximo 10 minutos de tolerancia y actitud deportiva en todo momento.",
      challonge_url: "",
      status: "open",
      created_at: "2026-12-11T12:00:00.000Z",
    },
    {
      id: "tourney-5v5-apertura",
      title: "Liga The OG Nexus Vipers 5v5 — Pro Fearless",
      mode: "5v5",
      format_badge: "Swiss + Playoffs BO3 / Final BO5 Hard Fearless",
      event_date: "Fin de semana · Horario LATAM Sur",
      max_slots: 8,
      fee_clp: 10000,
      fee_usd: 12,
      prize_pool: "Premio mayor + Insignia The Originals",
      rules:
        "JUGABILIDAD:\n1. Fase Suiza (Swiss Stage) + Playoffs BO3 y Gran Final BO5.\n2. Hard Fearless Draft Global: cada campeón elegido queda bloqueado para AMBOS equipos durante el resto de la serie (hasta 50 campeones fuera en un Game 5).\n3. Se permite 1 suplente inscrito y 1 pausa técnica máx. de 3 min con captura.\n\nCONDUCTA & FAMILIA VIPER:\n4. Cero tolerancia a toxicidad, discriminación o suplantación.\n5. Capitanes representan a su equipo en Discord con respeto hacia rivales y staff.",
      challonge_url: "",
      status: "open",
      created_at: "2026-12-12T12:00:00.000Z",
    },
  ],
  registrations: [],
  highlights: [
    {
      id: "clip-1",
      title: "Pentakill en ranked de la comunidad",
      player_handle: "@vipersnxs",
      tiktok_url: "https://www.tiktok.com/@vipersnxs",
      tournament_label: "Jugada de la Comunidad",
      created_at: "2026-12-09T12:00:00.000Z",
    },
    {
      id: "clip-2",
      title: "Outplay 1v2 con 10% de vida en Mid",
      player_handle: "@vipersnxs",
      tiktok_url: "https://www.tiktok.com/@vipersnxs",
      tournament_label: "Jugada de la Comunidad",
      created_at: "2026-12-10T12:00:00.000Z",
    },
    {
      id: "clip-3",
      title: "Robo de Barón decisivo de la familia Viper",
      player_handle: "@vipersnxs",
      tiktok_url: "https://www.tiktok.com/@vipersnxs",
      tournament_label: "Highlight @vipersnxs",
      created_at: "2026-12-11T12:00:00.000Z",
    },
  ],
  background_videos: [],
  portfolio_items: [
    {
      id: "port-bravenest",
      category: "Programas & Sistemas",
      title: "BraveNest — Plataforma Anti-Acoso Escolar",
      subtitle: "Web + App Móvil + Analítica (Ley 20.536)",
      description:
        "Acompañada por su mascota el lobito gris animado: recepción anónima, privacidad diferencial, API REST protegida (JWT/bcrypt), métricas en tiempo real y módulo predictivo en Python.",
      image: "/images/portfolio-bravenest-wolf.jpg",
      tags: ["React 18", "React Native", "Node.js", "MongoDB", "Python"],
      repo_url: "https://github.com/Nesdry0",
      created_at: "2026-12-01T12:00:00.000Z",
    },
    {
      id: "port-gastrobalance",
      category: "Programas & Sistemas",
      title: "GastroBalance — Gestión Financiera e Inventario",
      subtitle: "Enfoque contable + programación",
      description:
        "Control de costos, punto de equilibrio semanal y distribución automatizada de utilidades conectado a PostgreSQL en Supabase.",
      image: "/images/hero-3d-studio.jpg",
      tags: ["Python", "Streamlit", "PostgreSQL", "Supabase"],
      repo_url: "https://github.com/Nesdry0",
      created_at: "2026-12-02T12:00:00.000Z",
    },
    {
      id: "port-ux-ui",
      category: "UX/UI & Canva",
      title: "Arquitectura UX/UI — Estudio Creativo & Portal Gamer",
      subtitle: "Diseño de flujos en Figma & Canva",
      description:
        "Sistema camaleónico que separa audiencias con modo claro/oscuro, cotizador modular, campeón guía en Wild Rift y doble validación privada.",
      image: "/images/portfolio-ux-ui.jpg",
      tags: ["Figma", "Canva", "UX Research", "Design System"],
      created_at: "2026-12-03T12:00:00.000Z",
    },
    {
      id: "port-viper-jerseys",
      category: "Branding & IA",
      title: "The OG Nexus Vipers — Identidad & Camisetas",
      subtitle: "Dirección visual, Canva & IA Creativa",
      description:
        "Colección de camisetas oficiales listas para futuros sponsors más emblemas The Originals creados con dirección de arte e IA.",
      image: "/images/nexus/jersey-navy-clean.jpg",
      tags: ["Canva", "IA Creativa", "Branding", "Esports"],
      created_at: "2026-12-04T12:00:00.000Z",
    },
    {
      id: "port-monogram",
      category: "Branding & IA",
      title: "Monograma Personal N-en-O · Sello de Poder",
      subtitle: "Identidad en índigo y dorado champagne",
      description:
        "Isotipo geométrico que transmite seguridad, confianza y poder fusionando la N dentro de un anillo continuo, listo para Canva y Figma.",
      image: "/images/logo-nesdry-no.jpg",
      tags: ["Logotipo", "Canva", "Figma", "IA Creativa"],
      created_at: "2026-12-05T12:00:00.000Z",
    },
  ],
  users: [],
  community_posts: [
    {
      id: "post-bienvenida-originals",
      title: "¡Bienvenidos al Portal Oficial de Jugadores Nexus Vipers!",
      content:
        "Aquí Nesdry, Paolo y Stiward compartiremos los anuncios oficiales, cambios de horarios, sorteos de aspectos/cupos gratis y novedades de nuestra familia en Chile.",
      category: "familia",
      author: "Nesdry, Paolo & Stiward",
      pinned: true,
      created_at: "2026-12-15T12:00:00.000Z",
    },
    {
      id: "post-apertura-torneos",
      title: "Inscripciones abiertas · Torneos Fearless BO3 y BO5",
      content:
        "Ya puedes solicitar tu cupo en 1v1 Viper Strike, 2v2 Veneno Creciente o Liga 5v5. Recuerda unirte al grupo oficial de WhatsApp y al Discord antes de tu partida.",
      category: "torneo",
      author: "Nesdry · Creadora & Líder",
      pinned: false,
      created_at: "2026-12-14T18:00:00.000Z",
    },
  ],
  community_giveaways: [
    {
      id: "giveaway-inaugural-viper",
      title: "Sorteo Inaugural Familia Viper · Cupo Gratis + Aspecto",
      prize: "1 Cupo Gratis en Copa 1v1/2v2 + 1 Aspecto Misterioso Wild Rift",
      description:
        "Para celebrar la apertura de nuestra cuenta exclusiva para jugadores de The OG Nexus Vipers, sortearemos este premio entre quienes se inscriban desde su perfil.",
      ends_at: "Domingo 22:00 hrs (Chile)",
      requirements:
        "Tener tu Riot ID vinculado aquí y pertenecer al Discord o WhatsApp de la comunidad.",
      status: "open",
      entries: [],
      winner: null,
      created_at: "2026-12-15T12:30:00.000Z",
    },
  ],
  champion_votes: {
    Yasuo: 19,
    Jinx: 16,
    Akali: 15,
    Ahri: 14,
    Zed: 13,
    Lux: 12,
    LeeSin: 11,
    Thresh: 9,
  },
  quotes: [],
  tickets: [],
  cv_items: [
    {
      id: "cv-exp-1",
      category: "experience",
      title: "Práctica Profesional — Analista Programadora",
      organization: "Actualmente en curso",
      period: "En curso",
      description:
        "Aplicación práctica de desarrollo de software, APIs, bases de datos e integración de soluciones digitales reales en entorno profesional.",
      tags: ["Práctica Profesional", "Desarrollo Web", "APIs", "Datos"],
      sort_order: 1,
    },
    {
      id: "cv-exp-2",
      category: "experience",
      title: "Encargada de Conciliaciones Bancarias",
      organization: "Área Financiera / Administrativa",
      period: "Agosto 2024 – Diciembre 2025",
      description:
        "Gestión integral de conciliaciones bancarias, registro de ingresos por subvenciones y licencias médicas, control de documentación financiera y cumplimiento estricto de plazos.",
      tags: ["Conciliaciones", "Control de Flujos", "Excel", "Cumplimiento Normativo"],
      sort_order: 2,
    },
    {
      id: "cv-exp-3",
      category: "experience",
      title: "Práctica Profesional – Área Administrativa",
      organization: "Gestión Administrativa y Digitalización",
      period: "Marzo – Mayo 2024",
      description:
        "Digitación, organización de documentos, manejo de bases de datos, digitalización de registros y apoyo continuo en procesos internos.",
      tags: ["Bases de Datos", "Digitalización", "Procesos Internos"],
      sort_order: 3,
    },
    {
      id: "cv-edu-1",
      category: "education",
      title: "Analista Programadora · Próximamente Ingeniera en Informática",
      organization: "Instituto Profesional INACAP",
      period: "Egresada / En Práctica Profesional",
      description:
        "Formación en desarrollo Full Stack (Web y Móvil), Bases de Datos Estructuradas y NoSQL, APIs REST, ciberseguridad y metodología ágil SCRUM. Próximo paso: Ingeniería en Informática.",
      tags: ["Full Stack", "Ingeniería en Informática", "SCRUM", "Ciberseguridad"],
      sort_order: 4,
    },
    {
      id: "cv-edu-2",
      category: "education",
      title: "Contadora Técnica de Nivel Medio",
      organization: "Liceo Juan Antonio Ríos",
      period: "2021 – 2023",
      description:
        "Formación en registros contables, administración financiera, validación de datos y servicios contables para emprendimientos.",
      tags: ["Contabilidad", "Servicios Contables", "Administración Financiera"],
      sort_order: 5,
    },
    {
      id: "cv-skill-1",
      category: "skill",
      title: "Desarrollo, IAs Conectadas & Datos",
      organization: "Stack Técnico",
      period: "Activo",
      description:
        "Python (3.9+), SQL, TypeScript, React 18, Next.js, React Native, Express.js, Django, PostgreSQL, Supabase, MongoDB Atlas, y bots/agentes de IA integrados a Facebook, Instagram, WhatsApp y web.",
      tags: ["Python", "React / Next.js", "IAs Multicanal", "Supabase", "PostgreSQL"],
      sort_order: 6,
    },
    {
      id: "cv-skill-2",
      category: "skill",
      title: "Diseño Creativo, Canva, IA, UX/UI & Contabilidad",
      organization: "Enfoque Creativo + Financiero",
      period: "Activo",
      description:
        "Diseño en Canva (plantillas editables para clientes), diseño UX/UI en Figma, IA creativa/generativa, logotipos, edición de video y campañas; además de servicios contables, conciliaciones bancarias, ciberseguridad básica e inglés B1+.",
      tags: ["Canva", "Figma UX/UI", "IA Creativa", "Video & Campañas", "Contabilidad"],
      sort_order: 7,
    },
  ],
};

export const SERVICES_CATALOG = [
  {
    id: "Diseño de Logotipos",
    title: "Diseño de Logotipos",
    subtitle: "Identidad visual memorable",
    priceClp: "Desde $45.000 CLP",
    priceUsd: "Desde $50 USD",
    description:
      "Logotipo principal, variantes para redes/avatar y paleta cromática, incluyendo kit visual y versiones listas para usar en Canva, redes y web.",
  },
  {
    id: "Diseño UX / UI en Figma",
    title: "Diseño UX / UI en Figma",
    subtitle: "Experiencias digitales claras",
    priceClp: "Desde $90.000 CLP",
    priceUsd: "Desde $100 USD",
    description:
      "Wireframes, sistema de diseño, pantallas responsive y prototipo interactivo navegable en Figma listo para programar.",
  },
  {
    id: "Edición de Video",
    title: "Edición de Video",
    subtitle: "Reels, TikToks y piezas dinámicas",
    priceClp: "Desde $22.000 CLP",
    priceUsd: "Desde $25 USD",
    description:
      "Edición dinámica potenciada con IA y herramientas creativas para Reels, TikToks y gaming, con subtítulos y ritmo de retención.",
  },
  {
    id: "Diseño de Campañas",
    title: "Diseño de Campañas",
    subtitle: "Estrategia visual, Canva editable e IA",
    priceClp: "Desde $55.000 CLP",
    priceUsd: "Desde $62 USD",
    description:
      "Pack coordinado de piezas para lanzamientos, eventos o torneos (feed, historias, banners) con plantillas editables en Canva y recursos potenciados con IA.",
  },
  {
    id: "Automatización con IA y Bots de Venta",
    title: "Automatización con IA y Bots de Venta",
    subtitle: "Integración en Facebook, IG, WhatsApp y Web",
    priceClp: "Desde $120.000 CLP",
    priceUsd: "Desde $135 USD",
    description:
      "Agentes de IA conectados a Facebook, Instagram, WhatsApp y tu sitio web para guiar compras, responder consultas y vender 24/7.",
  },
  {
    id: "Desarrollo de Programas y Sistemas",
    title: "Desarrollo de Programas y Sistemas",
    subtitle: "Soluciones de Analista Programadora",
    priceClp: "Desde $150.000 CLP",
    priceUsd: "Desde $170 USD",
    description:
      "Programas a medida, páginas web dinámicas, paneles administrativos, control de inventario y APIs seguras.",
  },
  {
    id: "Servicios Contables",
    title: "Servicios Contables",
    subtitle: "Técnica en Contabilidad · Orden financiero",
    priceClp: "Desde $45.000 CLP",
    priceUsd: "Desde $50 USD",
    description:
      "Conciliaciones bancarias, control de ingresos y costos, registros contables y orden administrativo para emprendedores y pymes.",
  },
];

export const MERCH_JERSEYS = [
  {
    id: "navy-royal",
    title: "Edición Azul Marino Royal",
    badge: "Sin patrocinadores aún · Espacio disponible para sponsors",
    image: "/images/nexus/jersey-navy-clean.jpg",
    description:
      "Camiseta oficial limpia con filigrana y escudo central. Área frontal y mangas abiertas para sumar a nuestros primeros patrocinadores.",
  },
  {
    id: "og-gold",
    title: "Edición The OG Gold",
    badge: "Sin patrocinadores aún · Espacio disponible para sponsors",
    image: "/images/nexus/jersey-gold.jpg",
    description:
      "Estética oscura de alto impacto con emblema MV en manga, preparada para incorporar logos de futuros patrocinadores oficiales.",
  },
  {
    id: "toxic-emerald",
    title: "Edición Toxic Viper Esmeralda",
    badge: "Sin patrocinadores aún · Espacio disponible para sponsors",
    image: "/images/nexus/jersey-emerald.jpg",
    description:
      "Variante verde esmeralda característica de nuestra familia Nexus Vipers, también lista para sumar marcas patrocinadoras.",
  },
];
