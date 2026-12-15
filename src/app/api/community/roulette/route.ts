import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { assignGiveawayWinner, getRouletteCandidates } from "@/lib/store";
import { RouletteCandidate } from "@/lib/types";
import { getAuthenticatedUserSession } from "@/lib/user-auth";

type RouletteMode = "all" | "active" | "new";

function filterByMode(
  candidates: RouletteCandidate[],
  mode: RouletteMode
): RouletteCandidate[] {
  if (mode === "active") {
    return candidates.filter((c) => c.tier === "activo");
  }
  if (mode === "new") {
    return candidates.filter((c) => c.tier === "nuevo");
  }
  return candidates;
}

export async function GET(req: Request) {
  const [isAdmin, userSession] = await Promise.all([
    isAdminAuthenticated(),
    getAuthenticatedUserSession(),
  ]);

  if (!isAdmin && !userSession) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const rawMode = new URL(req.url).searchParams.get("mode") || "all";
  const mode: RouletteMode =
    rawMode === "active" || rawMode === "new" ? rawMode : "all";

  const allCandidates = await getRouletteCandidates();
  const candidates = filterByMode(allCandidates, mode);

  return NextResponse.json({
    mode,
    total_all: allCandidates.length,
    total_active: allCandidates.filter((c) => c.tier === "activo").length,
    total_new: allCandidates.filter((c) => c.tier === "nuevo").length,
    candidates,
  });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const rawMode = String(body.mode || "all");
  const mode: RouletteMode =
    rawMode === "active" || rawMode === "new" ? rawMode : "all";
  const giveawayId =
    typeof body.giveaway_id === "string" ? body.giveaway_id.trim() : "";

  const allCandidates = await getRouletteCandidates();
  const candidates = filterByMode(allCandidates, mode);

  if (candidates.length === 0) {
    return NextResponse.json(
      {
        error:
          "No hay participantes disponibles para girar la ruleta en esta categoría todavía.",
      },
      { status: 400 }
    );
  }

  const totalWeight = candidates.reduce((acc, c) => acc + c.tickets_weight, 0);
  const draw = crypto.randomInt(0, totalWeight);

  let cumulative = 0;
  let winnerIndex = 0;
  for (let i = 0; i < candidates.length; i++) {
    cumulative += candidates[i].tickets_weight;
    if (draw < cumulative) {
      winnerIndex = i;
      break;
    }
  }

  const winner = candidates[winnerIndex];
  let updatedGiveaway = null;
  if (giveawayId) {
    updatedGiveaway = await assignGiveawayWinner(giveawayId, {
      user_id: winner.id,
      user_name: winner.name,
      riot_id: winner.riot_id || winner.name,
      discord: winner.discord,
      joined_at: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    ok: true,
    winner,
    winnerIndex,
    totalWeight,
    candidates,
    giveaway: updatedGiveaway,
  });
}
