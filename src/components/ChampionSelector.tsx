"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Flame,
  LayoutGrid,
  Rows3,
  Search,
  Sparkles,
  Swords,
} from "lucide-react";
import { WILD_RIFT_CHAMPIONS } from "@/lib/default-data";
import { WildRiftChampion } from "@/lib/types";
import InteractiveCarousel from "./InteractiveCarousel";
import Tilt3DCard from "./Tilt3DCard";

const LANES = ["Top / Barón", "Jungla", "Mid", "ADC / Dragón", "Soporte"];
const FILTER_LANES = ["Todos", ...LANES];

export default function ChampionSelector({
  initialVotes,
  onSelectFavorite,
}: {
  initialVotes: Record<string, number>;
  onSelectFavorite: (champName: string, lane: string, accent: string) => void;
}) {
  const [catalog, setCatalog] =
    useState<WildRiftChampion[]>(WILD_RIFT_CHAMPIONS);
  const [votes, setVotes] = useState<Record<string, number>>(initialVotes);
  const [selectedChamp, setSelectedChamp] = useState<string>("");
  const [selectedLane, setSelectedLane] = useState<string>("Mid");
  const [search, setSearch] = useState("");
  const [laneFilter, setLaneFilter] = useState("Todos");
  const [viewMode, setViewMode] = useState<"carousel" | "grid">("grid");
  const [visibleCount, setVisibleCount] = useState(24);
  const [justVoted, setJustVoted] = useState(false);

  useEffect(() => {
    let active = true;
    const savedChamp = window.localStorage.getItem("nexus_fav_champ") || "";
    const savedLane = window.localStorage.getItem("nexus_fav_lane") || "Mid";

    if (savedChamp) {
      queueMicrotask(() => {
        if (!active) return;
        setSelectedChamp(savedChamp);
        setSelectedLane(savedLane);
        const match = WILD_RIFT_CHAMPIONS.find(
          (c) => c.name.toLowerCase() === savedChamp.toLowerCase()
        );
        onSelectFavorite(savedChamp, savedLane, match?.accent ?? "#10B981");
      });
    }

    fetch("/api/champions/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (
          active &&
          Array.isArray(data?.champions) &&
          data.champions.length > 0
        ) {
          setCatalog(data.champions as WildRiftChampion[]);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeData: WildRiftChampion | undefined = useMemo(
    () =>
      catalog.find((c) => c.name.toLowerCase() === selectedChamp.toLowerCase()),
    [catalog, selectedChamp]
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((c) => {
      const matchesLane = laneFilter === "Todos" || c.role === laneFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q);
      return matchesLane && matchesQuery;
    });
  }, [catalog, laneFilter, search]);

  async function pickChampion(
    name: string,
    defaultLane?: string,
    accent?: string
  ) {
    const lane = defaultLane || selectedLane;
    setSelectedChamp(name);
    setSelectedLane(lane);
    setJustVoted(true);
    setTimeout(() => setJustVoted(false), 2500);

    window.localStorage.setItem("nexus_fav_champ", name);
    window.localStorage.setItem("nexus_fav_lane", lane);

    onSelectFavorite(name, lane, accent || "#10B981");

    try {
      const res = await fetch("/api/champions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ champion: name }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.votes) setVotes(data.votes);
      }
    } catch {
      // ignora si falla red
    }
  }

  const top3 = Object.entries(votes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const visibleCatalog = useMemo(
    () => filteredCatalog.slice(0, visibleCount),
    [filteredCatalog, visibleCount]
  );

  const championCards = filteredCatalog.slice(0, 24).map((champ) => {
    const isSelected =
      selectedChamp.toLowerCase() === champ.name.toLowerCase();
    return (
      <Tilt3DCard
        key={champ.id}
        glowColor={`${champ.accent}44`}
        className={`h-full overflow-hidden rounded-2xl border transition ${
          isSelected
            ? "border-emerald-400 bg-emerald-950/50 ring-2 ring-emerald-400/50"
            : "border-white/10 bg-[#0D131D]/90 hover:border-white/30"
        }`}
      >
        <button
          type="button"
          onClick={() => pickChampion(champ.name, champ.role, champ.accent)}
          className="flex h-full w-full flex-col text-left"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
            <Image
              src={champ.splashUrl}
              alt={champ.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 85vw, 320px"
              className="object-cover object-top transition duration-500 hover:scale-110"
            />
            <span
              className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow"
              style={{ backgroundColor: `${champ.accent}CC` }}
            >
              {champ.role}
            </span>
            <span className="absolute right-2.5 bottom-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              {votes[champ.name] ?? votes[champ.id] ?? 0} mains
            </span>
          </div>
          <div className="p-3.5">
            <p className="text-base font-extrabold text-white">{champ.name}</p>
            <p className="text-[11px] text-slate-400 line-clamp-1">
              {champ.title}
            </p>
          </div>
        </button>
      </Tilt3DCard>
    );
  });

  return (
    <section className="mt-10 rounded-3xl border border-emerald-500/25 bg-[#0D131D]/88 p-6 backdrop-blur-md sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Swords className="h-3.5 w-3.5" />
            Catálogo Completo · {catalog.length} Campeones Riot
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            ¿Cuál es tu campeón favorito en Wild Rift?
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Explora todos los campeones oficiales, elige tu main y tu carril
            para personalizar la arena y tus torneos.
          </p>
        </div>

        {/* Top 3 Mains de la comunidad */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
            <Flame className="h-3.5 w-3.5" />
            Top Mains:
          </span>
          {top3.map(([name, count]) => (
            <span
              key={name}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200"
            >
              {name} ({count})
            </span>
          ))}
        </div>
      </div>

      {/* Buscador, filtro por línea y conmutador Carrusel / Cuadrícula completa */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Buscar entre los ${catalog.length} campeones...`}
            className="w-full rounded-full border border-white/15 bg-[#070B10] py-2 pl-10 pr-4 text-xs text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_LANES.map((lane) => (
            <button
              key={lane}
              type="button"
              onClick={() => setLaneFilter(lane)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                laneFilter === lane
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-white/15 bg-white/5 text-slate-300 hover:border-emerald-400/50"
              }`}
            >
              {lane}
            </button>
          ))}
        </div>

        <div className="inline-flex shrink-0 rounded-full border border-white/15 bg-[#070B10] p-1">
          <button
            type="button"
            onClick={() => setViewMode("carousel")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
              viewMode === "carousel"
                ? "bg-indigo-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Rows3 className="h-3.5 w-3.5" />
            Carrusel 3D
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
              viewMode === "grid"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Ver Todos ({filteredCatalog.length})
          </button>
        </div>
      </div>

      {/* Vista Carrusel 3D o Cuadrícula Completa */}
      <div className="mt-6">
        {filteredCatalog.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#070B10]/80 p-8 text-center text-sm text-slate-300">
            No encontramos campeones con “{search}”. Prueba otro nombre o limpia
            el filtro.
          </div>
        ) : viewMode === "carousel" ? (
          <InteractiveCarousel
            darkVariant
            label="Carrusel de campeones de Wild Rift"
          >
            {championCards}
          </InteractiveCarousel>
        ) : (
          <div className="space-y-4">
            <div className="grid max-h-[520px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {visibleCatalog.map((champ) => {
                const isSelected =
                  selectedChamp.toLowerCase() === champ.name.toLowerCase();
                return (
                  <button
                    key={champ.id}
                    type="button"
                    onClick={() =>
                      pickChampion(champ.name, champ.role, champ.accent)
                    }
                    className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-950/50 ring-2 ring-emerald-400/50"
                        : "border-white/10 bg-[#070B10]/85 hover:border-emerald-400/50 hover:bg-white/5"
                    }`}
                  >
                    <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-slate-900/90">
                      <Image
                        src={champ.avatarUrl || champ.splashUrl}
                        alt={champ.name}
                        width={120}
                        height={120}
                        unoptimized
                        sizes="120px"
                        className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
                      />
                      <span
                        className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white shadow"
                        style={{ backgroundColor: `${champ.accent}CC` }}
                      >
                        {champ.role}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate text-xs font-extrabold text-white">
                          {champ.name}
                        </p>
                        <span className="shrink-0 text-[10px] font-semibold text-emerald-300">
                          {votes[champ.name] ?? votes[champ.id] ?? 0}
                        </span>
                      </div>
                      <p className="truncate text-[10px] text-slate-400">
                        {champ.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {visibleCount < filteredCatalog.length && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 24)}
                  className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                >
                  Ver más campeones (+24)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredCatalog.length)}
                  className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Ver todos ({filteredCatalog.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selector de carril */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-5">
        <span className="mr-1 text-xs font-bold text-slate-400">
          Tu línea favorita:
        </span>
        {LANES.map((lane) => (
          <button
            key={lane}
            type="button"
            onClick={() => {
              setSelectedLane(lane);
              window.localStorage.setItem("nexus_fav_lane", lane);
              if (selectedChamp) {
                onSelectFavorite(
                  selectedChamp,
                  lane,
                  activeData?.accent ?? "#10B981"
                );
              }
            }}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedLane === lane
                ? "bg-emerald-500 text-slate-950 font-bold"
                : "border border-white/15 bg-white/5 text-slate-300 hover:border-emerald-400/50"
            }`}
          >
            {lane}
          </button>
        ))}
      </div>

      {/* Banner personalizado al elegir */}
      {selectedChamp && (
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition-all"
          style={{
            borderColor: `${activeData?.accent ?? "#10B981"}66`,
            backgroundColor: `${activeData?.accent ?? "#10B981"}18`,
          }}
        >
          <div className="flex items-center gap-3">
            {activeData?.avatarUrl ? (
              <Image
                src={activeData.avatarUrl}
                alt={selectedChamp}
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 rounded-full border border-emerald-400/50 object-cover"
              />
            ) : (
              <Sparkles
                className="h-5 w-5 shrink-0"
                style={{ color: activeData?.accent ?? "#10B981" }}
              />
            )}
            <div>
              <p className="text-sm font-bold text-white">
                ¡Bienvenido a la Grieta, Main {selectedChamp} ({selectedLane})!
              </p>
              <p className="text-xs text-slate-300">
                {activeData?.quote
                  ? `“${activeData.quote}”`
                  : "Tu campeón favorito quedó guardado para tus torneos en The OG Nexus Vipers."}
              </p>
            </div>
          </div>
          {justVoted && (
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300">
              +1 voto registrado
            </span>
          )}
        </div>
      )}
    </section>
  );
}
