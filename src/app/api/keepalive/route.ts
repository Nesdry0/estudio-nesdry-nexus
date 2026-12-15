import { NextResponse } from "next/server";
import { getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getSettings();
    return NextResponse.json({
      ok: true,
      service: "estudio-nexus-keepalive",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Error en keepalive",
      },
      { status: 500 }
    );
  }
}
