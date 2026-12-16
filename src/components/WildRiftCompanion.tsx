"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { RefreshCw, Search, Sparkles, Swords, X } from "lucide-react";
import { WILD_RIFT_CHAMPIONS } from "@/lib/default-data";
import { WildRiftChampion } from "@/lib/types";

const LANES = ["Todos", "Top / Barón", "Jungla", "Mid", "ADC / Dragón", "Soporte"];

const SPACE_GUIDANCE: Record<string, (champ: string) => string> = {
  arena: (c) =>
    `¡Hola! Soy ${c}, tu guía en la Grieta. Explora los torneos o dime si quieres unirte a la familia Nexus Vipers.`,
  torneos: (c) =>
    `¡Con ${c} vamos por esa copa! Revisa el reglamento Fearless + conducta y solicita tu cupo en el Paso 1.`,
  clips: (c) =>
    `¡Mira esas jugadas de la comunidad con ${c}! Manda tus mejores clips al Discord para salir en @vipersnxs.`,
  merch: (c) =>
    `¿Qué tal le quedaría la camiseta Viper a ${c}? Todas están listas para recibir a nuestros próximos sponsors.`,
  originals: (c) =>
    `Aquí nació nuestra familia Nexus Vipers. Con ${c} celebramos a Nesdry, Paolo y Stiward.`,
};

export default function WildRiftCompanion({
  activeSpace,
  selectedChamp,
  onSelectChampion,
}: {
  activeSpace: string;
  selectedChamp: WildRiftChampion | null;
  onSelectChampion: (champ: WildRiftChampion) => void;
}) {
  const [catalog, setCatalog] = useState<WildRiftChampion[]>(WILD_RIFT_CHAMPIONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [laneFilter, setLaneFilter] = useState("Todos");
  const [bubbleOpen, setBubbleOpen] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/champions/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.champions) && data.champions.length > 0) {
          setCatalog(data.champions);
          const savedName = window.localStorage.getItem("nexus_fav_champ");
          if (savedName) {
            const found = (data.champions as WildRiftChampion[]).find(
              (c) => c.name.toLowerCase() === savedName.toLowerCase()
            );
            if (found) onSelectChampion(found);
          } else if (!window.sessionStorage.getItem("nexus_skip_intro")) {
            setModalOpen(true);
          }
        }
      })
      .catch(() => {
        const savedName = window.localStorage.getItem("nexus_fav_champ");
        if (!savedName && !window.sessionStorage.getItem("nexus_skip_intro")) {
          setModalOpen(true);
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return catalog.filter((c) => {
      const matchesLane = laneFilter === "Todos" || c.role === laneFilter;
      const matchesQuery =
        !search.trim() ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.title.toLowerCase().includes(search.toLowerCase());
      return matchesLane && matchesQuery;
    });
  }, [catalog, laneFilter, search]);

  async function chooseChampion(champ: WildRiftChampion) {
    window.localStorage.setItem("nexus_fav_champ", champ.name);
    window.localStorage.setItem("nexus_fav_lane", champ.role);
    onSelectChampion(champ);
    setModalOpen(false);
    setBubbleOpen(true);

    try {
      await fetch("/api/champions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ champion: champ.name }),
      });
    } catch {
      // ignora si falla voto
    }
  }

  function skipIntro() {
    window.sessionStorage.setItem("nexus_skip_intro", "1");
    setModalOpen(false);
  }

  const companionMsg = selectedChamp
    ? (SPACE_GUIDANCE[activeSpace] ?? SPACE_GUIDANCE.arena)(selectedChamp.name)
    : "Elige tu campeón favorito para que te acompañe por toda la arena.";

  return (
    <>
      {/* Modal de bienvenida al entrar a Wild Rift */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#0B111A] text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-emerald-950/70 to-indigo-950/70 p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <Swords className="h-3.5 w-3.5" />
                  Bienvenido a The OG Nexus Vipers
                </span>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Elige o busca tu campeón favorito
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Te acompañará durante todo tu recorrido por los torneos,
                  clips y familia Nexus Vipers (conectado con API oficial de
                  campeones Riot).
                </p>
              </div>
              <button
                type="button"
                onClick={skipIntro}
                aria-label="Cerrar bienvenida"
                className="rounded-full p-1.5 text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar campeón (ej. Ahri, Yasuo, Lee Sin, Jinx, Lux...)"
                    className="w-full rounded-full border border-white/15 bg-[#060910] py-2 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LANES.map((lane) => (
                    <button
                      key={lane}
                      type="button"
                      onClick={() => setLaneFilter(lane)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                        laneFilter === lane
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      {lane}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid max-h-[340px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
                {(search.trim() ? filtered.slice(0, 60) : filtered.slice(0, 24)).map((champ) => (
                  <button
                    key={champ.id}
                    type="button"
                    onClick={() => chooseChampion(champ)}
                    className="group flex flex-col items-center rounded-2xl border border-white/10 bg-white/5 p-3 text-center transition hover:border-emerald-400 hover:bg-emerald-500/15"
                  >
                    <Image
                      src={champ.avatarUrl}
                      alt={champ.name}
                      width={56}
                      height={56}
                      unoptimized
                      sizes="56px"
                      className="h-14 w-14 rounded-full border-2 border-emerald-400/50 object-cover transition group-hover:scale-110"
                    />
                    <span className="mt-2 text-xs font-extrabold text-white">
                      {champ.name}
                    </span>
                    <span className="text-[10px] text-emerald-300">
                      {champ.role}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[11px] text-slate-400">
                  Mostrando{" "}
                  {Math.min(
                    filtered.length,
                    search.trim() ? 60 : 24
                  )}{" "}
                  de {filtered.length} campeones (usa el buscador arriba)
                </span>
                <button
                  type="button"
                  onClick={skipIntro}
                  className="text-xs font-semibold text-slate-300 hover:underline"
                >
                  Explorar primero sin elegir →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compañero flotante animado que te acompaña en /wild-rift */}
      <div className="fixed bottom-16 left-5 z-40 flex items-end gap-3 max-w-[290px]">
        {selectedChamp ? (
          <button
            type="button"
            onClick={() => setBubbleOpen((b) => !b)}
            title={`Tu compañero: ${selectedChamp.name}`}
            className="animate-bob relative shrink-0 rounded-full p-0.5 shadow-2xl transition hover:scale-110"
            style={{
              background: `linear-gradient(135deg, ${selectedChamp.accent}, #10B981)`,
            }}
          >
            <Image
              src={selectedChamp.avatarUrl}
              alt={selectedChamp.name}
              width={56}
              height={56}
              unoptimized
              sizes="56px"
              className="h-14 w-14 rounded-full border-2 border-[#070B10] object-cover"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="animate-bob flex items-center gap-2 rounded-full border border-emerald-400/50 bg-[#0D131D]/95 px-3.5 py-2.5 text-xs font-bold text-emerald-300 shadow-xl backdrop-blur-md"
          >
            <Sparkles className="h-4 w-4" />
            Elegir mi campeón
          </button>
        )}

        {selectedChamp && bubbleOpen && (
          <div className="rounded-2xl border border-emerald-400/35 bg-[#0D131D]/95 p-3 text-xs text-slate-100 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-extrabold text-emerald-300">
                {selectedChamp.name} · Guía
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="rounded-full p-1 text-slate-300 hover:bg-white/10"
                  title="Cambiar campeón"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setBubbleOpen(false)}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10"
                  aria-label="Ocultar mensaje del compañero"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-200">
              {companionMsg}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
