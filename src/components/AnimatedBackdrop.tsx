"use client";

import { useEffect, useState } from "react";
import { Pause, Play, SkipForward, Video } from "lucide-react";
import { WILD_RIFT_CHAMPIONS } from "@/lib/default-data";
import { BackgroundVideo, WildRiftChampion } from "@/lib/types";
import { useTheme } from "./ThemeProvider";

export default function AnimatedBackdrop({
  variant,
  videos = [],
  accentHex,
}: {
  variant: "editorial" | "wild-rift" | "coaching";
  videos?: BackgroundVideo[];
  accentHex?: string;
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isDesktop, setIsDesktop] = useState(false);
  const [riotChamps, setRiotChamps] =
    useState<WildRiftChampion[]>(WILD_RIFT_CHAMPIONS);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const hasVideos = variant === "wild-rift" && videos.length > 0;
  const totalSlides = hasVideos ? videos.length : riotChamps.length;

  useEffect(() => {
    if (!isDesktop || variant !== "wild-rift" || videos.length > 0) return;
    let active = true;
    fetch("/api/champions/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          active &&
          Array.isArray(data?.champions) &&
          data.champions.length > 0
        ) {
          const all = data.champions as WildRiftChampion[];
          const stride = 17;
          const ordered: WildRiftChampion[] = [];
          const seen = new Set<string>();
          for (let i = 0; i < all.length; i++) {
            const c = all[(i * stride) % all.length];
            if (!seen.has(c.id)) {
              seen.add(c.id);
              ordered.push(c);
            }
          }
          setRiotChamps(ordered.length > 0 ? ordered : all);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDesktop, variant, videos.length]);

  useEffect(() => {
    if (!isDesktop || variant !== "wild-rift" || paused) return;
    const interval = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % totalSlides);
    }, hasVideos ? 12000 : 5200);
    return () => clearInterval(interval);
  }, [isDesktop, variant, paused, totalSlides, hasVideos]);

  // Modo móvil adaptativo: fondo ligero sin blur-3xl ni animaciones GPU costosas
  if (!isDesktop) {
    if (variant === "coaching") {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-[#F4ECE1] dark:bg-[#12100C]"
        />
      );
    }
    if (variant === "wild-rift") {
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 -z-10 ${
            isDark ? "bg-[#05080F]" : "bg-[#E9F0F8]"
          }`}
          style={{
            backgroundImage: isDark
              ? `radial-gradient(circle at 20% 15%, ${accentHex || "#10B981"}22, transparent 55%)`
              : `radial-gradient(circle at 20% 15%, ${accentHex || "#10B981"}1A, transparent 55%)`,
          }}
        />
      );
    }
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[#FAF8F3] dark:bg-[#060510]"
      />
    );
  }

  if (variant === "editorial") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#FAF8F3] transition-colors duration-500 dark:bg-[#060510]"
      >
        <div
          className="animate-grid-pan absolute -inset-16"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(to right, rgba(129,140,248,0.13) 1px, transparent 1px), linear-gradient(to bottom, rgba(129,140,248,0.13) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(67,56,156,0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(67,56,156,0.085) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="animate-orb-orbit absolute -left-24 -top-20 h-[26rem] w-[26rem] rounded-full bg-[#43389C]/22 blur-3xl dark:bg-indigo-500/32" />
        <div
          className="animate-aurora absolute right-[-5rem] top-[18%] h-[24rem] w-[24rem] rounded-full bg-indigo-400/26 blur-3xl dark:bg-indigo-400/25"
          style={{ animationDelay: "3s" }}
        />
        <div
          className="animate-orb-orbit absolute -bottom-24 left-[28%] h-[28rem] w-[28rem] rounded-full bg-violet-400/22 blur-3xl dark:bg-violet-600/28"
          style={{ animationDelay: "6s" }}
        />

        <div className="animate-spin-slow absolute -right-28 -top-28 h-[28rem] w-[28rem] rounded-full border border-dashed border-[#43389C]/22 dark:border-indigo-400/25" />
        <div
          className="animate-spin-slow absolute -bottom-32 -left-24 h-[26rem] w-[26rem] rounded-full border border-[#43389C]/15 dark:border-indigo-400/20"
          style={{ animationDirection: "reverse", animationDuration: "24s" }}
        />

        {[
          "top-[14%] left-[7%] h-14 w-14 rotate-12",
          "top-[22%] right-[10%] h-16 w-16 -rotate-12",
          "bottom-[24%] left-[14%] h-12 w-12 rotate-45",
          "bottom-[16%] right-[16%] h-20 w-20 -rotate-6",
        ].map((posClass, i) => (
          <div
            key={posClass}
            className={`animate-drift-prism absolute rounded-2xl border border-[#43389C]/22 bg-[#43389C]/[0.06] backdrop-blur-[1px] dark:border-indigo-400/28 dark:bg-indigo-400/[0.08] ${posClass}`}
            style={{ animationDelay: `${i * 2.1}s` }}
          />
        ))}

        {[10, 24, 42, 60, 78, 91].map((leftPct, i) => (
          <span
            key={leftPct}
            className="animate-ember absolute bottom-0 h-2.5 w-2.5 rounded-full bg-[#43389C]/35 blur-[1px] dark:bg-indigo-300/50"
            style={{
              left: `${leftPct}%`,
              animationDelay: `${i * 1.5}s`,
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === "coaching") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F4ECE1] transition-colors duration-500 dark:bg-[#12100C]"
      >
        <div
          className="animate-grid-pan absolute -inset-16 opacity-60"
          style={{
            backgroundImage: isDark
              ? "radial-gradient(rgba(163, 184, 153, 0.14) 1.5px, transparent 1.5px)"
              : "radial-gradient(rgba(140, 98, 57, 0.14) 1.5px, transparent 1.5px)",
            backgroundSize: "44px 44px",
            animationDuration: "26s",
          }}
        />

        <div
          className="animate-orb-orbit absolute -left-24 -top-20 h-[28rem] w-[28rem] rounded-full blur-3xl"
          style={{
            backgroundColor: isDark
              ? "rgba(143, 168, 130, 0.2)"
              : "rgba(107, 127, 94, 0.22)",
          }}
        />
        <div
          className="animate-aurora absolute -right-24 top-[22%] h-[26rem] w-[26rem] rounded-full blur-3xl"
          style={{
            backgroundColor: isDark
              ? "rgba(156, 107, 67, 0.22)"
              : "rgba(184, 132, 90, 0.22)",
            animationDelay: "4s",
          }}
        />
        <div
          className="animate-orb-orbit absolute -bottom-24 left-[25%] h-[28rem] w-[28rem] rounded-full blur-3xl"
          style={{
            backgroundColor: isDark
              ? "rgba(110, 90, 68, 0.24)"
              : "rgba(214, 190, 159, 0.4)",
            animationDelay: "7s",
          }}
        />

        <div className="absolute inset-0 flex items-center justify-center">
          {[
            { size: "h-[240px] w-[240px] sm:h-[320px] sm:w-[320px]", delay: "0s", tone: "border-[#6B7F5E]/30 dark:border-[#8FA882]/25" },
            { size: "h-[380px] w-[380px] sm:h-[500px] sm:w-[500px]", delay: "2.5s", tone: "border-[#B8845A]/25 dark:border-[#D4A97E]/20" },
            { size: "h-[540px] w-[540px] sm:h-[680px] sm:w-[680px]", delay: "5s", tone: "border-[#6B7F5E]/20 dark:border-[#8FA882]/15" },
          ].map((ring) => (
            <div
              key={ring.size}
              className={`animate-breathe-zen absolute rounded-full border ${ring.size} ${ring.tone}`}
              style={{ animationDelay: ring.delay }}
            />
          ))}
        </div>

        {[8, 21, 35, 50, 64, 79, 92].map((leftPct, i) => (
          <span
            key={leftPct}
            className={`animate-ember absolute bottom-0 h-2.5 w-2.5 rounded-full blur-[1px] ${
              i % 2 === 0
                ? "bg-[#6B7F5E]/40 dark:bg-[#A3B899]/40"
                : "bg-[#B8845A]/40 dark:bg-[#D4A97E]/40"
            }`}
            style={{
              left: `${leftPct}%`,
              animationDelay: `${i * 1.9}s`,
              animationDuration: "14s",
            }}
          />
        ))}
      </div>
    );
  }

  const currentChamp = riotChamps[slideIdx % riotChamps.length];
  const currentVideo = videos[slideIdx % Math.max(1, videos.length)];

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-500 ${
          isDark ? "bg-[#05080F]" : "bg-[#E9F0F8]"
        }`}
      >
        {hasVideos && currentVideo ? (
          <video
            key={currentVideo.id}
            src={currentVideo.video_url}
            autoPlay
            muted
            loop
            playsInline
            className={`h-full w-full object-cover ${
              isDark ? "opacity-35" : "opacity-25"
            }`}
          />
        ) : (
          <div className="relative h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={currentChamp.id}
              src={currentChamp.splashUrl}
              alt=""
              className={`animate-kenburns h-full w-full object-cover transition-opacity duration-1000 ${
                isDark ? "opacity-30" : "opacity-20"
              }`}
            />
          </div>
        )}

        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: isDark
              ? `radial-gradient(circle at 22% 20%, ${accentHex || "#10B981"}2B, transparent 48%), linear-gradient(to bottom, rgba(5,8,15,0.68), rgba(7,11,16,0.9) 65%, #04070D 100%)`
              : `radial-gradient(circle at 22% 20%, ${accentHex || "#10B981"}22, transparent 50%), linear-gradient(to bottom, rgba(244,248,255,0.78), rgba(235,242,251,0.92) 65%, #E3ECF8 100%)`,
          }}
        />

        {[12, 28, 46, 65, 84].map((leftPct, i) => (
          <span
            key={leftPct}
            className={`animate-ember absolute bottom-0 h-2 w-2 rounded-full blur-[1px] ${
              isDark ? "bg-emerald-400/55" : "bg-indigo-500/40"
            }`}
            style={{
              left: `${leftPct}%`,
              animationDelay: `${i * 1.4}s`,
            }}
          />
        ))}
      </div>

      {/* Control discreto en esquina inferior izquierda (solo desktop) */}
      <div
        className={`fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md shadow-lg ${
          isDark
            ? "border-emerald-400/30 bg-[#070B10]/85 text-slate-200"
            : "border-indigo-500/30 bg-white/90 text-slate-800"
        }`}
      >
        <Video className="h-3.5 w-3.5 text-emerald-500" />
        <span className="max-w-[140px] truncate">
          {hasVideos && currentVideo
            ? currentVideo.title
            : `Fondo: ${currentChamp.name}`}
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Reanudar fondo" : "Pausar fondo"}
          className="rounded-full p-1 hover:bg-black/10 dark:hover:bg-white/10"
        >
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
        </button>
        <button
          type="button"
          onClick={() => setSlideIdx((s) => (s + 1) % totalSlides)}
          aria-label="Siguiente escena de fondo"
          className="rounded-full p-1 hover:bg-black/10 dark:hover:bg-white/10"
        >
          <SkipForward className="h-3 w-3" />
        </button>
      </div>
    </>
  );
}
