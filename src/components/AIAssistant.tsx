"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Bot,
  Calculator,
  CheckCircle2,
  Film,
  Gamepad2,
  LifeBuoy,
  MessageCircle,
  Plus,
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

interface DockAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  colorClass: string;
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
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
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
    setSpeedDialOpen(false);
    setOpen(true);
  }

  function handleScrollOrNavigate(targetId: string, fallbackHref: string) {
    setSpeedDialOpen(false);
    if (typeof document !== "undefined") {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    router.push(fallbackHref);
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

  const dockActions: DockAction[] = isNexus
    ? [
        {
          id: "torneos",
          label: "Torneos",
          icon: <Trophy className="h-4 w-4" />,
          colorClass:
            "bg-emerald-600 text-white hover:bg-emerald-500 border-emerald-400/40",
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
                label: "WhatsApp Comunidad",
                icon: <MessageCircle className="h-4 w-4" />,
                colorClass:
                  "bg-[#25D366] text-slate-950 hover:brightness-105 border-emerald-200/40",
                href: communityWaUrl,
                external: true,
              },
            ]
          : []),
        ...(discordUrl
          ? [
              {
                id: "discord",
                label: "Discord Oficial",
                icon: <Gamepad2 className="h-4 w-4" />,
                colorClass:
                  "bg-indigo-600 text-white hover:bg-indigo-500 border-indigo-400/40",
                href: discordUrl,
                external: true,
              },
            ]
          : []),
        ...(communityTikTokUrl
          ? [
              {
                id: "tiktok-comu",
                label: "TikTok @vipersnxs",
                icon: <Film className="h-4 w-4" />,
                colorClass:
                  "bg-slate-900 text-cyan-300 hover:bg-slate-800 border-cyan-400/35",
                href: communityTikTokUrl,
                external: true,
              },
            ]
          : []),
        {
          id: "soporte",
          label: "Soporte",
          icon: <LifeBuoy className="h-4 w-4" />,
          colorClass:
            "bg-amber-500 text-slate-950 hover:bg-amber-400 border-amber-200/50",
          onClick: () => openDrawer(true),
        },
      ]
    : [
        {
          id: "cotizar",
          label: "Cotizar",
          icon: <Calculator className="h-4 w-4" />,
          colorClass:
            "bg-[#0D0B21] text-[#DFC793] hover:bg-[#1A163A] border-[#C8A96A]/50",
          onClick: () => handleScrollOrNavigate("cotizador", "/#cotizador"),
        },
        businessWaUrl
          ? {
              id: "whatsapp",
              label: "WhatsApp",
              icon: <MessageCircle className="h-4 w-4" />,
              colorClass:
                "bg-[#25D366] text-slate-950 hover:brightness-105 border-emerald-200/50",
              href: businessWaUrl,
              external: true,
            }
          : {
              id: "whatsapp",
              label: "WhatsApp / Contacto",
              icon: <MessageCircle className="h-4 w-4" />,
              colorClass:
                "bg-[#25D366] text-slate-950 hover:brightness-105 border-emerald-200/50",
              onClick: () => openDrawer(true, "Consulta rápida por proyecto"),
            },
        ...(igUrl
          ? [
              {
                id: "instagram",
                label: "Instagram",
                icon: <InstagramIcon className="h-4 w-4" />,
                colorClass:
                  "bg-gradient-to-tr from-amber-500 via-pink-600 to-violet-600 text-white hover:brightness-110 border-white/25",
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
                icon: <Film className="h-4 w-4" />,
                colorClass:
                  "bg-slate-900 text-white hover:bg-slate-800 border-white/20",
                href: personalTikTokUrl,
                external: true,
              },
            ]
          : []),
        {
          id: "soporte",
          label: "Soporte",
          icon: <LifeBuoy className="h-4 w-4" />,
          colorClass:
            "bg-amber-500 text-slate-950 hover:bg-amber-400 border-amber-200/50",
          onClick: () => openDrawer(true),
        },
      ];

  function renderDockButton(action: DockAction, mobile = false) {
    const circleClass = `flex h-10 w-10 items-center justify-center rounded-full border shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 ${action.colorClass}`;
    const labelClass =
      "pointer-events-none whitespace-nowrap rounded-full border border-black/10 bg-[#0D0B21]/92 px-3 py-1 text-xs font-semibold text-[#FAF8F3] shadow-lg backdrop-blur-sm transition-all duration-150 dark:border-white/15";

    const content = (
      <span className="flex items-center gap-2">
        <span
          className={`${labelClass} ${
            mobile
              ? "opacity-100"
              : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
          }`}
        >
          {action.label}
        </span>
        <span className={circleClass}>{action.icon}</span>
      </span>
    );

    if (action.href) {
      return (
        <a
          key={action.id}
          href={action.href}
          target={action.external ? "_blank" : undefined}
          rel={action.external ? "noopener noreferrer" : undefined}
          aria-label={action.label}
          onClick={() => setSpeedDialOpen(false)}
          className="group flex items-center justify-end"
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={action.id}
        type="button"
        onClick={action.onClick}
        aria-label={action.label}
        className="group flex items-center justify-end"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {!open ? (
        <div className="flex flex-col items-end gap-2.5">
          {/* Desktop Floating Dock */}
          <div className="hidden sm:flex flex-col items-end gap-2">
            {dockActions.map((action) => renderDockButton(action, false))}
          </div>

          {/* Mobile Expandable Speed Dial */}
          {speedDialOpen && (
            <div className="flex sm:hidden flex-col items-end gap-2 pb-1">
              {dockActions.map((action) => renderDockButton(action, true))}
            </div>
          )}

          {/* Primary Bottom Row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeedDialOpen((v) => !v)}
              aria-label={
                speedDialOpen
                  ? "Cerrar accesos rápidos"
                  : "Abrir accesos rápidos"
              }
              className={`flex sm:hidden h-11 w-11 items-center justify-center rounded-full border shadow-xl transition active:scale-95 ${
                speedDialOpen
                  ? "bg-slate-900 text-white border-white/20"
                  : isNexus
                    ? "bg-[#0D131D] text-emerald-300 border-emerald-500/40"
                    : "bg-[#FAF8F3] text-[#43389C] border-[#43389C]/30 dark:bg-[#110F24] dark:text-[#DFC793] dark:border-[#C8A96A]/40"
              }`}
            >
              {speedDialOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openDrawer(false)}
              className={`group flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-xl transition-all hover:scale-105 active:scale-95 ${
                isNexus
                  ? "bg-gradient-to-r from-emerald-500 to-indigo-600 text-white"
                  : isCoaching
                    ? "bg-[#5F6F52] text-[#FBF7F0] dark:bg-[#6E8260]"
                    : "bg-[#43389C] text-[#FAF8F3] dark:bg-indigo-500 dark:text-white"
              }`}
            >
              <Bot className="h-5 w-5" />
              <span className="hidden xs:inline">Asistente IA</span>
              <span className="inline xs:hidden">IA</span>
              <span className="hidden md:inline">&amp; Soporte</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`flex h-[535px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl ${
            isNexus
              ? "border-emerald-500/30 bg-[#0B111A] text-slate-100"
              : isCoaching
                ? "border-[#8C6239]/30 bg-[#FBF7F0] text-[#2C241B] dark:border-[#C8AD8D]/25 dark:bg-[#1C1712] dark:text-[#F4EDE2]"
                : "border-[#43389C]/25 bg-[#FBF9F4] text-[#141224] dark:border-indigo-500/30 dark:bg-[#110F24] dark:text-[#EEF0FF]"
          }`}
        >
          {/* Header */}
          <div
            className={`px-4 py-3 ${
              isNexus
                ? "bg-gradient-to-r from-emerald-900/80 to-indigo-950 border-b border-emerald-500/20 text-white"
                : isCoaching
                  ? "bg-gradient-to-r from-[#5F6F52] to-[#8C6239] text-[#FBF7F0]"
                  : "bg-[#43389C] text-[#FAF8F3] dark:bg-[#1B173D] dark:border-b dark:border-indigo-500/25"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0" />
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
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-black/20 p-1 text-xs font-semibold">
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
                            : "bg-[#43389C] text-[#FAF8F3] dark:bg-indigo-500 dark:text-white"
                          : isNexus
                            ? "bg-white/10 text-slate-100"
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

              <div className="flex gap-1.5 overflow-x-auto px-3 pb-2">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      isNexus
                        ? "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
                        : "border-[#43389C]/25 text-[#43389C] hover:bg-[#43389C]/10 dark:border-indigo-400/35 dark:text-indigo-300"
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
