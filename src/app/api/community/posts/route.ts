import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createCommunityPost,
  deleteCommunityPost,
  getCommunityPosts,
} from "@/lib/store";
import { CommunityPostCategory } from "@/lib/types";

const ALLOWED_CATEGORIES: CommunityPostCategory[] = [
  "anuncio",
  "torneo",
  "actualizacion",
  "familia",
];

export async function GET() {
  const posts = await getCommunityPosts();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const content = String(body.content ?? "").trim();
  const rawCategory = String(body.category ?? "anuncio") as CommunityPostCategory;
  const category: CommunityPostCategory = ALLOWED_CATEGORIES.includes(
    rawCategory
  )
    ? rawCategory
    : "anuncio";
  const author = String(body.author ?? "Nesdry · Líder").trim() || "Nesdry · Líder";
  const pinned = Boolean(body.pinned);

  if (!title || !content) {
    return NextResponse.json(
      { error: "Título y contenido son obligatorios" },
      { status: 400 }
    );
  }

  const post = await createCommunityPost({
    title: title.slice(0, 140),
    content: content.slice(0, 1800),
    category,
    author: author.slice(0, 80),
    pinned,
  });

  return NextResponse.json({ post }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }

  await deleteCommunityPost(id);
  return NextResponse.json({ ok: true });
}
