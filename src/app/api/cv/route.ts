import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/admin-auth";
import {
  createCvItem,
  deleteCvItem,
  getCvItems,
  updateCvItem,
} from "@/lib/store";

export async function GET() {
  const cv_items = await getCvItems();
  return NextResponse.json({ cv_items });
}

export async function POST(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  const body = await req.json();
  const tags = Array.isArray(body.tags)
    ? body.tags
    : String(body.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

  const item = await createCvItem({
    category: body.category || "experience",
    title: String(body.title),
    organization: String(body.organization || ""),
    period: String(body.period || ""),
    description: String(body.description || ""),
    tags,
    sort_order: Number(body.sort_order || 99),
  });
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json(
      { error: "Acceso exclusivo de Nesdry" },
      { status: 403 }
    );
  }
  const body = await req.json();
  const item = await updateCvItem(body.id, body);
  return NextResponse.json({ item });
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
    await deleteCvItem(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
