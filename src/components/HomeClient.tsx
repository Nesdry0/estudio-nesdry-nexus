"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Calculator,
  Code2,
  Compass,
  Film,
  LayoutGrid,
  LayoutTemplate,
  Megaphone,
  PenTool,
  Sparkles,
  Swords,
  User,
} from "lucide-react";
import { SERVICES_CATALOG } from "@/lib/default-data";
import { PortfolioProject, SiteSettings } from "@/lib/types";
import AnimatedBackdrop from "./AnimatedBackdrop";
import BrandLogo from "./BrandLogo";
import InteractiveCarousel from "./InteractiveCarousel";
import PortfolioSection from "./PortfolioSection";
import QuoteCalculator from "./QuoteCalculator";
import Tilt3DCard from "./Tilt3DCard";

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  "Diseño de Logotipos": <PenTool className="h-5 w-5" />,
  "Diseño UX / UI en Figma": <LayoutTemplate className="h-5 w-5" />,
  "Edición de Video": <Film className="h-5 w-5" />,
  "Diseño de Campañas": <Megaphone className="h-5 w-5" />,
  "Automatización con IA y Bots de Venta": <Bot className="h-5 w-5" />,
  "Desarrollo de Programas y Sistemas": <Code2 className="h-5 w-5" />,
  "Servicios Contables": <Calculator className="h-5 w-5" />,
};

const MARQUEE_ITEMS = [
  "Canva & Plantillas Editables",
  "UX/UI en Figma",
  "Bots IA en WhatsApp · IG · FB · Web",
  "Programas & APIs a Medida",
  "Servicios Contables",
  "Edición de Video con IA",
  "Diseño de Logotipos",
];

export default function HomeClient({
  settings,
  portfolioItems,
}: {
  settings: SiteSettings;
  portfolioItems: PortfolioProject[];
}) {
  const [selectedService, setSelectedService] = useState<string>(
    SERVICES_CATALOG[0].id
  );
  const [showAllServices, setShowAllServices] = useState(false);

  function jumpToQuote(serviceId: string) {
    setSelectedService(serviceId);
    const el = document.getElementById("cotizador");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  const serviceCards = SERVICES_CATALOG.map((service) => (
    <Tilt3DCard
      key={service.id}
      glowColor="rgba(99, 102, 241, 0.24)"
      className="h-full rounded-3xl border border-[#43389C]/20 bg-white p-6 shadow-sm dark:border-indigo-500/25 dark:bg-[#110F24]"
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#43389C] text-white shadow-sm dark:bg-indigo-500">
              {SERVICE_ICONS[service.id]}
            </span>
            <div className="text-right">
              <span className="block text-xs font-bold text-[#43389C] dark:text-indigo-300">
                {service.priceClp}
              </span>
              <span className="block text-[11px] text-[#141224]/60 dark:text-slate-400">
                {service.priceUsd}
              </span>
            </div>
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#141224] dark:text-white">
            {service.title}
          </h3>
          <p className="text-xs font-semibold text-[#43389C] dark:text-indigo-300">
            {service.subtitle}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#141224]/75 dark:text-slate-300">
            {service.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => jumpToQuote(service.id)}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#43389C] hover:underline dark:text-indigo-300"
        >
          Cotizar {service.title}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </Tilt3DCard>
  ));

  return (
    <div className="paper-grain relative min-h-screen overflow-hidden">
      <AnimatedBackdrop variant="editorial" />

      {/* Cinta continua en movimiento */}
      <div className="overflow-hidden border-b border-[#43389C]/15 bg-[#43389C] py-2 text-xs font-bold uppercase tracking-wider text-white dark:border-indigo-500/20 dark:bg-indigo-950/90 dark:text-indigo-200">
        <div className="animate-marquee gap-8 px-4">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 shrink-0">
              <Sparkles className="h-3.5 w-3.5 opacity-80" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero Minimalista: Solo tu nombre + logo animado + arte 3D */}
        <section className="relative overflow-hidden rounded-[2rem] border border-[#43389C]/20 bg-white/90 p-7 shadow-lg backdrop-blur-sm dark:border-indigo-500/30 dark:bg-[#110F24]/95 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-4">
                <BrandLogo size="lg" />
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#43389C]/30 bg-[#EEF0FF] px-3.5 py-1 text-xs font-semibold text-[#43389C] dark:border-indigo-400/35 dark:bg-indigo-500/20 dark:text-indigo-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    Estudio Creativo & Digital
                  </span>
                  <h1 className="font-editorial text-4xl font-bold leading-none text-[#141224] dark:text-white sm:text-6xl">
                    {settings.site_title}
                  </h1>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "Canva & Plantillas",
                  "UX/UI en Figma",
                  "IA Creativa & Bots",
                  "Logotipos & Branding",
                  "Programación",
                  "Servicios Contables",
                ].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-[#43389C]/20 bg-[#FAF8F3] px-3 py-1 text-xs font-semibold text-[#141224]/85 dark:border-indigo-400/25 dark:bg-[#1A1738] dark:text-indigo-100"
                  >
                    {pill}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#cotizador"
                  className="inline-flex items-center gap-2 rounded-full bg-[#43389C] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  Cotizar mi proyecto
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#portafolio"
                  className="inline-flex items-center gap-2 rounded-full border border-[#43389C]/30 bg-white px-5 py-3 text-sm font-semibold text-[#43389C] transition hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:bg-transparent dark:text-indigo-300 dark:hover:bg-white/5"
                >
                  Ver portafolio 3D
                </a>
                <Link
                  href="/sobre-mi"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#43389C] hover:underline dark:text-indigo-300"
                >
                  Conoce mi historia en Sobre mí →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Tilt3DCard
                glowColor="rgba(99, 102, 241, 0.35)"
                className="animate-float-slow mx-auto max-w-sm overflow-hidden rounded-3xl border border-[#43389C]/30 bg-[#0E0B24] shadow-2xl dark:border-indigo-400/40"
              >
                <img
                  src="/images/hero-3d-studio.jpg"
                  alt="Arte 3D Estudio Creativo Nesdry Osorio"
                  className="h-auto w-full object-cover"
                />
              </Tilt3DCard>
            </div>
          </div>
        </section>

        {/* Catálogo de Servicios en Carrusel 3D Interactivo */}
        <section id="servicios" className="pt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#43389C] dark:text-indigo-300">
                Soluciones Integrales
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-bold text-[#141224] dark:text-white sm:text-4xl">
                Servicios con valores de mercado
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowAllServices((prev) => !prev)}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#43389C]/30 bg-white px-4 py-1.5 text-xs font-semibold text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:bg-[#110F24] dark:text-indigo-300"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {showAllServices ? "Ver como carrusel" : "Ver los 7 en grilla"}
            </button>
          </div>

          <div className="mt-6">
            {showAllServices ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {serviceCards}
              </div>
            ) : (
              <InteractiveCarousel autoPlay label="Carrusel de servicios">
                {serviceCards}
              </InteractiveCarousel>
            )}
          </div>
        </section>

        {/* Portafolio Dinámico (Programas + BraveNest Lobito + UX/UI) */}
        <PortfolioSection items={portfolioItems} />

        {/* Cotizador Interactivo Modular */}
        <QuoteCalculator
          preselectedService={selectedService}
          onServiceChange={setSelectedService}
        />

        {/* Hub hacia los otros mundos */}
        <section className="py-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#43389C] dark:text-indigo-300">
            <Compass className="h-4 w-4" />
            <span>Mis otros mundos</span>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <Tilt3DCard
              glowColor="rgba(16, 185, 129, 0.28)"
              className="rounded-3xl border border-emerald-500/35 bg-[#0A0F16] p-7 text-white"
            >
              <Link
                href="/wild-rift?espacio=arena"
                className="group flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                    <Swords className="h-4 w-4" />
                    <span>Torneos de Wild Rift Chile</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold">
                    {settings.community_name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Elige a tu campeón favorito como guía, explora los torneos
                    Fearless BO3/BO5 (1v1 a 5v5), jugadas en TikTok y nuestra
                    familia en Discord.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform">
                  Entrar a la arena
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </Tilt3DCard>

            <Tilt3DCard
              glowColor="rgba(99, 102, 241, 0.25)"
              className="rounded-3xl border border-[#43389C]/25 bg-white p-7 text-[#141224] dark:border-indigo-500/30 dark:bg-[#110F24] dark:text-white"
            >
              <Link
                href="/sobre-mi"
                className="group flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#43389C] dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
                    <User className="h-4 w-4" />
                    <span>Historia & Trayectoria</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold">
                    Sobre mí · Analista Programadora & Técnica en Contabilidad
                  </h3>
                  <p className="mt-2 text-sm text-[#141224]/75 dark:text-slate-300">
                    Actualmente en Práctica Profesional y próximamente
                    Ingeniera en Informática. Conoce mis programas, servicios
                    contables e IAs.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#43389C] dark:text-indigo-300 group-hover:translate-x-1 transition-transform">
                  Ir a Sobre mí
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </Tilt3DCard>
          </div>
        </section>
      </div>
    </div>
  );
}
