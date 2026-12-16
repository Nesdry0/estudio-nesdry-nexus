import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteBackgroundVideo,
  getBackgroundVideos,
  saveBackgroundVideo,
} from "@/lib/store";

export async function GET() {
  const videos = await getBackgroundVideos();
  return NextResponse.json({ videos });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const file = formData.get("video");
    const title = String(formData.get("title") || "Jugada Nexus Vipers");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Selecciona un archivo MP4 o WebM." },
        { status: 400 }
      );
    }
    const video = await saveBackgroundVideo(file, title);
    return NextResponse.json({ video }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error subiendo video" },
      { status: 400 }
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
    await deleteBackgroundVideo(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar" },
      { status: 500 }
    );
  }
}
