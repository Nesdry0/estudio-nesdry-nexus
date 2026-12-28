import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_DATABASE } from "./default-data";
import {
  AppUser,
  BackgroundVideo,
  CommunityGiveaway,
  CommunityPost,
  CvItem,
  GiveawayEntry,
  PaymentMethod,
  PlayerRosterItem,
  PortfolioProject,
  QuoteRequest,
  RegistrationStatus,
  RouletteCandidate,
  SiteSettings,
  StoreDatabase,
  SupportTicket,
  TikTokHighlight,
  Tournament,
  TournamentRegistration,
} from "./types";

const LOCAL_DB_PATH = path.join(process.cwd(), ".local-data.json");
const LOCAL_UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const LOCAL_VIDEOS_DIR = path.join(process.cwd(), "public", "uploads", "videos");

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Diagnóstico para /api/keepalive: indica si la web está conectada a Supabase de verdad. */
export async function getDatabaseStatus(): Promise<{
  database: "supabase" | "local";
  connected: boolean;
  error?: string;
}> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
    return {
      database: "local",
      connected: !isProd,
      ...(isProd
        ? {
            error:
              "Faltan NEXT_PUBLIC_SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno (Vercel → Settings → Environment Variables) o falta hacer Redeploy.",
          }
        : {}),
    };
  }
  const { error } = await sb.from("site_settings").select("id").limit(1);
  if (error) {
    return { database: "supabase", connected: false, error: error.message };
  }
  return { database: "supabase", connected: true };
}

async function readLocalDb(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      settings: { ...DEFAULT_DATABASE.settings, ...(parsed.settings ?? {}) },
      tournaments:
        parsed.tournaments ?? structuredClone(DEFAULT_DATABASE.tournaments),
      registrations: parsed.registrations ?? [],
      highlights:
        parsed.highlights ?? structuredClone(DEFAULT_DATABASE.highlights),
      background_videos: parsed.background_videos ?? [],
      portfolio_items:
        parsed.portfolio_items ??
        structuredClone(DEFAULT_DATABASE.portfolio_items),
      users: parsed.users ?? [],
      community_posts:
        parsed.community_posts ??
        structuredClone(DEFAULT_DATABASE.community_posts),
      community_giveaways:
        parsed.community_giveaways ??
        structuredClone(DEFAULT_DATABASE.community_giveaways),
      champion_votes:
        parsed.champion_votes ?? structuredClone(DEFAULT_DATABASE.champion_votes),
      quotes: parsed.quotes ?? [],
      tickets: parsed.tickets ?? [],
      cv_items: parsed.cv_items ?? structuredClone(DEFAULT_DATABASE.cv_items),
    };
  } catch {
    const fresh = structuredClone(DEFAULT_DATABASE);
    try {
      await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(fresh, null, 2), "utf-8");
    } catch {
      // Ignora si el filesystem es de solo lectura
    }
    return fresh;
  }
}

async function writeLocalDb(db: StoreDatabase): Promise<void> {
  if (process.env.VERCEL) {
    throw new Error(
      "La base de datos no está conectada: agrega NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en Vercel y haz Redeploy."
    );
  }
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function sanitizeBrandInstagramUrl(raw?: string | null): string {
  const clean = String(raw || "").trim();
  if (!clean || clean.toLowerCase().includes("_ndsloo_")) {
    return "";
  }
  return clean;
}

export async function getSettings(): Promise<SiteSettings> {
  const envBusinessWa = process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP_URL?.trim() || "";
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("site_settings")
      .select("*")
      .in("id", ["main", "studio_whatsapp"]);
    if (!error && Array.isArray(data) && data.length > 0) {
      const rows = data as SiteSettings[];
      const mainRow = rows.find((r) => r.id === "main");
      const waRow = rows.find((r) => r.id === "studio_whatsapp");
      const businessWa = waRow?.community_whatsapp_url?.trim() || envBusinessWa;
      return {
        ...DEFAULT_DATABASE.settings,
        ...(mainRow ?? {}),
        id: "main",
        instagram_url: sanitizeBrandInstagramUrl(mainRow?.instagram_url),
        business_whatsapp_url: businessWa,
      };
    }
    return {
      ...structuredClone(DEFAULT_DATABASE.settings),
      business_whatsapp_url: envBusinessWa,
    };
  }
  const db = await readLocalDb();
  return {
    ...db.settings,
    instagram_url: sanitizeBrandInstagramUrl(db.settings.instagram_url),
    business_whatsapp_url: db.settings.business_whatsapp_url ?? envBusinessWa,
  };
}

/** Versión pública: oculta por completo los datos privados de transferencia / AstroPay */
export async function getPublicSettings(): Promise<SiteSettings> {
  const full = await getSettings();
  return {
    ...full,
    chile_bank_info: "",
    astropay_info: "",
  };
}

export async function updateSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSettings();
  const nextBusinessWa =
    patch.business_whatsapp_url !== undefined
      ? String(patch.business_whatsapp_url).trim()
      : current.business_whatsapp_url || "";
  const next: SiteSettings = {
    ...current,
    ...patch,
    id: "main",
    business_whatsapp_url: nextBusinessWa,
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    // Nunca enviar business_whatsapp_url como columna de site_settings (cero migraciones SQL)
    const { business_whatsapp_url: _omitWa, ...mainPayload } = next;
    void _omitWa;
    const { data, error } = await sb
      .from("site_settings")
      .upsert(mainPayload, { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);

    if (patch.business_whatsapp_url !== undefined) {
      await sb.from("site_settings").upsert(
        {
          id: "studio_whatsapp",
          community_whatsapp_url: nextBusinessWa,
        },
        { onConflict: "id" }
      );
    }

    return {
      ...(data as SiteSettings),
      business_whatsapp_url: nextBusinessWa,
    };
  }
  const db = await readLocalDb();
  db.settings = next;
  await writeLocalDb(db);
  return next;
}

export async function getTournaments(): Promise<Tournament[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const [{ data: tournaments }, { data: regs }] = await Promise.all([
      sb.from("tournaments").select("*").order("created_at", { ascending: false }),
      sb.from("tournament_registrations").select("tournament_id, status"),
    ]);
    const list = (tournaments as Tournament[] | null) ?? [];
    const regList =
      (regs as Array<{ tournament_id: string; status: string }> | null) ?? [];
    return list.map((t) => ({
      ...t,
      format_badge: t.format_badge || `${t.mode} · Fearless`,
      approved_count: regList.filter(
        (r) => r.tournament_id === t.id && r.status === "approved"
      ).length,
      pending_count: regList.filter(
        (r) =>
          r.tournament_id === t.id &&
          (r.status === "pre_registered" || r.status === "payment_submitted")
      ).length,
    }));
  }
  const db = await readLocalDb();
  return db.tournaments.map((t) => ({
    ...t,
    format_badge: t.format_badge || `${t.mode} · Fearless`,
    approved_count: db.registrations.filter(
      (r) => r.tournament_id === t.id && r.status === "approved"
    ).length,
    pending_count: db.registrations.filter(
      (r) =>
        r.tournament_id === t.id &&
        (r.status === "pre_registered" || r.status === "payment_submitted")
    ).length,
  }));
}

export async function createTournament(
  input: Omit<Tournament, "id" | "created_at">
): Promise<Tournament> {
  const item: Tournament = {
    ...input,
    format_badge: input.format_badge || `${input.mode} · BO3 Fearless`,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tournaments")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Tournament;
  }
  const db = await readLocalDb();
  db.tournaments.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateTournament(
  id: string,
  patch: Partial<Tournament>
): Promise<Tournament | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tournaments")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Tournament | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.tournaments.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.tournaments[idx] = { ...db.tournaments[idx], ...patch };
  await writeLocalDb(db);
  return db.tournaments[idx];
}

export async function deleteTournament(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("tournaments").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.tournaments = db.tournaments.filter((t) => t.id !== id);
  db.registrations = db.registrations.filter((r) => r.tournament_id !== id);
  await writeLocalDb(db);
}

const REG_META_PREFIX = "__meta__:";

interface RegistrationNotesMeta {
  captain_phone?: string;
  payment_authorized?: boolean;
  payment_authorized_at?: string;
  note?: string;
}

function parseRegistrationNotes(raw?: string | null): RegistrationNotesMeta {
  if (!raw) return { note: "" };
  const text = String(raw);
  if (text.startsWith(REG_META_PREFIX)) {
    try {
      const parsed = JSON.parse(text.slice(REG_META_PREFIX.length));
      if (parsed && typeof parsed === "object") {
        return {
          captain_phone:
            typeof parsed.captain_phone === "string"
              ? parsed.captain_phone
              : "",
          payment_authorized: Boolean(parsed.payment_authorized),
          payment_authorized_at:
            typeof parsed.payment_authorized_at === "string"
              ? parsed.payment_authorized_at
              : undefined,
          note: typeof parsed.note === "string" ? parsed.note : "",
        };
      }
    } catch {
      return { note: text };
    }
  }
  return { note: text };
}

function serializeRegistrationNotes(meta: RegistrationNotesMeta): string {
  const payload: RegistrationNotesMeta = {
    captain_phone: meta.captain_phone?.trim() || "",
    payment_authorized: Boolean(meta.payment_authorized),
    ...(meta.payment_authorized_at
      ? { payment_authorized_at: meta.payment_authorized_at }
      : {}),
    ...(meta.note ? { note: meta.note } : {}),
  };
  return `${REG_META_PREFIX}${JSON.stringify(payload)}`;
}

function hydrateRegistration(
  row: TournamentRegistration,
  tournamentTitle?: string
): TournamentRegistration {
  const meta = parseRegistrationNotes(row.notes);
  const authorizedByStatus =
    row.status === "payment_submitted" || row.status === "approved";
  return {
    ...row,
    captain_phone: meta.captain_phone || row.captain_phone || "",
    payment_authorized:
      authorizedByStatus ||
      Boolean(meta.payment_authorized) ||
      Boolean(row.payment_authorized),
    payment_authorized_at:
      meta.payment_authorized_at || row.payment_authorized_at,
    notes: meta.note ?? "",
    ...(tournamentTitle !== undefined
      ? { tournament_title: tournamentTitle }
      : {}),
  };
}

export async function getRegistrations(): Promise<TournamentRegistration[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const [{ data: regs }, { data: tourneys }] = await Promise.all([
      sb
        .from("tournament_registrations")
        .select("*")
        .order("created_at", { ascending: false }),
      sb.from("tournaments").select("id, title"),
    ]);
    const titleMap = new Map(
      ((tourneys as Array<{ id: string; title: string }> | null) ?? []).map(
        (t) => [t.id, t.title]
      )
    );
    return ((regs as TournamentRegistration[] | null) ?? []).map((r) =>
      hydrateRegistration(r, titleMap.get(r.tournament_id) ?? "Torneo")
    );
  }
  const db = await readLocalDb();
  const titleMap = new Map(db.tournaments.map((t) => [t.id, t.title]));
  return db.registrations.map((r) =>
    hydrateRegistration(r, titleMap.get(r.tournament_id) ?? "Torneo")
  );
}

export async function getRegistrationByToken(
  token: string
): Promise<TournamentRegistration | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("tournament_registrations")
      .select("*")
      .eq("payment_token", token)
      .maybeSingle();
    if (!data) return null;
    const reg = data as TournamentRegistration;
    const { data: t } = await sb
      .from("tournaments")
      .select("title")
      .eq("id", reg.tournament_id)
      .maybeSingle();
    return hydrateRegistration(
      reg,
      (t as { title?: string } | null)?.title ?? "Torneo"
    );
  }
  const db = await readLocalDb();
  const reg = db.registrations.find((r) => r.payment_token === token);
  if (!reg) return null;
  const tourney = db.tournaments.find((t) => t.id === reg.tournament_id);
  return hydrateRegistration(reg, tourney?.title ?? "Torneo");
}

export async function createRegistration(
  input: Omit<
    TournamentRegistration,
    "id" | "status" | "created_at" | "payment_token" | "proof_url"
  >
): Promise<TournamentRegistration> {
  const nowIso = new Date().toISOString();
  const serializedNotes = serializeRegistrationNotes({
    captain_phone: input.captain_phone || "",
    payment_authorized: Boolean(input.payment_authorized),
    payment_authorized_at: input.payment_authorized
      ? input.payment_authorized_at || nowIso
      : undefined,
    note: input.notes || "",
  });

  // Solo columnas reales de public.tournament_registrations (cero migraciones en Supabase)
  const dbRow = {
    id: crypto.randomUUID(),
    tournament_id: input.tournament_id,
    payment_token: crypto.randomBytes(12).toString("hex"),
    team_name: input.team_name,
    captain_email: input.captain_email,
    captain_discord: input.captain_discord,
    favorite_champion: input.favorite_champion || "",
    players: input.players,
    substitute: input.substitute ?? null,
    payment_method: input.payment_method,
    proof_url: "",
    notes: serializedNotes,
    status: "pre_registered" as RegistrationStatus,
    created_at: nowIso,
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tournament_registrations")
      .insert(dbRow)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return hydrateRegistration(data as TournamentRegistration);
  }
  const db = await readLocalDb();
  db.registrations.unshift(dbRow);
  await writeLocalDb(db);
  return hydrateRegistration(dbRow);
}

export async function authorizeRegistrationPayment(
  id: string
): Promise<TournamentRegistration | null> {
  const nowIso = new Date().toISOString();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing, error: findErr } = await sb
      .from("tournament_registrations")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (findErr) throw new Error(findErr.message);
    if (!existing) return null;

    const existingRow = existing as TournamentRegistration;
    const meta = parseRegistrationNotes(existingRow.notes);
    const nextNotes = serializeRegistrationNotes({
      ...meta,
      payment_authorized: true,
      payment_authorized_at: meta.payment_authorized_at || nowIso,
    });

    const { data: updated, error: updErr } = await sb
      .from("tournament_registrations")
      .update({ notes: nextNotes })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (updErr) throw new Error(updErr.message);
    if (!updated) return null;

    const reg = updated as TournamentRegistration;
    const { data: t } = await sb
      .from("tournaments")
      .select("title")
      .eq("id", reg.tournament_id)
      .maybeSingle();
    return hydrateRegistration(
      reg,
      (t as { title?: string } | null)?.title ?? "Torneo"
    );
  }

  const db = await readLocalDb();
  const idx = db.registrations.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const meta = parseRegistrationNotes(db.registrations[idx].notes);
  db.registrations[idx].notes = serializeRegistrationNotes({
    ...meta,
    payment_authorized: true,
    payment_authorized_at: meta.payment_authorized_at || nowIso,
  });
  await writeLocalDb(db);
  const tourney = db.tournaments.find(
    (t) => t.id === db.registrations[idx].tournament_id
  );
  return hydrateRegistration(
    db.registrations[idx],
    tourney?.title ?? "Torneo"
  );
}

export async function submitRegistrationPayment(
  token: string,
  proofUrl: string,
  paymentMethod: PaymentMethod
): Promise<TournamentRegistration | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tournament_registrations")
      .update({
        proof_url: proofUrl,
        payment_method: paymentMethod,
        status: "payment_submitted",
      })
      .eq("payment_token", token)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? hydrateRegistration(data as TournamentRegistration) : null;
  }
  const db = await readLocalDb();
  const idx = db.registrations.findIndex((r) => r.payment_token === token);
  if (idx === -1) return null;
  db.registrations[idx].proof_url = proofUrl;
  db.registrations[idx].payment_method = paymentMethod;
  db.registrations[idx].status = "payment_submitted";
  await writeLocalDb(db);
  return hydrateRegistration(db.registrations[idx]);
}

export async function updateRegistrationStatus(
  id: string,
  status: RegistrationStatus
): Promise<TournamentRegistration | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tournament_registrations")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    const reg = data as TournamentRegistration;
    const { data: t } = await sb
      .from("tournaments")
      .select("title")
      .eq("id", reg.tournament_id)
      .maybeSingle();
    return hydrateRegistration(
      reg,
      (t as { title?: string } | null)?.title ?? "Torneo"
    );
  }
  const db = await readLocalDb();
  const idx = db.registrations.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.registrations[idx].status = status;
  await writeLocalDb(db);
  const tourney = db.tournaments.find(
    (t) => t.id === db.registrations[idx].tournament_id
  );
  return hydrateRegistration(
    db.registrations[idx],
    tourney?.title ?? "Torneo"
  );
}

export async function deleteRegistration(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing } = await sb
      .from("tournament_registrations")
      .select("proof_url")
      .eq("id", id)
      .maybeSingle();

    const proofUrl = (existing as { proof_url?: string } | null)?.proof_url;
    if (proofUrl && proofUrl.includes("/payment-proofs/")) {
      const fileName = proofUrl.split("/payment-proofs/").pop()?.split("?")[0];
      if (fileName) {
        await sb.storage.from("payment-proofs").remove([fileName]);
      }
    }

    const { error } = await sb
      .from("tournament_registrations")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const db = await readLocalDb();
  const existing = db.registrations.find((r) => r.id === id);
  if (existing?.proof_url?.startsWith("/uploads/")) {
    const localFile = path.join(
      LOCAL_UPLOADS_DIR,
      path.basename(existing.proof_url)
    );
    await fs.unlink(localFile).catch(() => {});
  }
  db.registrations = db.registrations.filter((r) => r.id !== id);
  await writeLocalDb(db);
}

export async function savePaymentProof(file: File): Promise<string> {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
  ];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Formato no permitido. Sube una imagen JPG, PNG, WebP o PDF.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("El comprobante no puede superar los 5 MB.");
  }

  const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "webp";
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.storage
      .from("payment-proofs")
      .upload(filename, buffer, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from("payment-proofs").getPublicUrl(filename);
    return data.publicUrl;
  }

  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

export async function getBackgroundVideos(): Promise<BackgroundVideo[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("background_videos")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as BackgroundVideo[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.background_videos;
}

export async function saveBackgroundVideo(
  file: File,
  title: string
): Promise<BackgroundVideo> {
  const allowed = ["video/mp4", "video/webm"];
  if (!allowed.includes(file.type)) {
    throw new Error("Solo se permiten videos MP4 o WebM.");
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("El video no puede superar los 25 MB.");
  }

  const ext = file.type === "video/webm" ? "webm" : "mp4";
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  let videoUrl = "";
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.storage
      .from("background-videos")
      .upload(filename, buffer, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from("background-videos").getPublicUrl(filename);
    videoUrl = data.publicUrl;
  } else {
    await fs.mkdir(LOCAL_VIDEOS_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_VIDEOS_DIR, filename), buffer);
    videoUrl = `/uploads/videos/${filename}`;
  }

  const item: BackgroundVideo = {
    id: crypto.randomUUID(),
    title: title.trim() || "Jugada Nexus Vipers",
    video_url: videoUrl,
    created_at: new Date().toISOString(),
  };

  if (sb) {
    const { data, error } = await sb
      .from("background_videos")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as BackgroundVideo;
  }

  const db = await readLocalDb();
  db.background_videos.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function deleteBackgroundVideo(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing } = await sb
      .from("background_videos")
      .select("video_url")
      .eq("id", id)
      .maybeSingle();
    const url = (existing as { video_url?: string } | null)?.video_url;
    if (url && url.includes("/background-videos/")) {
      const fileName = url.split("/background-videos/").pop()?.split("?")[0];
      if (fileName) {
        await sb.storage.from("background-videos").remove([fileName]);
      }
    }
    const { error } = await sb.from("background_videos").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const db = await readLocalDb();
  const existing = db.background_videos.find((v) => v.id === id);
  if (existing?.video_url?.startsWith("/uploads/videos/")) {
    const localFile = path.join(
      LOCAL_VIDEOS_DIR,
      path.basename(existing.video_url)
    );
    await fs.unlink(localFile).catch(() => {});
  }
  db.background_videos = db.background_videos.filter((v) => v.id !== id);
  await writeLocalDb(db);
}

export async function getPortfolioItems(): Promise<PortfolioProject[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("portfolio_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data as PortfolioProject[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.portfolio_items;
}

export async function createPortfolioItem(
  input: Omit<PortfolioProject, "id" | "created_at">
): Promise<PortfolioProject> {
  const item: PortfolioProject = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("portfolio_items")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as PortfolioProject;
  }
  const db = await readLocalDb();
  db.portfolio_items.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updatePortfolioItem(
  id: string,
  patch: Partial<Omit<PortfolioProject, "id" | "created_at">>
): Promise<PortfolioProject | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("portfolio_items")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as PortfolioProject | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.portfolio_items.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.portfolio_items[idx] = { ...db.portfolio_items[idx], ...patch };
  await writeLocalDb(db);
  return db.portfolio_items[idx];
}

export async function deletePortfolioItem(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("portfolio_items").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.portfolio_items = db.portfolio_items.filter((p) => p.id !== id);
  await writeLocalDb(db);
}

export async function getUserByEmail(email: string): Promise<AppUser | null> {
  const normalized = email.trim().toLowerCase();
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("app_users")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    return (data as AppUser | null) ?? null;
  }
  const db = await readLocalDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function getUserById(id: string): Promise<AppUser | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("app_users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return (data as AppUser | null) ?? null;
  }
  const db = await readLocalDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function createUser(
  input: Omit<AppUser, "id" | "created_at">
): Promise<AppUser> {
  const existing = await getUserByEmail(input.email);
  if (existing) {
    throw new Error("Ya existe una cuenta registrada con ese correo.");
  }
  const item: AppUser = {
    ...input,
    email: input.email.trim().toLowerCase(),
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("app_users")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as AppUser;
  }
  const db = await readLocalDb();
  db.users.push(item);
  await writeLocalDb(db);
  return item;
}

export async function updateUserProfile(
  id: string,
  patch: Partial<Pick<AppUser, "name" | "riot_id" | "discord" | "favorite_champion">>
): Promise<AppUser | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("app_users")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as AppUser | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  db.users[idx] = { ...db.users[idx], ...patch };
  await writeLocalDb(db);
  return db.users[idx];
}

export async function deleteUser(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("app_users").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.users = db.users.filter((u) => u.id !== id);
  await writeLocalDb(db);
}

export async function getRegisteredPlayers(
  includeEmail: boolean
): Promise<PlayerRosterItem[]> {
  const sb = getSupabaseAdmin();
  let list: AppUser[] = [];
  if (sb) {
    const { data } = await sb
      .from("app_users")
      .select("id, name, email, riot_id, discord, favorite_champion, created_at")
      .order("created_at", { ascending: false });
    list = (data as AppUser[] | null) ?? [];
  } else {
    const db = await readLocalDb();
    list = [...db.users].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }

  return list.map((u) => ({
    id: u.id,
    name: u.name,
    ...(includeEmail ? { email: u.email } : {}),
    riot_id: u.riot_id || "",
    discord: u.discord || "",
    favorite_champion: u.favorite_champion || "",
    created_at: u.created_at,
  }));
}

export async function getUserActivityByEmail(email: string): Promise<{
  quotes: QuoteRequest[];
  registrations: TournamentRegistration[];
  tickets: SupportTicket[];
}> {
  const normalized = email.trim().toLowerCase();
  const [quotes, registrations, tickets] = await Promise.all([
    getQuotes(),
    getRegistrations(),
    getTickets(),
  ]);
  return {
    quotes: quotes.filter((q) => q.client_email.toLowerCase() === normalized),
    registrations: registrations.filter(
      (r) => r.captain_email.toLowerCase() === normalized
    ),
    tickets: tickets.filter((t) => t.email.toLowerCase() === normalized),
  };
}

export async function getChampionVotes(): Promise<Record<string, number>> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb.from("champion_votes").select("champion_name, votes");
    const map: Record<string, number> = {};
    ((data as Array<{ champion_name: string; votes: number }> | null) ?? []).forEach(
      (row) => {
        map[row.champion_name] = row.votes;
      }
    );
    return map;
  }
  const db = await readLocalDb();
  return db.champion_votes;
}

export async function voteChampion(
  championName: string
): Promise<Record<string, number>> {
  const clean = championName.trim().slice(0, 40);
  if (!clean) return getChampionVotes();

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: existing } = await sb
      .from("champion_votes")
      .select("votes")
      .eq("champion_name", clean)
      .maybeSingle();
    const nextVotes = ((existing as { votes?: number } | null)?.votes ?? 0) + 1;
    await sb
      .from("champion_votes")
      .upsert(
        { champion_name: clean, votes: nextVotes },
        { onConflict: "champion_name" }
      );
    return getChampionVotes();
  }

  const db = await readLocalDb();
  db.champion_votes[clean] = (db.champion_votes[clean] ?? 0) + 1;
  await writeLocalDb(db);
  return db.champion_votes;
}

export async function resetChampionVotes(): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("champion_votes")
      .delete()
      .neq("champion_name", "");
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.champion_votes = {};
  await writeLocalDb(db);
}

export async function getHighlights(): Promise<TikTokHighlight[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("tiktok_highlights")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as TikTokHighlight[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.highlights;
}

export async function createHighlight(
  input: Omit<TikTokHighlight, "id" | "created_at">
): Promise<TikTokHighlight> {
  const item: TikTokHighlight = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tiktok_highlights")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as TikTokHighlight;
  }
  const db = await readLocalDb();
  db.highlights.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateHighlight(
  id: string,
  patch: Partial<Omit<TikTokHighlight, "id" | "created_at">>
): Promise<TikTokHighlight | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("tiktok_highlights")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as TikTokHighlight | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.highlights.findIndex((h) => h.id === id);
  if (idx === -1) return null;
  db.highlights[idx] = { ...db.highlights[idx], ...patch };
  await writeLocalDb(db);
  return db.highlights[idx];
}

export async function deleteHighlight(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("tiktok_highlights").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.highlights = db.highlights.filter((h) => h.id !== id);
  await writeLocalDb(db);
}

export async function getQuotes(): Promise<QuoteRequest[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("quotes")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as QuoteRequest[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.quotes;
}

export async function createQuote(
  input: Omit<QuoteRequest, "id" | "status" | "created_at">
): Promise<QuoteRequest> {
  const item: QuoteRequest = {
    ...input,
    id: crypto.randomUUID(),
    status: "new",
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("quotes")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as QuoteRequest;
  }
  const db = await readLocalDb();
  db.quotes.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateQuoteStatus(
  id: string,
  status: QuoteRequest["status"]
): Promise<QuoteRequest | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("quotes")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as QuoteRequest | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.quotes.findIndex((q) => q.id === id);
  if (idx === -1) return null;
  db.quotes[idx].status = status;
  await writeLocalDb(db);
  return db.quotes[idx];
}

export async function deleteQuote(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("quotes").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.quotes = db.quotes.filter((q) => q.id !== id);
  await writeLocalDb(db);
}

export async function getTickets(): Promise<SupportTicket[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as SupportTicket[] | null) ?? [];
  }
  const db = await readLocalDb();
  return db.tickets;
}

export async function createTicket(
  input: Omit<SupportTicket, "id" | "status" | "created_at">
): Promise<SupportTicket> {
  const item: SupportTicket = {
    ...input,
    id: crypto.randomUUID(),
    status: "open",
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("support_tickets")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SupportTicket;
  }
  const db = await readLocalDb();
  db.tickets.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateTicketStatus(
  id: string,
  status: SupportTicket["status"]
): Promise<SupportTicket | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("support_tickets")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as SupportTicket | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.tickets[idx].status = status;
  await writeLocalDb(db);
  return db.tickets[idx];
}

export async function deleteTicket(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("support_tickets").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.tickets = db.tickets.filter((t) => t.id !== id);
  await writeLocalDb(db);
}

export async function getCvItems(): Promise<CvItem[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("cv_items")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) return [];
    return (data as CvItem[] | null) ?? [];
  }
  const db = await readLocalDb();
  return [...db.cv_items].sort((a, b) => a.sort_order - b.sort_order);
}

export async function createCvItem(input: Omit<CvItem, "id">): Promise<CvItem> {
  const item: CvItem = { ...input, id: crypto.randomUUID() };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("cv_items")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CvItem;
  }
  const db = await readLocalDb();
  db.cv_items.push(item);
  await writeLocalDb(db);
  return item;
}

export async function updateCvItem(
  id: string,
  patch: Partial<CvItem>
): Promise<CvItem | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("cv_items")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CvItem | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.cv_items.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.cv_items[idx] = { ...db.cv_items[idx], ...patch };
  await writeLocalDb(db);
  return db.cv_items[idx];
}

export async function deleteCvItem(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("cv_items").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.cv_items = db.cv_items.filter((c) => c.id !== id);
  await writeLocalDb(db);
}

function sortPosts(posts: CommunityPost[]): CommunityPost[] {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.created_at.localeCompare(a.created_at);
  });
}

export async function getCommunityPosts(): Promise<CommunityPost[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return sortPosts(data as CommunityPost[]);
  }
  const db = await readLocalDb();
  return sortPosts(db.community_posts);
}

export async function createCommunityPost(
  input: Omit<CommunityPost, "id" | "created_at">
): Promise<CommunityPost> {
  const item: CommunityPost = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_posts")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CommunityPost;
  }
  const db = await readLocalDb();
  db.community_posts.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateCommunityPost(
  id: string,
  patch: Partial<Omit<CommunityPost, "id" | "created_at">>
): Promise<CommunityPost | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_posts")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CommunityPost | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.community_posts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.community_posts[idx] = { ...db.community_posts[idx], ...patch };
  await writeLocalDb(db);
  return db.community_posts[idx];
}

export async function deleteCommunityPost(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("community_posts").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.community_posts = db.community_posts.filter((p) => p.id !== id);
  await writeLocalDb(db);
}

export async function getCommunityGiveaways(): Promise<CommunityGiveaway[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_giveaways")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return (data as CommunityGiveaway[]).map((g) => ({
      ...g,
      entries: Array.isArray(g.entries) ? g.entries : [],
    }));
  }
  const db = await readLocalDb();
  return [...db.community_giveaways].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function createCommunityGiveaway(
  input: Omit<CommunityGiveaway, "id" | "entries" | "winner" | "status" | "created_at">
): Promise<CommunityGiveaway> {
  const item: CommunityGiveaway = {
    ...input,
    id: crypto.randomUUID(),
    status: "open",
    entries: [],
    winner: null,
    created_at: new Date().toISOString(),
  };
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_giveaways")
      .insert(item)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CommunityGiveaway;
  }
  const db = await readLocalDb();
  db.community_giveaways.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function joinCommunityGiveaway(
  giveawayId: string,
  entry: GiveawayEntry
): Promise<{ giveaway: CommunityGiveaway | null; alreadyJoined: boolean }> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: current } = await sb
      .from("community_giveaways")
      .select("*")
      .eq("id", giveawayId)
      .maybeSingle();
    const giveaway = current as CommunityGiveaway | null;
    if (!giveaway || giveaway.status !== "open") {
      return { giveaway: null, alreadyJoined: false };
    }
    const entries = Array.isArray(giveaway.entries) ? giveaway.entries : [];
    if (entries.some((e) => e.user_id === entry.user_id)) {
      return { giveaway, alreadyJoined: true };
    }
    const nextEntries = [...entries, entry];
    const { data: updated, error } = await sb
      .from("community_giveaways")
      .update({ entries: nextEntries })
      .eq("id", giveawayId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return { giveaway: updated as CommunityGiveaway, alreadyJoined: false };
  }

  const db = await readLocalDb();
  const idx = db.community_giveaways.findIndex((g) => g.id === giveawayId);
  if (idx === -1 || db.community_giveaways[idx].status !== "open") {
    return { giveaway: null, alreadyJoined: false };
  }
  const target = db.community_giveaways[idx];
  if (target.entries.some((e) => e.user_id === entry.user_id)) {
    return { giveaway: target, alreadyJoined: true };
  }
  target.entries.push(entry);
  await writeLocalDb(db);
  return { giveaway: target, alreadyJoined: false };
}

export async function drawCommunityGiveawayWinner(
  giveawayId: string
): Promise<CommunityGiveaway | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: current } = await sb
      .from("community_giveaways")
      .select("*")
      .eq("id", giveawayId)
      .maybeSingle();
    const giveaway = current as CommunityGiveaway | null;
    if (!giveaway || !Array.isArray(giveaway.entries) || giveaway.entries.length === 0) {
      return null;
    }
    const winner = giveaway.entries[crypto.randomInt(0, giveaway.entries.length)];
    const { data: updated, error } = await sb
      .from("community_giveaways")
      .update({ winner, status: "closed" })
      .eq("id", giveawayId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return updated as CommunityGiveaway;
  }

  const db = await readLocalDb();
  const idx = db.community_giveaways.findIndex((g) => g.id === giveawayId);
  if (idx === -1 || db.community_giveaways[idx].entries.length === 0) {
    return null;
  }
  const target = db.community_giveaways[idx];
  target.winner = target.entries[crypto.randomInt(0, target.entries.length)];
  target.status = "closed";
  await writeLocalDb(db);
  return target;
}

export async function updateCommunityGiveawayStatus(
  giveawayId: string,
  status: CommunityGiveaway["status"]
): Promise<CommunityGiveaway | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_giveaways")
      .update({ status })
      .eq("id", giveawayId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CommunityGiveaway | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.community_giveaways.findIndex((g) => g.id === giveawayId);
  if (idx === -1) return null;
  db.community_giveaways[idx].status = status;
  await writeLocalDb(db);
  return db.community_giveaways[idx];
}

export async function updateCommunityGiveaway(
  giveawayId: string,
  patch: Partial<
    Pick<
      CommunityGiveaway,
      | "title"
      | "prize"
      | "description"
      | "ends_at"
      | "requirements"
      | "status"
      | "winner"
      | "entries"
    >
  >
): Promise<CommunityGiveaway | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_giveaways")
      .update(patch)
      .eq("id", giveawayId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CommunityGiveaway | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.community_giveaways.findIndex((g) => g.id === giveawayId);
  if (idx === -1) return null;
  db.community_giveaways[idx] = { ...db.community_giveaways[idx], ...patch };
  await writeLocalDb(db);
  return db.community_giveaways[idx];
}

export async function deleteCommunityGiveaway(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("community_giveaways").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = await readLocalDb();
  db.community_giveaways = db.community_giveaways.filter((g) => g.id !== id);
  await writeLocalDb(db);
}

export async function assignGiveawayWinner(
  giveawayId: string,
  winner: GiveawayEntry
): Promise<CommunityGiveaway | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("community_giveaways")
      .update({ winner, status: "closed" })
      .eq("id", giveawayId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CommunityGiveaway | null) ?? null;
  }
  const db = await readLocalDb();
  const idx = db.community_giveaways.findIndex((g) => g.id === giveawayId);
  if (idx === -1) return null;
  db.community_giveaways[idx].winner = winner;
  db.community_giveaways[idx].status = "closed";
  await writeLocalDb(db);
  return db.community_giveaways[idx];
}

export async function getRouletteCandidates(): Promise<RouletteCandidate[]> {
  const [players, registrations] = await Promise.all([
    getRegisteredPlayers(true),
    getRegistrations(),
  ]);

  const byKey = new Map<
    string,
    {
      id: string;
      name: string;
      riot_id: string;
      discord: string;
      total: number;
      approved: number;
      hasAccount: boolean;
    }
  >();

  for (const p of players) {
    const key = (p.email || p.id).trim().toLowerCase();
    byKey.set(key, {
      id: p.id,
      name: p.name,
      riot_id: p.riot_id || "",
      discord: p.discord || "",
      total: 0,
      approved: 0,
      hasAccount: true,
    });
  }

  for (const reg of registrations) {
    if (reg.status === "rejected") continue;
    const emailKey = (reg.captain_email || "").trim().toLowerCase();
    const firstRiot = reg.players[0]?.riot_id || reg.team_name || "";
    const fallbackKey = `reg:${firstRiot.toLowerCase()}`;
    const existing =
      (emailKey ? byKey.get(emailKey) : undefined) || byKey.get(fallbackKey);

    if (existing) {
      existing.total += 1;
      if (reg.status === "approved") existing.approved += 1;
      if (!existing.riot_id && firstRiot) existing.riot_id = firstRiot;
      if (!existing.discord && reg.captain_discord) {
        existing.discord = reg.captain_discord;
      }
    } else if (emailKey || firstRiot) {
      byKey.set(emailKey || fallbackKey, {
        id: reg.id,
        name: reg.team_name || firstRiot || "Participante",
        riot_id: firstRiot,
        discord: reg.captain_discord || "",
        total: 1,
        approved: reg.status === "approved" ? 1 : 0,
        hasAccount: false,
      });
    }
  }

  const list: RouletteCandidate[] = [];
  for (const item of byKey.values()) {
    const pendingCount = Math.max(0, item.total - item.approved);
    const weight = 1 + item.approved * 2 + pendingCount;
    list.push({
      id: item.id,
      name: item.name,
      riot_id: item.riot_id,
      discord: item.discord,
      tournaments_count: item.total,
      approved_tournaments: item.approved,
      tickets_weight: weight,
      tier: item.total > 0 ? "activo" : "nuevo",
    });
  }

  return list.sort((a, b) => {
    if (b.tickets_weight !== a.tickets_weight) {
      return b.tickets_weight - a.tickets_weight;
    }
    return a.name.localeCompare(b.name, "es");
  });
}

export type PurgeTarget =
  | "giveaways"
  | "posts"
  | "highlights"
  | "champion_votes"
  | "registrations"
  | "tickets"
  | "quotes";

const NIL_UUID = "00000000-0000-0000-0000-000000000000";

export async function purgeCollections(targets: PurgeTarget[]): Promise<void> {
  const unique = Array.from(new Set(targets));
  if (unique.length === 0) return;

  const sb = getSupabaseAdmin();
  if (sb) {
    for (const target of unique) {
      if (target === "giveaways") {
        const { error } = await sb
          .from("community_giveaways")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      } else if (target === "posts") {
        const { error } = await sb
          .from("community_posts")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      } else if (target === "highlights") {
        const { error } = await sb
          .from("tiktok_highlights")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      } else if (target === "champion_votes") {
        const { error } = await sb
          .from("champion_votes")
          .delete()
          .neq("champion_name", "");
        if (error) throw new Error(error.message);
      } else if (target === "registrations") {
        const { error } = await sb
          .from("tournament_registrations")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      } else if (target === "tickets") {
        const { error } = await sb
          .from("support_tickets")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      } else if (target === "quotes") {
        const { error } = await sb
          .from("quotes")
          .delete()
          .neq("id", NIL_UUID);
        if (error) throw new Error(error.message);
      }
    }
    return;
  }

  const db = await readLocalDb();
  for (const target of unique) {
    if (target === "giveaways") db.community_giveaways = [];
    if (target === "posts") db.community_posts = [];
    if (target === "highlights") db.highlights = [];
    if (target === "champion_votes") db.champion_votes = {};
    if (target === "registrations") db.registrations = [];
    if (target === "tickets") db.tickets = [];
    if (target === "quotes") db.quotes = [];
  }
  await writeLocalDb(db);
}
