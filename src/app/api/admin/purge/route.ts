import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { purgeCollections, PurgeTarget } from "@/lib/store";

const WR_ALLOWED_TARGETS: PurgeTarget[] = [
  "giveaways",
  "posts",
  "highlights",
  "champion_votes",
];

const ALL_TARGETS: PurgeTarget[] = [
  ...WR_ALLOWED_TARGETS,
  "registrations",
  "tickets",
  "quotes",
];

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rawTargets = Array.isArray(body.targets) ? body.targets : [];
    const allowedSet =
      session.role === "owner"
        ? new Set<PurgeTarget>(ALL_TARGETS)
        : new Set<PurgeTarget>(WR_ALLOWED_TARGETS);

    const validTargets = rawTargets
      .map((t: unknown) => String(t) as PurgeTarget)
      .filter((t: PurgeTarget) => allowedSet.has(t));

    if (validTargets.length === 0) {
      return NextResponse.json(
        { error: "Selecciona al menos una categoría válida para limpiar." },
        { status: 400 }
      );
    }

    await purgeCollections(validTargets);
    return NextResponse.json({ ok: true, purged: validTargets });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Error limpiando colecciones",
      },
      { status: 500 }
    );
  }
}
