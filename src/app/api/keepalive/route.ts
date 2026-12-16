import { NextResponse } from "next/server";
import { getDatabaseStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDatabaseStatus();
    return NextResponse.json(
      {
        ok: db.connected,
        database: db.database,
        connected: db.connected,
        ...(db.error ? { error: db.error } : {}),
        service: "estudio-nexus-keepalive",
        timestamp: new Date().toISOString(),
      },
      { status: db.connected ? 200 : 503 }
    );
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
