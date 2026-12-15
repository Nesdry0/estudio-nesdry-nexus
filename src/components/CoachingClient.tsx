"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Feather,
  HeartHandshake,
  Leaf,
  Lock,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";
import { SiteSettings } from "@/lib/types";
import AnimatedBackdrop from "./AnimatedBackdrop";
import Tilt3DCard from "./Tilt3DCard";

const ZEN_MARQUEE = [
  "Paz Interior",
  "Concentración Profunda",
  "Claridad Mental",
  "Respiración Consciente",
  "Propósito & Acción",
  "Calma en Movimiento",
];

const INTENTIONS = [
  {
    id: "focus",
    label: "Concentrarme para estudiar o trabajar",
    affirmation:
      "Elijo una sola prioridad ahora. Mi mente está serena, presente y enfocada.",
  },
  {
    id: "calm",
    label: "Soltar estrés y ordenar mi mente",
    affirmation:
      "Suelto lo que no depende de mí en este instante. Respiro espacio y claridad.",
  },
  {
    id: "purpose",
    label: "Conectar con mi propósito",
    affirmation:
      "Avanzo a mi ritmo con pasos concretos, honestos y sostenibles.",
  },
];

type BreathPhase = "inhale" | "hold" | "exhale";

const PHASE_DURATION: Record<BreathPhase, number> = {
  inhale: 4,
  hold: 4,
  exhale: 6,
};

const PHASE_LABEL: Record<BreathPhase, string> = {
  inhale: "Inhala suave",
  hold: "Sostén en calma",
  exhale: "Exhala lento",
};

const NEXT_PHASE: Record<BreathPhase, BreathPhase> = {
  inhale: "hold",
  hold: "exhale",
  exhale: "inhale",
};

export default function CoachingClient({
  settings,
}: {
  settings: SiteSettings;
}) {
  const [selectedIntention, setSelectedIntention] = useState(INTENTIONS[0].id);
  const [breathingActive, setBreathingActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>("inhale");
  const [secondsLeft, setSecondsLeft] = useState(PHASE_DURATION.inhale);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhase((currentPhase) => {
          const next = NEXT_PHASE[currentPhase];
          if (currentPhase === "exhale") {
            setCyclesCompleted((c) => c + 1);
          }
          setSecondsLeft(PHASE_DURATION[next]);
          return next;
        });
        return 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [breathingActive]);

  function resetBreathing() {
    setBreathingActive(false);
    setPhase("inhale");
    setSecondsLeft(PHASE_DURATION.inhale);
    setCyclesCompleted(0);
  }

  if (!settings.coaching_enabled) {
    return (
      <div className="coaching-earth-bg relative flex min-h-[75vh] items-center justify-center px-4 py-16 text-[#2C241B] dark:text-[#F4EDE2]">
        <AnimatedBackdrop variant="coaching" />
        <div className="max-w-md rounded-3xl border border-[#8C6239]/25 bg-[#FBF7F0]/92 p-8 text-center shadow-lg backdrop-blur-md dark:border-[#C8AD8D]/25 dark:bg-[#1C1712]/92">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7ECE2] text-[#5F6F52] dark:bg-[#2A3325] dark:text-[#A3B899]">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="font-editorial mt-4 text-3xl font-bold">
            Espacio en preparación
          </h1>
          <p className="mt-2 text-sm leading-relaxed opacity-80">
            Este espacio de calma y acompañamiento está temporalmente pausado
            desde administración.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#5F6F52] px-5 py-2.5 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#4F5D44] dark:bg-[#6E8260]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al Estudio Creativo
          </Link>
        </div>
      </div>
    );
  }

  const activeIntention =
    INTENTIONS.find((i) => i.id === selectedIntention) ?? INTENTIONS[0];

  const orbScaleClass = !breathingActive
    ? "animate-breathe-zen scale-100"
    : phase === "inhale"
      ? "scale-115"
      : phase === "hold"
        ? "scale-115"
        : "scale-90";

  return (
    <div className="coaching-earth-bg relative min-h-screen overflow-hidden text-[#2C241B] dark:text-[#F4EDE2]">
      <AnimatedBackdrop variant="coaching" />

      {/* Cinta serena en movimiento */}
      <div className="overflow-hidden border-b border-[#8C6239]/20 bg-[#5F6F52] py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#FBF7F0] dark:border-[#C8AD8D]/20 dark:bg-[#2A3325] dark:text-[#E5EBDF]">
        <div
          className="animate-marquee gap-10 px-4"
          style={{ animationDuration: "38s" }}
        >
          {[...ZEN_MARQUEE, ...ZEN_MARQUEE].map((item, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-3">
              <Leaf className="h-3.5 w-3.5 opacity-80" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero en tonos tierra */}
        <section className="rounded-[2rem] border border-[#8C6239]/25 bg-[#FBF7F0]/90 p-7 shadow-lg backdrop-blur-md dark:border-[#C8AD8D]/25 dark:bg-[#1C1712]/92 sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5F6F52]/30 bg-[#E7ECE2] px-4 py-1.5 text-xs font-bold text-[#4A5840] dark:border-[#8FA882]/30 dark:bg-[#2A3325] dark:text-[#B8CCA9]">
              <HeartHandshake className="h-4 w-4" />
              Coaching · Concentración & Paz Interior
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6239] dark:text-[#D4A97E]">
              <Sun className="h-4 w-4" />
              Ritmo consciente · Calma en movimiento
            </span>
          </div>

          <h1 className="font-editorial mt-5 text-4xl font-bold leading-tight sm:text-5xl">
            Claridad, concentración y{" "}
            <span className="italic text-[#5F6F52] dark:text-[#A3B899]">
              paz en movimiento
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#2C241B]/80 dark:text-[#F4EDE2]/80">
            Un refugio cálido en tonos tierra para bajar el ruido mental,
            recuperar tu enfoque antes de crear o estudiar y transformar tus
            metas en pasos reales con serenidad.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#respiracion"
              className="inline-flex items-center gap-2 rounded-full bg-[#5F6F52] px-6 py-3 text-sm font-semibold text-[#FBF7F0] shadow-sm transition hover:bg-[#4F5D44] dark:bg-[#6E8260] dark:hover:bg-[#5E7052]"
            >
              <Wind className="h-4 w-4" />
              Hacer pausa de respiración 4-4-6
            </a>
            <a
              href={`mailto:${settings.contact_email}?subject=Sesi%C3%B3n%20de%20Coaching%20y%20Claridad`}
              className="inline-flex items-center gap-2 rounded-full border border-[#8C6239]/35 bg-white/75 px-5 py-3 text-sm font-semibold text-[#6F4C2B] transition hover:bg-[#EFE4D4] dark:border-[#D4A97E]/35 dark:bg-[#261F17] dark:text-[#E7C9A9] dark:hover:bg-[#31281E]"
            >
              <Mail className="h-4 w-4" />
              Agendar conversación 1 a 1
            </a>
          </div>
        </section>

        {/* Widget Interactivo: Pausa de Concentración 4-4-6 */}
        <section
          id="respiracion"
          className="rounded-[2rem] border border-[#8C6239]/25 bg-[#FBF7F0]/90 p-7 shadow-lg backdrop-blur-md dark:border-[#C8AD8D]/25 dark:bg-[#1C1712]/92 sm:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#8C6239] dark:text-[#D4A97E]">
                <Feather className="h-4 w-4" />
                Pausa de Concentración
              </span>
              <h2 className="font-editorial text-3xl font-bold sm:text-4xl">
                Respiración guiada 4 · 4 · 6
              </h2>
              <p className="text-sm leading-relaxed text-[#2C241B]/75 dark:text-[#F4EDE2]/75">
                Elige tu intención de hoy y deja que el círculo salvia guíe tu
                respiración: 4 segundos inhalando, 4 sosteniendo y 6 exhalando
                para activar calma y foco profundo.
              </p>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5F6F52] dark:text-[#A3B899]">
                  1. ¿Qué necesitas ahora?
                </p>
                <div className="flex flex-col gap-2">
                  {INTENTIONS.map((item) => {
                    const active = item.id === selectedIntention;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedIntention(item.id)}
                        className={`rounded-2xl border px-4 py-2.5 text-left text-xs font-semibold transition ${
                          active
                            ? "border-[#5F6F52] bg-[#E7ECE2] text-[#2C241B] dark:border-[#A3B899] dark:bg-[#2A3325] dark:text-[#F4EDE2]"
                            : "border-[#8C6239]/20 bg-white/60 text-[#2C241B]/75 hover:border-[#5F6F52]/50 dark:border-[#C8AD8D]/15 dark:bg-[#14100C]/60 dark:text-[#F4EDE2]/75"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#8C6239]/20 bg-[#F3EADF]/80 p-4 text-xs italic leading-relaxed text-[#5C4328] dark:border-[#C8AD8D]/20 dark:bg-[#241D15] dark:text-[#E5D3BD]">
                “{activeIntention.affirmation}”
              </div>
            </div>

            {/* Esfera viva de respiración */}
            <div className="flex flex-col items-center justify-center space-y-6 lg:col-span-6">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div className="animate-spin-slow absolute inset-2 rounded-full border border-dashed border-[#8C6239]/35 dark:border-[#D4A97E]/30" />
                <div
                  className={`absolute h-48 w-48 rounded-full bg-gradient-to-br from-[#6B7F5E]/35 via-[#A3B899]/25 to-[#B8845A]/30 blur-md transition-transform duration-1000 ease-in-out ${orbScaleClass}`}
                />
                <div
                  className={`relative flex h-44 w-44 flex-col items-center justify-center rounded-full border border-[#5F6F52]/40 bg-gradient-to-br from-[#FBF7F0] to-[#E7ECE2] text-center shadow-xl transition-transform duration-1000 ease-in-out dark:border-[#A3B899]/40 dark:from-[#262E22] dark:to-[#1C1712] ${orbScaleClass}`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#8C6239] dark:text-[#D4A97E]">
                    {breathingActive ? PHASE_LABEL[phase] : "Listo para respirar"}
                  </span>
                  <span className="font-editorial mt-1 text-5xl font-bold text-[#5F6F52] dark:text-[#A3B899]">
                    {breathingActive ? `${secondsLeft}s` : "4·4·6"}
                  </span>
                  <span className="mt-1 text-[11px] opacity-70">
                    Ciclos completados: {cyclesCompleted}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setBreathingActive((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#5F6F52] px-6 py-2.5 text-xs font-bold text-[#FBF7F0] shadow transition hover:bg-[#4F5D44] dark:bg-[#6E8260]"
                >
                  {breathingActive ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pausar respiración guiada
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Iniciar respiración guiada
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetBreathing}
                  aria-label="Reiniciar respiración"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8C6239]/30 px-4 py-2.5 text-xs font-semibold text-[#6F4C2B] hover:bg-[#EFE4D4] dark:border-[#D4A97E]/30 dark:text-[#E7C9A9] dark:hover:bg-[#261F17]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reiniciar
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Pilares en Tarjetas 3D Tierra */}
        <section className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: <Compass className="h-5 w-5" />,
              title: "Concentración & Orden Mental",
              desc: "Estrategias prácticas para priorizar lo importante, salir de la saturación digital y sostener bloques de enfoque sin agotarte.",
            },
            {
              icon: <Wind className="h-5 w-5" />,
              title: "Paz Interior & Energía",
              desc: "Pausas conscientes, regulación emocional y hábitos diarios en equilibrio para trabajar y estudiar desde la serenidad.",
            },
            {
              icon: <Sparkles className="h-5 w-5" />,
              title: "Propósito & Hábitos Reales",
              desc: "Conversaciones 1 a 1 cercanas para transformar ideas en metas claras, hábitos sostenibles y acción coherente.",
            },
          ].map((pillar) => (
            <Tilt3DCard
              key={pillar.title}
              glowColor="rgba(107, 127, 94, 0.25)"
              className="rounded-3xl border border-[#8C6239]/25 bg-[#FBF7F0]/90 p-6 shadow-md backdrop-blur-md dark:border-[#C8AD8D]/25 dark:bg-[#1C1712]/92"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E7ECE2] text-[#5F6F52] dark:bg-[#2A3325] dark:text-[#A3B899]">
                {pillar.icon}
              </span>
              <h3 className="mt-4 text-lg font-bold">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2C241B]/75 dark:text-[#F4EDE2]/75">
                {pillar.desc}
              </p>
            </Tilt3DCard>
          ))}
        </section>

        {/* Bloque de Reserva / Conversación */}
        <section className="flex flex-col gap-5 rounded-[2rem] border border-[#8C6239]/25 bg-[#EDE2D3]/90 p-7 backdrop-blur-md dark:border-[#C8AD8D]/25 dark:bg-[#221C16]/92 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="max-w-xl">
            <h2 className="font-editorial text-2xl font-bold sm:text-3xl">
              ¿Conversamos en una sesión 1 a 1?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#2C241B]/80 dark:text-[#F4EDE2]/80">
              Escríbeme directo a <strong>{settings.contact_email}</strong> o
              abre el botón <strong>Soporte</strong> dentro del Asistente IA en
              la esquina inferior derecha para coordinar tu horario con calma.
            </p>
          </div>
          <a
            href={`mailto:${settings.contact_email}?subject=Reserva%20Coaching%20Nesdry`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#8C6239] px-6 py-3 text-sm font-semibold text-[#FBF7F0] shadow transition hover:bg-[#734F2D] dark:bg-[#B8845A] dark:text-[#16120E]"
          >
            <Mail className="h-4 w-4" />
            Escribir por correo
          </a>
        </section>
      </div>
    </div>
  );
}
