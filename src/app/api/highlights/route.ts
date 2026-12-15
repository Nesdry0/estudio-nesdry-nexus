import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createHighlight,
  deleteHighlight,
  getHighlights,
} from "@/lib/store";

export async function GET() {
  const highlights = await getHighlights();
  return NextResponse.json({ highlights });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json();
  const highlight = await createHighlight({
    title: String(body.title),
    player_handle: String(body.player_handle || "@vipersnxs"),
    tiktok_url: String(body.tiktok_url),
    tournament_label: String(body.tournament_label || "Wild Rift Chile"),
  });
  return NextResponse.json({ highlight }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  await deleteHighlight(id);
  return NextResponse.json({ ok: true });
}
