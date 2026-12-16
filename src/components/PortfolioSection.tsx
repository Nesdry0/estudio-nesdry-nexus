"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Code2,
  ExternalLink,
  Eye,
  Layers,
  LayoutTemplate,
  Sparkles,
  X,
} from "lucide-react";
import { PortfolioProject } from "@/lib/types";
import InteractiveCarousel from "./InteractiveCarousel";
import Tilt3DCard from "./Tilt3DCard";

export default function PortfolioSection({
  items,
}: {
  items: PortfolioProject[];
}) {
  const [filter, setFilter] = useState<string>("Todos");
  const [activeFigmaModal, setActiveFigmaModal] =
    useState<PortfolioProject | null>(null);

  const categories = [
    "Todos",
    "Programas & Sistemas",
    "UX/UI & Canva",
    "Branding & IA",
  ];
  const visible =
    filter === "Todos" ? items : items.filter((i) => i.category === filter);

  const cards = visible.map((item) => {
    const isWolf = item.id === "port-bravenest" || item.image.includes("wolf");
    return (
      <Tilt3DCard
        key={item.id}
        glowColor="rgba(99, 102, 241, 0.24)"
        className="h-full overflow-hidden rounded-3xl border border-[#43389C]/20 bg-white p-5 shadow-sm dark:border-indigo-500/25 dark:bg-[#110F24]"
      >
        <article className="flex h-full flex-col justify-between">
          <div>
            {item.image && (
              <div className="relative mb-4 overflow-hidden rounded-2xl border border-[#43389C]/15 bg-[#0E0B24] aspect-[16/10]">
                {item.image.startsWith("data:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 hover:scale-105 ${
                      isWolf ? "animate-bob" : ""
                    }`}
                  />
                ) : (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 88vw, 360px"
                    className={`object-cover transition-transform duration-500 hover:scale-105 ${
                      isWolf ? "animate-bob" : ""
                    }`}
                  />
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#43389C] dark:text-indigo-300">
                {item.category}
              </span>
              <span className="text-[11px] text-[#141224]/60 dark:text-slate-400">
                {item.subtitle}
              </span>
            </div>

            <h3 className="mt-2 text-lg font-bold text-[#141224] dark:text-white">
              {item.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#141224]/75 dark:text-slate-300">
              {item.description}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#43389C]/10 dark:border-white/10">
            <div className="flex flex-wrap gap-1">
              {item.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-200"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {item.repo_url && (
                <a
                  href={item.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#43389C]/25 px-2.5 py-1 text-[11px] font-semibold text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/30 dark:text-indigo-300 dark:hover:bg-white/5"
                >
                  <Code2 className="h-3 w-3" />
                  Código
                </a>
              )}
              {item.demo_url && (
                <a
                  href={item.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#43389C] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-indigo-500"
                >
                  <ExternalLink className="h-3 w-3" />
                  Ver
                </a>
              )}
              {item.category === "UX/UI & Canva" && (
                <button
                  type="button"
                  onClick={() => setActiveFigmaModal(item)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#43389C] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <LayoutTemplate className="h-3 w-3" />
                  Flujo Figma
                </button>
              )}
            </div>
          </div>
        </article>
      </Tilt3DCard>
    );
  });

  return (
    <section id="portafolio" className="py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
            <Layers className="h-3.5 w-3.5" />
            Portafolio & Programas 3D
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-bold text-[#141224] dark:text-white sm:text-4xl">
            Programas reales,{" "}
            <span className="italic text-[#43389C] dark:text-indigo-400">
              Canva y Figma
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === cat
                  ? "bg-[#43389C] text-white dark:bg-indigo-500"
                  : "border border-[#43389C]/25 bg-white text-[#141224]/80 hover:border-[#43389C] dark:border-white/15 dark:bg-[#110F24] dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {cards.length > 0 ? (
          <InteractiveCarousel label="Carrusel de portafolio">
            {cards}
          </InteractiveCarousel>
        ) : (
          <div className="rounded-3xl border border-[#43389C]/15 bg-white/80 p-8 text-center text-sm text-[#141224]/70 dark:border-indigo-500/20 dark:bg-[#110F24]/80 dark:text-slate-300">
            Próximamente nuevos proyectos publicados en esta categoría.
          </div>
        )}
      </div>

      {activeFigmaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-[#43389C]/30 bg-[#FAF8F3] p-6 shadow-2xl dark:border-indigo-500/30 dark:bg-[#110F24] dark:text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#43389C] dark:text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Caso de Estudio UX/UI en Figma
                </span>
                <h3 className="mt-1 text-xl font-bold">
                  {activeFigmaModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFigmaModal(null)}
                className="rounded-full p-1.5 hover:bg-[#43389C]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-dashed border-[#43389C]/40 bg-white p-6 text-center dark:border-indigo-400/40 dark:bg-[#060510]">
              <Eye className="mx-auto h-8 w-8 text-[#43389C] dark:text-indigo-400" />
              <p className="mt-3 text-sm font-semibold">
                Flujo UX/UI listo para conectar con tu prototipo Figma
              </p>
              <p className="mt-1 text-xs opacity-75 max-w-md mx-auto">
                {activeFigmaModal.description}
              </p>
              <div className="mt-4 grid gap-2 text-left text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-[#EEF0FF] p-3 dark:bg-indigo-950/60">
                  <strong>1. Descubrimiento</strong>
                  <p className="mt-1">Separación de públicos y doble validación.</p>
                </div>
                <div className="rounded-xl bg-[#EEF0FF] p-3 dark:bg-indigo-950/60">
                  <strong>2. Wireframes</strong>
                  <p className="mt-1">Carruseles 3D, cotizador y torneo 1v1–5v5.</p>
                </div>
                <div className="rounded-xl bg-[#EEF0FF] p-3 dark:bg-indigo-950/60">
                  <strong>3. UI Final</strong>
                  <p className="mt-1">Modo claro y oscuro diferenciados en índigo.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
