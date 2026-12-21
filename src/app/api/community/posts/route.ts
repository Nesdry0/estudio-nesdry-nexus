import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { WILDRIFT_HOST } from "@/lib/domains";
import { sendCommunityBroadcast } from "@/lib/notifications";
import {
  createCommunityPost,
  deleteCommunityPost,
  getCommunityPosts,
  getRegisteredPlayers,
  updateCommunityPost,
} from "@/lib/store";
import { CommunityPost, CommunityPostCategory } from "@/lib/types";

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

  try {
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

    let email_broadcast = null;
    if (body.notify_players) {
      const players = await getRegisteredPlayers(true);
      email_broadcast = await sendCommunityBroadcast({
        subject: `${post.title} · The OG Nexus Vipers`,
        heading: post.title,
        badge: `Comunicado · ${post.category}`,
        bodyText: post.content,
        details: [{ label: "Publicado por", value: post.author }],
        ctaLabel: "Abrir mi cuenta de jugador",
        ctaUrl: `https://${WILDRIFT_HOST}/cuenta`,
        recipients: players.map((p) => ({ email: p.email || "", name: p.name })),
      });
    }

    return NextResponse.json({ post, email_broadcast }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error creando publicación" },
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

    const patch: Partial<Omit<CommunityPost, "id" | "created_at">> = {};
    if (body.title !== undefined) patch.title = String(body.title).trim().slice(0, 140);
    if (body.content !== undefined)
      patch.content = String(body.content).trim().slice(0, 1800);
    if (body.category !== undefined) {
      const rawCat = String(body.category) as CommunityPostCategory;
      patch.category = ALLOWED_CATEGORIES.includes(rawCat) ? rawCat : "anuncio";
    }
    if (body.author !== undefined)
      patch.author = String(body.author).trim().slice(0, 80);
    if (body.pinned !== undefined) patch.pinned = Boolean(body.pinned);

    const post = await updateCommunityPost(id, patch);
    if (!post) {
      return NextResponse.json(
        { error: "Publicación no encontrada" },
        { status: 404 }
      );
    }
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error actualizando publicación" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }

  try {

    await deleteCommunityPost(id);

    return NextResponse.json({ ok: true });

  } catch (err) {

    return NextResponse.json(

      { error: err instanceof Error ? err.message : "No se pudo eliminar" },

      { status: 500 }

    );

  }
}
