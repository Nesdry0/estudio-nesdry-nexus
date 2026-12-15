"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, CheckCircle2, Plus, Sparkles } from "lucide-react";
import { SERVICES_CATALOG } from "@/lib/default-data";

interface ServiceExtra {
  id: string;
  label: string;
  clp: number;
  usd: number;
}

const MARKET_CONFIG: Record<
  string,
  {
    clp: number;
    usd: number;
    unitLabel: string;
    unitClp: number;
    unitUsd: number;
    extras: ServiceExtra[];
  }
> = {
  "Diseño de Logotipos": {
    clp: 45000,
    usd: 50,
    unitLabel: "Propuestas / Conceptos iniciales",
    unitClp: 15000,
    unitUsd: 17,
    extras: [
      { id: "canva-kit", label: "Kit de marca listo y editable en Canva", clp: 18000, usd: 20 },
      { id: "manual", label: "Manual breve de marca (colores + tipografías)", clp: 20000, usd: 22 },
      { id: "animado", label: "Versión animada para reels/intro", clp: 15000, usd: 17 },
    ],
  },
  "Diseño UX / UI en Figma": {
    clp: 90000,
    usd: 100,
    unitLabel: "Pantallas adicionales en Figma",
    unitClp: 18000,
    unitUsd: 20,
    extras: [
      { id: "prototype", label: "Prototipo interactivo navegable completo", clp: 28000, usd: 32 },
      { id: "dark-mode", label: "Doble tema (Modo Claro + Modo Oscuro)", clp: 25000, usd: 28 },
      { id: "design-sys", label: "Sistema de componentes reutilizables", clp: 30000, usd: 35 },
    ],
  },
  "Edición de Video": {
    clp: 22000,
    usd: 25,
    unitLabel: "Videos adicionales en el pack",
    unitClp: 18000,
    unitUsd: 20,
    extras: [
      { id: "subs", label: "Subtítulos dinámicos + efectos de retención", clp: 8000, usd: 9 },
      { id: "ai-voice", label: "Recursos o voz generativa con IA", clp: 10000, usd: 11 },
      { id: "cover", label: "Portadas personalizadas en Canva", clp: 7000, usd: 8 },
    ],
  },
  "Diseño de Campañas": {
    clp: 55000,
    usd: 62,
    unitLabel: "Piezas gráficas extra en la campaña",
    unitClp: 9000,
    unitUsd: 10,
    extras: [
      { id: "canva-tpl", label: "Plantillas 100% editables en Canva para tu equipo", clp: 22000, usd: 25 },
      { id: "ai-assets", label: "Visuales generativos con IA a medida", clp: 18000, usd: 20 },
      { id: "copy", label: "Textos persuasivos (copy) + llamados a la acción", clp: 15000, usd: 17 },
    ],
  },
  "Automatización con IA y Bots de Venta": {
    clp: 120000,
    usd: 135,
    unitLabel: "Canales extra conectados (FB / IG / WhatsApp / Web)",
    unitClp: 35000,
    unitUsd: 40,
    extras: [
      { id: "catalog", label: "Catálogo de productos y flujo de compras guiado", clp: 40000, usd: 45 },
      { id: "sheets-db", label: "Registro automático en base de datos o Planilla", clp: 25000, usd: 28 },
      { id: "handoff", label: "Derivación inteligente a asesor humano", clp: 20000, usd: 22 },
    ],
  },
  "Desarrollo de Programas y Sistemas": {
    clp: 150000,
    usd: 170,
    unitLabel: "Módulos o vistas adicionales del sistema",
    unitClp: 40000,
    unitUsd: 45,
    extras: [
      { id: "auth", label: "Login seguro de usuarios / roles y panel admin", clp: 45000, usd: 50 },
      { id: "db-api", label: "Base de datos SQL/NoSQL + API REST protegida", clp: 50000, usd: 56 },
      { id: "ia-mod", label: "Módulo de IA o analítica integrada", clp: 45000, usd: 50 },
    ],
  },
  "Servicios Contables": {
    clp: 45000,
    usd: 50,
    unitLabel: "Cuentas o bloques mensuales adicionales",
    unitClp: 15000,
    unitUsd: 17,
    extras: [
      { id: "conciliacion", label: "Conciliaciones bancarias detalladas", clp: 25000, usd: 28 },
      { id: "costos", label: "Planilla automatizada de ingresos, costos y punto de equilibrio", clp: 30000, usd: 34 },
      { id: "orden", label: "Ordenamiento histórico / regularización de registros", clp: 35000, usd: 40 },
    ],
  },
};

const URGENCY_MULTIPLIER: Record<string, { label: string; factor: number }> = {
  normal: { label: "Estándar (5 a 10 días)", factor: 1 },
  rapido: { label: "Prioritario (2 a 4 días)", factor: 1.25 },
};

export default function QuoteCalculator({
  preselectedService,
  onServiceChange,
}: {
  preselectedService?: string;
  onServiceChange?: (serviceId: string) => void;
}) {
  const [localService, setLocalService] = useState(
    preselectedService || SERVICES_CATALOG[0].id
  );
  const service = preselectedService ?? localService;
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [extraUnits, setExtraUnits] = useState(0);
  const [urgency, setUrgency] = useState<keyof typeof URGENCY_MULTIPLIER>("normal");
  const [currency, setCurrency] = useState<"CLP" | "USD">("CLP");

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setClientName((prev) => prev || data.user.name || "");
          setClientEmail((prev) => prev || data.user.email || "");
        }
      })
      .catch(() => {});
  }, []);

  const config = MARKET_CONFIG[service] ?? MARKET_CONFIG["Diseño de Logotipos"];

  const setService = (next: string) => {
    setLocalService(next);
    setSelectedExtras([]);
    setExtraUnits(0);
    onServiceChange?.(next);
  };

  function toggleExtra(id: string) {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const estimatedRange = useMemo(() => {
    const extrasClp = config.extras
      .filter((e) => selectedExtras.includes(e.id))
      .reduce((acc, e) => acc + e.clp, 0);
    const extrasUsd = config.extras
      .filter((e) => selectedExtras.includes(e.id))
      .reduce((acc, e) => acc + e.usd, 0);

    const factor = URGENCY_MULTIPLIER[urgency].factor;

    if (currency === "CLP") {
      const subtotal = (config.clp + extrasClp + extraUnits * config.unitClp) * factor;
      const min = Math.round(subtotal / 1000) * 1000;
      const max = Math.round((min * 1.18) / 1000) * 1000;
      return `$${min.toLocaleString("es-CL")} – $${max.toLocaleString("es-CL")} CLP`;
    }
    const subtotalUsd = (config.usd + extrasUsd + extraUnits * config.unitUsd) * factor;
    const min = Math.round(subtotalUsd);
    const max = Math.round(min * 1.2);
    return `$${min} – $${max} USD`;
  }, [config, selectedExtras, extraUnits, urgency, currency]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const activeExtraLabels = config.extras
      .filter((e) => selectedExtras.includes(e.id))
      .map((e) => e.label);

    const scopeSummary = [
      `Base mercado`,
      ...(extraUnits > 0 ? [`+${extraUnits} ${config.unitLabel}`] : []),
      ...activeExtraLabels,
    ].join(" · ");

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName,
          client_email: clientEmail,
          service,
          scope: scopeSummary,
          urgency: URGENCY_MULTIPLIER[urgency].label,
          currency,
          estimated_range: estimatedRange,
          details,
          source: "calculator",
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "No se pudo enviar tu cotización.");
      }
      setSubmitted(true);
      setDetails("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="cotizador" className="py-16">
      <div className="mx-auto max-w-5xl rounded-3xl border border-[#43389C]/20 bg-white p-6 shadow-md dark:border-indigo-500/25 dark:bg-[#110F24] sm:p-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
              <Calculator className="h-3.5 w-3.5" />
              Cotizador Modular · Valores de Mercado
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-bold text-[#141224] dark:text-white sm:text-4xl">
              Ajustado exactamente{" "}
              <span className="italic text-[#43389C] dark:text-indigo-400">
                a lo que pides
              </span>
            </h2>
            <p className="mt-1 text-xs text-[#141224]/70 dark:text-slate-300">
              Evaluado según valores reales del mercado: si sumas más canales,
              módulos o entregables, el estimado se ajusta de forma transparente.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#43389C]/25 bg-[#FAF8F3] p-1 dark:border-indigo-500/30 dark:bg-[#060510]">
            {(["CLP", "USD"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`rounded-full px-4 py-1 text-xs font-bold transition ${
                  currency === curr
                    ? "bg-[#43389C] text-white dark:bg-indigo-500"
                    : "text-[#141224]/70 hover:text-[#43389C] dark:text-slate-300"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#43389C] dark:text-indigo-300">
                1. Servicio principal
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SERVICES_CATALOG.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setService(item.id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      service === item.id
                        ? "border-[#43389C] bg-[#EEF0FF] text-[#43389C] font-bold dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "border-[#141224]/15 bg-white hover:border-[#43389C]/40 dark:border-white/10 dark:bg-[#0A0918] dark:text-slate-200"
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#43389C] dark:text-indigo-300">
                2. Extras según lo que necesites (suma al presupuesto)
              </label>
              <div className="mt-2 space-y-2">
                {config.extras.map((extra) => {
                  const checked = selectedExtras.includes(extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      onClick={() => toggleExtra(extra.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        checked
                          ? "border-[#43389C] bg-[#EEF0FF] text-[#43389C] font-semibold dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200"
                          : "border-[#141224]/15 bg-white hover:border-[#43389C]/40 dark:border-white/10 dark:bg-[#0A0918] dark:text-slate-300"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="h-3.5 w-3.5 shrink-0" />
                        {extra.label}
                      </span>
                      <span className="shrink-0 font-bold">
                        {currency === "CLP"
                          ? `+$${extra.clp.toLocaleString("es-CL")}`
                          : `+$${extra.usd} USD`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#141224]/15 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0A0918]">
              <div className="text-xs">
                <span className="font-semibold block">{config.unitLabel}</span>
                <span className="opacity-65">
                  {currency === "CLP"
                    ? `+$${config.unitClp.toLocaleString("es-CL")} CLP c/u`
                    : `+$${config.unitUsd} USD c/u`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExtraUnits((u) => Math.max(0, u - 1))}
                  className="h-7 w-7 rounded-full border border-[#43389C]/30 font-bold text-sm dark:border-indigo-400/40"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-bold">
                  {extraUnits}
                </span>
                <button
                  type="button"
                  onClick={() => setExtraUnits((u) => Math.min(10, u + 1))}
                  className="h-7 w-7 rounded-full border border-[#43389C]/30 font-bold text-sm dark:border-indigo-400/40"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#43389C] dark:text-indigo-300">
                3. Tiempo de entrega
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {Object.entries(URGENCY_MULTIPLIER).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setUrgency(key as keyof typeof URGENCY_MULTIPLIER)
                    }
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      urgency === key
                        ? "border-[#43389C] bg-[#EEF0FF] text-[#43389C] font-semibold dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "border-[#141224]/15 bg-white hover:border-[#43389C]/40 dark:border-white/10 dark:bg-[#0A0918] dark:text-slate-300"
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#43389C]/25 bg-[#EEF0FF] p-4 dark:border-indigo-500/35 dark:bg-indigo-950/60">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#43389C] dark:text-indigo-300">
                Rango estimado según tu selección
              </p>
              <p className="mt-1 text-2xl font-bold text-[#141224] dark:text-white">
                {estimatedRange}
              </p>
              <p className="mt-1 text-xs opacity-75">
                Mientras más funcionalidades pidas, mayor es la inversión y
                alcance del proyecto.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-6 dark:border-white/10 dark:bg-[#0A0918]">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center text-center gap-3 py-8">
                <CheckCircle2 className="h-12 w-12 text-[#43389C] dark:text-indigo-400" />
                <h3 className="text-xl font-bold">¡Cotización enviada!</h3>
                <p className="text-sm opacity-75 max-w-sm">
                  Tu solicitud quedó registrada (también puedes seguirla en{" "}
                  <strong>Mi Cuenta</strong>) y te enviamos confirmación al
                  correo.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 rounded-full bg-[#43389C] px-5 py-2 text-sm font-semibold text-white dark:bg-indigo-500"
                >
                  Hacer otra cotización
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-[#43389C] dark:text-indigo-400" />
                  <span>Envíame tu idea para afinar detalles</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold opacity-80">
                    Tu nombre o marca
                  </label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. Camila · Tienda Flora"
                    className="mt-1 w-full rounded-xl border border-[#43389C]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#43389C] dark:border-white/15 dark:bg-[#141229]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold opacity-80">
                    Correo para recibir confirmación
                  </label>
                  <input
                    required
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    className="mt-1 w-full rounded-xl border border-[#43389C]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#43389C] dark:border-white/15 dark:bg-[#141229]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold opacity-80">
                    Cuéntame sobre tu proyecto
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="¿Qué módulos o canales necesitas? ¿Fecha ideal?"
                    className="mt-1 w-full rounded-xl border border-[#43389C]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#43389C] dark:border-white/15 dark:bg-[#141229]"
                  />
                </div>

                {error && <p className="text-xs text-red-500">{error}</p>}

                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full rounded-full bg-[#43389C] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#352C7D] disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {submitting
                    ? "Enviando solicitud..."
                    : "Solicitar cotización formal"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
