import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createHighlight,
  deleteHighlight,
  getHighlights,
  updateHighlight,
} from "@/lib/store";

export async function GET() {
  const highlights = await getHighlights();
  return NextResponse.json({ highlights });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const tiktok_url = String(body.tiktok_url ?? "").trim();
    if (!title || !tiktok_url) {
      return NextResponse.json(
        { error: "Título y enlace de TikTok son obligatorios" },
        { status: 400 }
      );
    }
    const highlight = await createHighlight({
      title,
      player_handle: String(body.player_handle || "@vipersnxs").trim(),
      tiktok_url,
      tournament_label: String(
        body.tournament_label || "Jugada de la Comunidad"
      ).trim(),
    });
    return NextResponse.json({ highlight }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando clip" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Falta id" }, { status: 400 });
    }
    const highlight = await updateHighlight(id, {
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.player_handle !== undefined
        ? { player_handle: String(body.player_handle).trim() }
        : {}),
      ...(body.tiktok_url !== undefined
        ? { tiktok_url: String(body.tiktok_url).trim() }
        : {}),
      ...(body.tournament_label !== undefined
        ? { tournament_label: String(body.tournament_label).trim() }
        : {}),
    });
    if (!highlight) {
      return NextResponse.json({ error: "Clip no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ highlight });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error actualizando clip" },
      { status: 500 }
    );
  }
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
  try {
    await deleteHighlight(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
