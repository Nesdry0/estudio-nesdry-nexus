"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export default function InteractiveCarousel({
  children,
  darkVariant = false,
  autoPlay = false,
  label = "Carrusel interactivo",
}: {
  children: React.ReactNode[];
  darkVariant?: boolean;
  autoPlay?: boolean;
  label?: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [pausedByHover, setPausedByHover] = useState(false);

  const count = children.length;

  function scrollToIndex(idx: number) {
    const track = trackRef.current;
    if (!track || count === 0) return;
    const wrapped = ((idx % count) + count) % count;
    const child = track.children[wrapped] as HTMLElement | undefined;
    if (child) {
      track.scrollTo({
        left: child.offsetLeft - track.offsetLeft,
        behavior: "smooth",
      });
      setActiveIdx(wrapped);
    }
  }

  useEffect(() => {
    if (!playing || pausedByHover || count <= 1) return;
    const timer = setInterval(() => {
      scrollToIndex(activeIdx + 1);
    }, 4500);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, pausedByHover, activeIdx, count]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track || count === 0) return;
    const scrollLeft = track.scrollLeft;
    let closest = 0;
    let minDiff = Infinity;
    Array.from(track.children).forEach((el, idx) => {
      const htmlEl = el as HTMLElement;
      const diff = Math.abs(htmlEl.offsetLeft - track.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closest = idx;
      }
    });
    setActiveIdx(closest);
  }

  return (
    <div
      aria-label={label}
      onMouseEnter={() => setPausedByHover(true)}
      onMouseLeave={() => setPausedByHover(false)}
      className="relative"
    >
      <div className="mb-4 flex items-center justify-end gap-2">
        {autoPlay && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pausar carrusel" : "Reproducir carrusel"}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              darkVariant
                ? "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                : "border-[#43389C]/25 bg-white/80 text-[#43389C] hover:bg-[#EEF0FF] dark:bg-[#110F24] dark:text-indigo-300 dark:border-indigo-400/35"
            }`}
          >
            {playing ? (
              <>
                <Pause className="h-3 w-3" /> Auto
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Auto
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => scrollToIndex(activeIdx - 1)}
          aria-label="Anterior"
          className={`rounded-full border p-2 transition ${
            darkVariant
              ? "border-emerald-400/30 bg-white/5 text-emerald-300 hover:bg-emerald-500/20"
              : "border-[#43389C]/25 bg-white/80 text-[#43389C] hover:bg-[#43389C] hover:text-white dark:bg-[#110F24] dark:text-indigo-300 dark:border-indigo-400/35"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollToIndex(activeIdx + 1)}
          aria-label="Siguiente"
          className={`rounded-full border p-2 transition ${
            darkVariant
              ? "border-emerald-400/30 bg-white/5 text-emerald-300 hover:bg-emerald-500/20"
              : "border-[#43389C]/25 bg-white/80 text-[#43389C] hover:bg-[#43389C] hover:text-white dark:bg-[#110F24] dark:text-indigo-300 dark:border-indigo-400/35"
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scroll-smooth"
      >
        {children.map((child, idx) => (
          <div
            key={idx}
            className="w-[86%] shrink-0 snap-start sm:w-[48%] lg:w-[32%]"
          >
            {child}
          </div>
        ))}
      </div>

      {/* Puntos indicadores */}
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {children.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToIndex(idx)}
              aria-label={`Ir al elemento ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                activeIdx === idx
                  ? darkVariant
                    ? "w-6 bg-emerald-400"
                    : "w-6 bg-[#43389C] dark:bg-indigo-400"
                  : darkVariant
                    ? "w-2 bg-white/20"
                    : "w-2 bg-[#43389C]/25 dark:bg-white/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
