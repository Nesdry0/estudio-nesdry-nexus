import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getPublicSettings, getSettings, updateSettings } from "@/lib/store";
import { SiteSettings } from "@/lib/types";

const WR_ADMIN_ALLOWED_KEYS = [
  "community_tiktok_url",
  "community_whatsapp_url",
  "discord_url",
  "founders_story",
  "admin1_name",
  "admin1_ig_url",
  "admin1_tiktok_url",
  "admin2_name",
  "admin2_ig_url",
  "admin2_tiktok_url",
] as const;

export async function GET() {
  const session = await getAdminSession();
  const settings =
    session?.role === "owner" ? await getSettings() : await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (session.role === "owner") {
      const settings = await updateSettings(body as Partial<SiteSettings>);
      return NextResponse.json({ settings });
    }

    const allowedPatch: Partial<SiteSettings> = {};
    for (const key of WR_ADMIN_ALLOWED_KEYS) {
      if (typeof body[key] === "string") {
        allowedPatch[key] = body[key];
      }
    }

    await updateSettings(allowedPatch);
    const sanitized = await getPublicSettings();
    return NextResponse.json({ settings: sanitized });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error actualizando" },
      { status: 400 }
    );
  }
}
