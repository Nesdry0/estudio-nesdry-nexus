import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/admin-auth";
import {
  createPortfolioItem,
  deletePortfolioItem,
  getPortfolioItems,
  updatePortfolioItem,
} from "@/lib/store";

export async function GET() {
  const items = await getPortfolioItems();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    const tags = Array.isArray(body.tags)
      ? body.tags
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const item = await createPortfolioItem({
      category: body.category || "Programas & Sistemas",
      title: String(body.title),
      subtitle: String(body.subtitle || ""),
      description: String(body.description || ""),
      image: String(body.image || "/images/hero-3d-studio.jpg"),
      tags,
      demo_url: body.demo_url ? String(body.demo_url) : undefined,
      repo_url: body.repo_url ? String(body.repo_url) : undefined,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando proyecto" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Falta id" }, { status: 400 });
    }
    const patch: Record<string, unknown> = {};
    if (body.category !== undefined) patch.category = body.category;
    if (body.title !== undefined) patch.title = String(body.title).trim();
    if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle).trim();
    if (body.description !== undefined)
      patch.description = String(body.description).trim();
    if (body.image !== undefined) patch.image = String(body.image).trim();
    if (body.tags !== undefined) {
      patch.tags = Array.isArray(body.tags)
        ? body.tags
        : String(body.tags)
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
    }
    if (body.demo_url !== undefined)
      patch.demo_url = body.demo_url ? String(body.demo_url).trim() : null;
    if (body.repo_url !== undefined)
      patch.repo_url = body.repo_url ? String(body.repo_url).trim() : null;

    const item = await updatePortfolioItem(id, patch);
    if (!item) {
      return NextResponse.json(
        { error: "Proyecto no encontrado" },
        { status: 404 }
      );
    }
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error actualizando proyecto" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  try {
    await deletePortfolioItem(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
