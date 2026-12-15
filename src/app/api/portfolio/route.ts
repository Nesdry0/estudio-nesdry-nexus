import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/admin-auth";
import {
  createPortfolioItem,
  deletePortfolioItem,
  getPortfolioItems,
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
  await deletePortfolioItem(id);
  return NextResponse.json({ ok: true });
}
