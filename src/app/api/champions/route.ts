import { NextResponse } from "next/server";
import { getChampionVotes, voteChampion } from "@/lib/store";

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
