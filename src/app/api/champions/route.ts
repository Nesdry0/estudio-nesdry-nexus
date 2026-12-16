import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getChampionVotes, resetChampionVotes, voteChampion } from "@/lib/store";

export async function GET() {
  const votes = await getChampionVotes();
  return NextResponse.json({ votes });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const champion = String(body.champion || "").trim();
    if (!champion) {
      return NextResponse.json({ error: "Falta champion" }, { status: 400 });
    }
    const votes = await voteChampion(champion);
    return NextResponse.json({ votes });
  } catch {
    return NextResponse.json({ error: "Error registrando voto" }, { status: 400 });
  }
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    await resetChampionVotes();
    return NextResponse.json({ ok: true, votes: {} });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudieron reiniciar los votos" },
      { status: 500 }
    );
  }
}
