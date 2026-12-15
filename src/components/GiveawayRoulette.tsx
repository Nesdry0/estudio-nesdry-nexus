"use client";

import { useEffect, useState } from "react";
import { Crown, Flame, Gift, RefreshCw, Sparkles, Sprout } from "lucide-react";
import { CommunityGiveaway, RouletteCandidate } from "@/lib/types";

type RouletteMode = "all" | "active" | "new";

const SLICE_COLORS = [
  "#10B981",
  "#6366F1",
  "#06B6D4",
  "#8B5CF6",
  "#14B8A6",
  "#3B82F6",
  "#EC4899",
  "#059669",
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export default function GiveawayRoulette({
  giveaways,
  onGiveawayUpdated,
  cardClass,
  inputClass,
}: {
  giveaways: CommunityGiveaway[];
  onGiveawayUpdated: (g: CommunityGiveaway) => void;
  cardClass: string;
  inputClass: string;
}) {
  const [mode, setMode] = useState<RouletteMode>("all");
  const [candidates, setCandidates] = useState<RouletteCandidate[]>([]);
  const [counts, setCounts] = useState({ all: 0, active: 0, new: 0 });
  const [selectedGiveawayId, setSelectedGiveawayId] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<RouletteCandidate | null>(null);
  const [error, setError] = useState("");

  async function loadCandidates(targetMode: RouletteMode) {
    setError("");
    const res = await fetch(`/api/community/roulette?mode=${targetMode}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setCandidates(data.candidates ?? []);
      setCounts({
        all: data.total_all ?? 0,
        active: data.total_active ?? 0,
        new: data.total_new ?? 0,
      });
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/community/roulette?mode=${mode}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setCandidates(data.candidates ?? []);
        setCounts({
          all: data.total_all ?? 0,
          active: data.total_active ?? 0,
          new: data.total_new ?? 0,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode]);

  async function spinWheel() {
    if (spinning || candidates.length === 0) return;
    setError("");
    setWinner(null);
    setSpinning(true);

    try {
      const res = await fetch("/api/community/roulette", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          giveaway_id: selectedGiveawayId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo girar la ruleta.");
        setSpinning(false);
        return;
      }

      const list = (data.candidates as RouletteCandidate[]) ?? candidates;
      setCandidates(list);

      const n = Math.max(1, list.length);
      const sliceDeg = 360 / n;
      const winIdx = Number(data.winnerIndex ?? 0);
      const centerAngle = winIdx * sliceDeg + sliceDeg / 2;
      // Alinea el centro de la porción ganadora exactamente con el puntero superior (0 deg)
      const targetMod = (360 - (centerAngle % 360)) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const nextRotation = rotation + 360 * 5 + delta;

      setRotation(nextRotation);

      setTimeout(() => {
        setWinner(data.winner as RouletteCandidate);
        setSpinning(false);
        if (data.giveaway) {
          onGiveawayUpdated(data.giveaway as CommunityGiveaway);
        }
      }, 4500);
    } catch {
      setError("Error de conexión al girar la ruleta.");
      setSpinning(false);
    }
  }

  const totalWeight = candidates.reduce((acc, c) => acc + c.tickets_weight, 0);
  const wheelSlices = candidates.slice(0, 24);
  const nSlices = Math.max(1, wheelSlices.length);
  const sliceAngle = 360 / nSlices;
  const openGiveaways = giveaways.filter((g) => g.status === "open");

  return (
    <div className={`space-y-5 ${cardClass}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Ruleta Ponderada Nexus Vipers
          </span>
          <h2 className="mt-1.5 text-xl font-bold">
            Ruleta de Sorteos · Participantes Activos & Nuevos
          </h2>
          <p className="text-xs opacity-75">
            Quienes compiten en torneos suman +2 boletos por torneo aprobado (+1
            en trámite), y los jugadores nuevos registrados en <code>/cuenta</code>{" "}
            entran con 1 boleto base garantizado.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCandidates(mode)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-emerald-500/30 px-3.5 py-2 text-xs font-bold hover:bg-emerald-500/10"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Actualizar lista
        </button>
      </div>

      {/* Selector de participantes */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", `Mixta: Activos + Nuevos (${counts.all})`],
            ["active", `Más Activos en Torneos (${counts.active})`],
            ["new", `Solo Nuevos en /cuenta (${counts.new})`],
          ] as Array<[RouletteMode, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            disabled={spinning}
            onClick={() => {
              setMode(key);
              setWinner(null);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              mode === key
                ? "bg-emerald-500 text-slate-950"
                : "border border-black/15 bg-black/[0.03] hover:border-emerald-500/50 dark:border-white/15 dark:bg-white/[0.04]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Rueda animada SVG */}
        <div className="flex flex-col items-center space-y-4 lg:col-span-6">
          <div className="relative flex items-center justify-center">
            {/* Puntero superior fijo */}
            <div
              className="absolute -top-3 z-20 h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-amber-400 drop-shadow-lg"
              aria-hidden="true"
            />

            <div className="relative h-72 w-72 sm:h-80 sm:w-80 rounded-full border-4 border-emerald-400/50 bg-[#070B10] shadow-2xl overflow-hidden">
              {wheelSlices.length === 0 ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-xs text-slate-300">
                  <Gift className="h-8 w-8 text-emerald-400 mb-2" />
                  Aún no hay jugadores registrados o inscritos en esta categoría.
                </div>
              ) : (
                <svg
                  viewBox="0 0 320 320"
                  className="h-full w-full"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning
                      ? "transform 4.5s cubic-bezier(0.12, 0.85, 0.22, 1)"
                      : "none",
                  }}
                >
                  {wheelSlices.map((c, idx) => {
                    const start = idx * sliceAngle;
                    const end = start + sliceAngle;
                    const fill = SLICE_COLORS[idx % SLICE_COLORS.length];
                    const mid = start + sliceAngle / 2;
                    const labelPos = polarToCartesian(160, 160, 102, mid);

                    return (
                      <g key={c.id}>
                        {nSlices === 1 ? (
                          <circle cx="160" cy="160" r="158" fill={fill} />
                        ) : (
                          <path
                            d={describeSlice(160, 160, 158, start, end)}
                            fill={fill}
                            stroke="#070B10"
                            strokeWidth="2"
                          />
                        )}
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill="#FFFFFF"
                          fontSize={nSlices > 12 ? "9" : "11"}
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${mid - 90}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {c.name.slice(0, 12)}
                        </text>
                      </g>
                    );
                  })}
                  <circle
                    cx="160"
                    cy="160"
                    r="24"
                    fill="#070B10"
                    stroke="#10B981"
                    strokeWidth="3"
                  />
                  <text
                    x="160"
                    y="161"
                    fill="#10B981"
                    fontSize="10"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    VIPER
                  </text>
                </svg>
              )}
            </div>
          </div>

          <div className="w-full max-w-sm space-y-2.5">
            <select
              value={selectedGiveawayId}
              onChange={(e) => setSelectedGiveawayId(e.target.value)}
              className={inputClass}
            >
              <option value="">Giro libre (sin cerrar sorteo oficial)</option>
              {openGiveaways.map((g) => (
                <option key={g.id} value={g.id}>
                  Guardar ganador en: {g.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={spinning || candidates.length === 0}
              onClick={spinWheel}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400 disabled:opacity-50"
            >
              <Gift className="h-4 w-4" />
              {spinning ? "Girando Ruleta Viper..." : "Girar Ruleta de Sorteo"}
            </button>
          </div>

          {error && <p className="text-xs font-medium text-red-500">{error}</p>}

          {winner && (
            <div className="w-full max-w-sm rounded-2xl border border-emerald-500/45 bg-emerald-500/15 p-4 text-center shadow-md">
              <Crown className="mx-auto h-6 w-6 text-emerald-500" />
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                ¡Ganador de la Ruleta!
              </p>
              <p className="mt-1 text-lg font-extrabold">{winner.name}</p>
              <p className="text-xs opacity-85">
                Riot ID: <strong>{winner.riot_id || "Sin Riot ID"}</strong>
                {winner.discord ? ` · Discord: ${winner.discord}` : ""}
              </p>
              <p className="mt-1 text-[11px] opacity-75">
                {winner.tier === "activo"
                  ? `Jugador activo (${winner.tournaments_count} torneos) · ${winner.tickets_weight} boletos`
                  : "Miembro nuevo en /cuenta · 1 boleto"}
              </p>
            </div>
          )}
        </div>

        {/* Lista de participantes y pesos */}
        <div className="space-y-3 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">
              Participantes en Ruleta ({candidates.length})
            </h3>
            <span className="text-[11px] opacity-70">
              Total boletos: {totalWeight}
            </span>
          </div>

          {candidates.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-black/15 p-5 text-xs opacity-70 dark:border-white/15">
              Cuando los jugadores creen su cuenta en <code>/cuenta</code> o se
              inscriban a torneos <code>1v1–5v5</code>, aparecerán
              automáticamente aquí con su peso correspondiente.
            </p>
          ) : (
            <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
              {candidates.map((c) => {
                const pct =
                  totalWeight > 0
                    ? Math.round((c.tickets_weight / totalWeight) * 100)
                    : 0;
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-black/[0.02] p-3 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-sm truncate">
                          {c.name}
                        </span>
                        {c.tier === "activo" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            <Flame className="h-3 w-3" />
                            Activo · {c.tournaments_count} torneos
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <Sprout className="h-3 w-3" />
                            Nuevo
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 opacity-70 truncate">
                        Riot ID: {c.riot_id || "Sin vincular"}
                        {c.discord ? ` · ${c.discord}` : ""}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="block font-extrabold text-emerald-600 dark:text-emerald-400">
                        {c.tickets_weight}{" "}
                        {c.tickets_weight === 1 ? "boleto" : "boletos"}
                      </span>
                      <span className="text-[10px] opacity-65">{pct}% prob.</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
