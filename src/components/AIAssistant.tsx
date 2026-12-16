"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, CheckCircle2, LifeBuoy, Send, Sparkles, X } from "lucide-react";
import { detectSiteHost } from "@/lib/domains";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export default function AIAssistant({
  initialHost = "",
}: {
  initialHost?: string;
}) {
  const pathname = usePathname();
  const hostInfo = detectSiteHost(initialHost);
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
  const [supportMode, setSupportMode] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: isNexus
        ? "¡Hola! Soy el asistente IA de The OG Nexus Vipers. Pregúntame por las reglas Fearless BO3/BO5, modos 1v1 a 5v5, doble validación o abre un ticket de soporte."
        : "¡Hola! Soy el asistente IA de Nesdry Osorio. Te ayudo a cotizar IAs conectadas a Facebook/IG/WhatsApp/Web, programas, servicios contables, UX/UI en Figma o abrir soporte.",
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
        "¿Cómo es la doble validación?",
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

  async function sendMessage(textToSend?: string) {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", text: clean },
    ];
    setMessages(nextMessages);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: pageContext,
          messages: nextMessages,
        }),
      });
      const data = await res.json();
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text:
            data.reply ||
            "Puedo ayudarte con cotizaciones, torneos o soporte. Escríbeme más detalles.",
        },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          text: "Hubo un problema de conexión. Puedes usar el modo Soporte aquí arriba para dejar tu mensaje directo.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function submitSupportTicket(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: isNexus ? "wild-rift" : "servicios",
          name: ticketName,
          email: ticketEmail,
          subject: ticketSubject,
          message: ticketMessage,
        }),
      });
      if (res.ok) {
        setTicketSent(true);
        setTicketName("");
        setTicketEmail("");
        setTicketSubject("");
        setTicketMessage("");
      }
    } finally {
      setLoading(false);
    }
  }

  if (isAdmin) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`group flex items-center gap-2.5 rounded-full px-4 py-3 text-sm font-semibold shadow-xl transition-all hover:scale-105 ${
            isNexus
              ? "bg-gradient-to-r from-emerald-500 to-indigo-600 text-white"
              : isCoaching
                ? "bg-[#5F6F52] text-[#FBF7F0] dark:bg-[#6E8260]"
                : "bg-[#43389C] text-[#FAF8F3] dark:bg-indigo-500 dark:text-white"
          }`}
        >
          <Bot className="h-5 w-5" />
          <span>Asistente IA & Soporte</span>
        </button>
      ) : (
        <div
          className={`flex h-[510px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl ${
            isNexus
              ? "border-emerald-500/30 bg-[#0B111A] text-slate-100"
              : isCoaching
                ? "border-[#8C6239]/30 bg-[#FBF7F0] text-[#2C241B] dark:border-[#C8AD8D]/25 dark:bg-[#1C1712] dark:text-[#F4EDE2]"
                : "border-[#43389C]/25 bg-[#FBF9F4] text-[#141224] dark:border-indigo-500/30 dark:bg-[#110F24] dark:text-[#EEF0FF]"
          }`}
        >
          <div
            className={`flex items-center justify-between px-4 py-3 ${
              isNexus
                ? "bg-gradient-to-r from-emerald-900/70 to-indigo-950 border-b border-emerald-500/20"
                : isCoaching
                  ? "bg-gradient-to-r from-[#5F6F52] to-[#8C6239] text-[#FBF7F0]"
                  : "bg-[#43389C] text-[#FAF8F3] dark:bg-[#1B173D] dark:border-b dark:border-indigo-500/25"
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <div>
                <p className="text-sm font-bold leading-tight">
                  Asistente IA ·{" "}
                  {isNexus
                    ? "Nexus Vipers"
                    : isCoaching
                      ? "Coaching & Paz"
                      : "Estudio Nesdry"}
                </p>
                <p className="text-[11px] opacity-80">
                  Cotizaciones · Torneos · Soporte
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSupportMode((s) => !s);
                  setTicketSent(false);
                }}
                className={`rounded-lg px-2 py-1 text-xs font-medium flex items-center gap-1 transition ${
                  supportMode
                    ? "bg-white text-[#43389C]"
                    : "bg-white/15 hover:bg-white/25"
                }`}
                title="Abrir ticket de soporte"
              >
                <LifeBuoy className="h-3.5 w-3.5" />
                Soporte
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 hover:bg-white/15"
                aria-label="Cerrar asistente"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {supportMode ? (
            <div className="flex-1 overflow-y-auto p-4">
              {ticketSent ? (
                <div className="flex h-full flex-col items-center justify-center text-center gap-3">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                  <p className="font-bold">¡Ticket enviado con éxito!</p>
                  <p className="text-xs opacity-75">
                    Quedó registrado en el panel privado y se envió confirmación
                    a tu correo.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSupportMode(false)}
                    className="rounded-full bg-[#43389C] px-4 py-2 text-xs font-semibold text-white dark:bg-indigo-500"
                  >
                    Volver al chat IA
                  </button>
                </div>
              ) : (
                <form onSubmit={submitSupportTicket} className="space-y-3">
                  <p className="text-xs opacity-80">
                    ¿Problemas con tu correo de validación, duda de partida o
                    seguimiento de proyecto? Deja tu ticket aquí sin exponer tu
                    teléfono.
                  </p>
                  <input
                    required
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="Tu nombre o Nick#Tag"
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white"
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
                        ? "border-white/15 bg-white/5 text-white"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <input
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Asunto (ej. Validación torneo 2v2)"
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <textarea
                    required
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Cuéntanos qué ocurrió..."
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                      isNexus
                        ? "border-white/15 bg-white/5 text-white"
                        : "border-[#43389C]/25 bg-white dark:border-white/15 dark:bg-[#191636]"
                    }`}
                  />
                  <button
                    disabled={loading}
                    type="submit"
                    className={`w-full rounded-xl py-2.5 text-sm font-semibold text-white transition ${
                      isNexus
                        ? "bg-emerald-600 hover:bg-emerald-500"
                        : "bg-[#43389C] hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    }`}
                  >
                    {loading ? "Enviando..." : "Enviar ticket de soporte"}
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
                {loading && (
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
                  disabled={loading}
                  aria-label="Enviar mensaje"
                  className={`rounded-xl p-2 text-white ${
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
