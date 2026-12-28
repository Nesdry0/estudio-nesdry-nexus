"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  Gamepad2,
  LifeBuoy,
  MessageCircle,
  Send,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { detectSiteHost, getSiteLinks } from "@/lib/domains";
import { SiteSettings } from "@/lib/types";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface CarouselAction {
  id: string;
  label: string;
  caption: string;
  icon: React.ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
}

function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function AIAssistant({
  initialHost = "",
  initialSettings,
}: {
  initialHost?: string;
  initialSettings?: SiteSettings;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const hostInfo = detectSiteHost(initialHost);
  const siteLinks = getSiteLinks(initialHost);

  const isAdmin = pathname.startsWith("/admin") || hostInfo.isAdminHost;
  const isNexus =
    pathname.startsWith("/wild-rift") ||
    pathname.startsWith("/cuenta") ||
    hostInfo.isWildRiftHost;
  const isCoaching = !isNexus && pathname.startsWith("/coaching");
  const pageContext = isNexus
    ? "wild-rift"
    : isCoaching
      ? "coaching"
      : pathname.startsWith("/sobre-mi")
        ? "sobre-mi"
        : "servicios";

  const [open, setOpen] = useState(false);
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [supportMode, setSupportMode] = useState(false);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");
  const [ticketEmailSent, setTicketEmailSent] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: isNexus
        ? "¡Hola! Soy el asistente IA de The OG Nexus Vipers. Pregúntame por reglas Fearless BO3/BO5, torneos 1v1 a 5v5, autorización de pagos o abre Soporte Directo."
        : "¡Hola! Soy el asistente IA de Nesdry Osorio. Te ayudo a cotizar IAs conectadas a Facebook/IG/WhatsApp/Web, programas, UX/UI, servicios contables o abrir Soporte Directo.",
    },
  ]);

  const [ticketName, setTicketName] = useState("");
  const [ticketEmail, setTicketEmail] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSent, setTicketSent] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!carouselOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setCarouselOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setCarouselOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [carouselOpen]);

  const quickChips = isNexus
    ? [
        "¿Cómo funciona Fearless BO3 / BO5?",
        "¿Cómo es el proceso de pago?",
        "Quiero patrocinar Nexus Vipers",
      ]
    : isCoaching
      ? [
          "¿Cómo son las sesiones 1 a 1?",
          "Necesito orden mental y foco",
          "¿Cómo agendo una conversación?",
        ]
      : [
          "IA para Facebook, IG, WhatsApp y Web",
          "Servicios contables y programas",
          "¿Cuánto cuesta UX/UI en Figma?",
        ];

  function openDrawer(startInSupport: boolean, prefillSubject = "") {
    setSupportMode(startInSupport);
    setTicketSent(false);
    setTicketError("");
    if (prefillSubject) setTicketSubject(prefillSubject);
    setCarouselOpen(false);
    setOpen(true);
  }

  function handleScrollOrNavigate(targetId: string, fallbackHref: string) {
    setCarouselOpen(false);
    if (typeof document !== "undefined") {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    router.push(fallbackHref);
  }

  function scrollCarousel(direction: -1 | 1) {
    trackRef.current?.scrollBy({
      left: direction * 210,
      behavior: "smooth",
    });
  }

  async function sendMessage(textToSend?: string) {
    const clean = (textToSend ?? input).trim();
    if (!clean || chatLoading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", text: clean },
    ];
    setMessages(nextMessages);
    if (!textToSend) setInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: pageContext,
          messages: nextMessages,
        }),
      });
      const data = await res.json().catch(() => ({}));
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text:
            data.reply ||
            "Puedo ayudarte con cotizaciones, torneos o soporte. Si necesitas ayuda directa, usa la pestaña Soporte Directo arriba.",
        },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text: "No pude conectar en este momento. Cambia a la pestaña Soporte Directo arriba para dejarnos tu mensaje y responderte por correo.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function submitSupportTicket(e: React.FormEvent) {
    e.preventDefault();
    if (ticketLoading) return;
    setTicketError("");
    setTicketLoading(true);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: isNexus ? "wild-rift" : "servicios",
          name: ticketName.trim(),
          email: ticketEmail.trim(),
          subject: ticketSubject.trim(),
          message: ticketMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTicketError(
          data.error ||
            "No pudimos enviar tu ticket. Revisa los datos e intenta nuevamente."
        );
        return;
      }

      setTicketSent(true);
      setTicketEmailSent(
        typeof data.email_sent === "boolean" ? data.email_sent : null
      );
      setTicketName("");
      setTicketEmail("");
      setTicketSubject("");
      setTicketMessage("");
    } catch {
      setTicketError(
        "Error de conexión al enviar el ticket. Intenta de nuevo en unos segundos."
      );
    } finally {
      setTicketLoading(false);
    }
  }

  if (isAdmin) {
    return null;
  }

  const businessWaUrl = initialSettings?.business_whatsapp_url?.trim() || "";
  const communityWaUrl = initialSettings?.community_whatsapp_url?.trim() || "";
  const igUrl = initialSettings?.instagram_url?.trim() || "";
  const personalTikTokUrl = initialSettings?.personal_tiktok_url?.trim() || "";
  const communityTikTokUrl =
    initialSettings?.community_tiktok_url?.trim() || "";
  const discordUrl = initialSettings?.discord_url?.trim() || "";

  const carouselActions: CarouselAction[] = isNexus
    ? [
        {
          id: "ia",
          label: "Asistente IA",
          caption: "Reglas & dudas",
          icon: <Bot className="h-5 w-5" />,
          onClick: () => openDrawer(false),
        },
        {
          id: "soporte",
          label: "Soporte",
          caption: "Ticket staff",
          icon: <LifeBuoy className="h-5 w-5" />,
          onClick: () => openDrawer(true),
        },
        {
          id: "torneos",
          label: "Torneos",
          caption: "Inscribirme",
          icon: <Trophy className="h-5 w-5" />,
          onClick: () =>
            handleScrollOrNavigate(
              "torneos",
              `${siteLinks.wildRiftSpacePrefix}torneos`
            ),
        },
        ...(communityWaUrl
          ? [
              {
                id: "wa-comu",
                label: "WhatsApp",
                caption: "Comunidad",
                icon: <MessageCircle className="h-5 w-5" />,
                href: communityWaUrl,
                external: true,
              },
            ]
          : []),
        ...(discordUrl
          ? [
              {
                id: "discord",
                label: "Discord",
                caption: "Servidor oficial",
                icon: <Gamepad2 className="h-5 w-5" />,
                href: discordUrl,
                external: true,
              },
            ]
          : []),
        ...(communityTikTokUrl
          ? [
              {
                id: "tiktok-comu",
                label: "TikTok",
                caption: "@vipersnxs",
                icon: <Film className="h-5 w-5" />,
                href: communityTikTokUrl,
                external: true,
              },
            ]
          : []),
      ]
    : [
        {
          id: "ia",
          label: "Asistente IA",
          caption: "Consultas",
          icon: <Bot className="h-5 w-5" />,
          onClick: () => openDrawer(false),
        },
        {
          id: "soporte",
          label: "Soporte",
          caption: "Ticket directo",
          icon: <LifeBuoy className="h-5 w-5" />,
          onClick: () => openDrawer(true),
        },
        {
          id: "cotizar",
          label: "Cotizar",
          caption: "Presupuesto",
          icon: <Calculator className="h-5 w-5" />,
          onClick: () => handleScrollOrNavigate("cotizador", "/#cotizador"),
        },
        businessWaUrl
          ? {
              id: "whatsapp",
              label: "WhatsApp",
              caption: "Directo",
              icon: <MessageCircle className="h-5 w-5" />,
              href: businessWaUrl,
              external: true,
            }
          : {
              id: "whatsapp",
              label: "WhatsApp",
              caption: "Contacto",
              icon: <MessageCircle className="h-5 w-5" />,
              onClick: () => openDrawer(true, "Consulta rápida por proyecto"),
            },
        ...(igUrl
          ? [
              {
                id: "instagram",
                label: "Instagram",
                caption: "Estudio",
                icon: <InstagramIcon className="h-5 w-5" />,
                href: igUrl,
                external: true,
              },
            ]
          : []),
        ...(personalTikTokUrl
          ? [
              {
                id: "tiktok",
                label: "TikTok",
                caption: "Contenido",
                icon: <Film className="h-5 w-5" />,
                href: personalTikTokUrl,
                external: true,
              },
            ]
          : []),
      ];

  // Paletas 100% alineadas con la temática activa de cada espacio
  const trayClass = isNexus
    ? "border-emerald-500/35 bg-[#09101A]/95 text-slate-100 shadow-2xl shadow-emerald-950/40"
    : isCoaching
      ? "border-[#8C6239]/30 bg-[#FBF7F0]/95 text-[#2C241B] shadow-2xl shadow-[#5F6F52]/20 dark:border-[#C8AD8D]/30 dark:bg-[#1C1712]/95 dark:text-[#F4EDE2]"
      : "border-[#C8A96A]/45 bg-[#FAF8F3]/96 text-[#141224] shadow-2xl shadow-[#0D0B21]/20 dark:border-[#C8A96A]/35 dark:bg-[#0D0B21]/95 dark:text-[#FAF8F3]";

  const tileClass = isNexus
    ? "border-emerald-500/25 bg-[#0F1A28] text-slate-100 hover:border-emerald-400/70 hover:bg-[#142336]"
    : isCoaching
      ? "border-[#8C6239]/20 bg-white/85 text-[#2C241B] hover:border-[#5F6F52]/60 hover:bg-[#F3ECE0] dark:border-[#C8AD8D]/20 dark:bg-[#262019] dark:text-[#F4EDE2] dark:hover:border-[#6E8260]"
      : "border-[#43389C]/18 bg-white text-[#141224] hover:border-[#C8A96A] hover:bg-[#F4F0E6] dark:border-indigo-400/20 dark:bg-[#16132E] dark:text-[#FAF8F3] dark:hover:border-[#C8A96A]";

  const tileIconWrapClass = isNexus
    ? "bg-gradient-to-br from-emerald-500/25 to-indigo-500/25 text-emerald-300 border border-emerald-400/30"
    : isCoaching
      ? "bg-[#5F6F52]/15 text-[#5F6F52] border border-[#5F6F52]/25 dark:bg-[#6E8260]/25 dark:text-[#D9C7AF]"
      : "bg-[#0D0B21] text-[#DFC793] border border-[#C8A96A]/45 dark:bg-[#43389C]/35 dark:text-[#DFC793]";

  const arrowBtnClass = isNexus
    ? "border-emerald-500/30 bg-white/5 text-emerald-300 hover:bg-emerald-500/20"
    : isCoaching
      ? "border-[#8C6239]/25 bg-black/5 text-[#5F6F52] hover:bg-[#5F6F52]/15 dark:border-white/15 dark:text-[#D9C7AF]"
      : "border-[#43389C]/20 bg-[#43389C]/5 text-[#43389C] hover:bg-[#43389C]/15 dark:border-[#C8A96A]/35 dark:bg-white/5 dark:text-[#DFC793]";

  const fabClass = isNexus
    ? "bg-gradient-to-r from-emerald-500 to-indigo-600 text-white border border-emerald-300/35 shadow-emerald-950/40"
    : isCoaching
      ? "bg-[#5F6F52] text-[#FBF7F0] border border-[#C8AD8D]/50 hover:bg-[#4F5D44] dark:bg-[#6E8260]"
      : "bg-[#0D0B21] text-[#FAF8F3] border border-[#C8A96A]/65 hover:bg-[#191536] dark:bg-[#43389C] dark:border-[#C8A96A]/70";

  function renderCarouselTile(action: CarouselAction) {
    const inner = (
      <>
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${tileIconWrapClass}`}
        >
          {action.icon}
        </span>
        <span className="text-xs font-bold leading-tight">{action.label}</span>
        <span className="text-[10px] opacity-65 leading-tight">
          {action.caption}
        </span>
      </>
    );

    const commonClass = `group snap-start shrink-0 w-[104px] rounded-xl border p-2.5 flex flex-col items-center gap-1.5 text-center transition-all duration-150 hover:-translate-y-0.5 active:scale-95 ${tileClass}`;

    if (action.href) {
      return (
        <a
          key={action.id}
          href={action.href}
          target={action.external ? "_blank" : undefined}
          rel={action.external ? "noopener noreferrer" : undefined}
          onClick={() => setCarouselOpen(false)}
          className={commonClass}
        >
          {inner}
        </a>
      );
    }

    return (
      <button
        key={action.id}
        type="button"
        onClick={action.onClick}
        className={commonClass}
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5"
    >
      {!open ? (
        <div className="flex flex-col items-end gap-2.5">
          {/* Carrusel temático desplegable desde el botón único */}
          {carouselOpen && (
            <div
              role="region"
              aria-label="Accesos rápidos"
              className={`w-[344px] max-w-[calc(100vw-2rem)] sm:w-[396px] rounded-2xl border p-3 backdrop-blur-md transition-all ${trayClass}`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    className={`h-3.5 w-3.5 ${
                      isNexus
                        ? "text-emerald-400"
                        : isCoaching
                          ? "text-[#8C6239] dark:text-[#C8AD8D]"
                          : "text-[#43389C] dark:text-[#DFC793]"
                    }`}
                  />
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                    {isNexus
                      ? "Nexus Vipers · Accesos"
                      : isCoaching
                        ? "Coaching · Accesos"
                        : "Estudio Nesdry · Accesos"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollCarousel(-1)}
                    aria-label="Deslizar carrusel a la izquierda"
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${arrowBtnClass}`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    aria-label="Deslizar carrusel a la derecha"
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${arrowBtnClass}`}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div
                ref={trackRef}
                className="flex gap-2.5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {carouselActions.map(renderCarouselTile)}
              </div>

              <p className="mt-1.5 text-center text-[10px] opacity-55">
                Desliza o usa las flechas &middot; {carouselActions.length}{" "}
                opciones
              </p>
            </div>
          )}

          {/* Botón único unificado */}
          <button
            type="button"
            onClick={() => setCarouselOpen((v) => !v)}
            aria-expanded={carouselOpen}
            aria-label={
              carouselOpen
                ? "Cerrar menú de accesos"
                : "Abrir IA, soporte, cotizar y WhatsApp"
            }
            className={`group flex items-center gap-2.5 rounded-full px-4 py-3 text-sm font-semibold shadow-xl transition-all duration-150 hover:scale-[1.03] active:scale-95 ${fabClass}`}
          >
            {carouselOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Sparkles
                className={`h-4 w-4 ${
                  isNexus
                    ? "text-white"
                    : isCoaching
                      ? "text-[#FBF7F0]"
                      : "text-[#DFC793]"
                }`}
              />
            )}
            <span>
              {carouselOpen
                ? "Cerrar"
                : isNexus
                  ? "Ayuda & Nexus"
                  : isCoaching
                    ? "Ayuda & Paz"
                    : "Ayuda & Accesos"}
            </span>
          </button>
        </div>
      ) : (
        <div
          className={`flex h-[535px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl ${
            isNexus
              ? "border-emerald-500/30 bg-[#0B111A] text-slate-100"
              : isCoaching
                ? "border-[#8C6239]/30 bg-[#FBF7F0] text-[#2C241B] dark:border-[#C8AD8D]/25 dark:bg-[#1C1712] dark:text-[#F4EDE2]"
                : "border-[#C8A96A]/40 bg-[#FBF9F4] text-[#141224] dark:border-[#C8A96A]/35 dark:bg-[#0D0B21] dark:text-[#EEF0FF]"
          }`}
        >
          {/* Header */}
          <div
            className={`px-4 py-3 ${
              isNexus
                ? "bg-gradient-to-r from-emerald-900/80 to-indigo-950 border-b border-emerald-500/20 text-white"
                : isCoaching
                  ? "bg-gradient-to-r from-[#5F6F52] to-[#8C6239] text-[#FBF7F0]"
                  : "bg-[#0D0B21] text-[#FAF8F3] border-b border-[#C8A96A]/35 dark:bg-[#171432]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles
                  className={`h-4 w-4 shrink-0 ${
                    isNexus || isCoaching ? "" : "text-[#DFC793]"
                  }`}
                />
                <div>
                  <p className="text-sm font-bold leading-tight">
                    {isNexus
                      ? "Nexus Vipers · Ayuda"
                      : isCoaching
                        ? "Coaching & Paz · Ayuda"
                        : "Estudio Nesdry · Ayuda"}
                  </p>
                  <p className="text-[11px] opacity-80">
                    Respuestas inmediatas &middot; Soporte directo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/15"
                aria-label="Cerrar asistente"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 2-Tab Switcher */}
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setSupportMode(false);
                  setTicketError("");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                  !supportMode
                    ? "bg-white text-[#141224] shadow-sm"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                Chat IA
              </button>
              <button
                type="button"
                onClick={() => {
                  setSupportMode(true);
                  setTicketError("");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                  supportMode
                    ? "bg-white text-[#141224] shadow-sm"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                <LifeBuoy className="h-3.5 w-3.5" />
                Soporte Directo
              </button>
            </div>
          </div>

          {supportMode ? (
            <div className="flex-1 overflow-y-auto p-4">
              {ticketSent ? (
                <div className="flex h-full flex-col items-center justify-center text-center gap-3">
                  <CheckCircle2 className="h-11 w-11 text-emerald-500" />
                  <p className="text-base font-bold">
                    ¡Ticket enviado con éxito!
                  </p>
                  <p className="text-xs opacity-80 leading-relaxed max-w-[260px]">
                    {ticketEmailSent
                      ? "Lo registramos en nuestro panel y enviamos una confirmación a tu correo."
                      : "Lo registramos correctamente en nuestro panel privado y te responderemos al correo que ingresaste."}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTicketSent(false);
                        setTicketEmailSent(null);
                      }}
                      className="rounded-full border border-current/25 px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Enviar otro ticket
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupportMode(false)}
                      className="rounded-full bg-[#43389C] px-4 py-2 text-xs font-semibold text-white dark:bg-indigo-500"
                    >
                      Volver al chat IA
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitSupportTicket} className="space-y-2.5">
                  <p className="text-xs opacity-80 leading-relaxed">
                    ¿Necesitas cotizar algo puntual, soporte con un torneo o
                    tienes una duda? Escríbenos aquí y te respondemos por
                    correo.
                  </p>

                  {ticketError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{ticketError}</span>
                    </div>
                  )}

                  <input
                    required
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="Tu nombre o Nick#Tag"
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white placeholder:text-slate-400"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <input
                    required
                    type="email"
                    value={ticketEmail}
                    onChange={(e) => setTicketEmail(e.target.value)}
                    placeholder="Tu correo para recibir respuesta"
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white placeholder:text-slate-400"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <input
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Asunto (ej. Validación torneo / Diseño web)"
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white placeholder:text-slate-400"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <textarea
                    required
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Cuéntanos cómo podemos ayudarte..."
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white placeholder:text-slate-400"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <button
                    disabled={ticketLoading}
                    type="submit"
                    className={`w-full rounded-xl py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
                      isNexus
                        ? "bg-emerald-600 hover:bg-emerald-500"
                        : isCoaching
                          ? "bg-[#5F6F52] hover:bg-[#4F5D44]"
                          : "bg-[#43389C] hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    }`}
                  >
                    {ticketLoading
                      ? "Enviando ticket..."
                      : "Enviar ticket de soporte"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? isNexus
                            ? "bg-indigo-600 text-white"
                            : isCoaching
                              ? "bg-[#5F6F52] text-[#FBF7F0]"
                              : "bg-[#43389C] text-[#FAF8F3] dark:bg-indigo-500 dark:text-white"
                          : isNexus
                            ? "bg-white/10 text-slate-100"
                            : isCoaching
                              ? "bg-[#EFE7DA] text-[#2C241B] dark:bg-[#262019] dark:text-[#F4EDE2]"
                              : "bg-[#EFEDFB] text-[#1C1B29] dark:bg-[#1B1838] dark:text-[#F3EFE6]"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="text-xs opacity-60 px-2">Escribiendo...</div>
                )}
              </div>

              <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isNexus
                        ? "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
                        : isCoaching
                          ? "border-[#8C6239]/30 text-[#5F6F52] hover:bg-[#5F6F52]/10 dark:border-[#C8AD8D]/30 dark:text-[#D9C7AF]"
                          : "border-[#43389C]/25 text-[#43389C] hover:bg-[#43389C]/10 dark:border-[#C8A96A]/40 dark:text-[#DFC793]"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className={`flex items-center gap-2 border-t p-2.5 ${
                  isNexus
                    ? "border-white/10"
                    : "border-[#43389C]/15 dark:border-white/10"
                }`}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Pregunta sobre IAs, Figma o torneos..."
                  className={`flex-1 rounded-xl px-3 py-2 text-xs outline-none ${
                    isNexus
                      ? "bg-white/10 text-white placeholder:text-slate-400"
                      : "bg-white border border-[#43389C]/20 dark:bg-[#191636] dark:border-white/15"
                  }`}
                />
                <button
                  type="submit"
                  disabled={chatLoading}
                  aria-label="Enviar mensaje"
                  className={`rounded-xl p-2 text-white disabled:opacity-60 ${
                    isNexus
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : isCoaching
                        ? "bg-[#5F6F52] hover:bg-[#4F5D44]"
                        : "bg-[#43389C] hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  }`}
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
