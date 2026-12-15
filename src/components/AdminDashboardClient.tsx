"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Gift,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { AdminSession } from "@/lib/admin-auth";
import {
  BackgroundVideo,
  CommunityGiveaway,
  CommunityPost,
  CommunityPostCategory,
  CvCategory,
  CvItem,
  PlayerRosterItem,
  PortfolioCategory,
  PortfolioProject,
  QuoteRequest,
  RegistrationStatus,
  SiteSettings,
  SupportTicket,
  TikTokHighlight,
  Tournament,
  TournamentMode,
  TournamentRegistration,
} from "@/lib/types";
import AnimatedBackdrop from "./AnimatedBackdrop";
import GiveawayRoulette from "./GiveawayRoulette";

type AdminTab =
  | "tournaments"
  | "community"
  | "players"
  | "highlights"
  | "portfolio"
  | "inbox"
  | "cv"
  | "settings";

const REG_STATUS_LABELS: Record<
  RegistrationStatus,
  { label: string; badgeClass: string }
> = {
  pre_registered: {
    label: "Paso 1: Pre-inscrito",
    badgeClass: "bg-indigo-100 text-indigo-800",
  },
  payment_submitted: {
    label: "Paso 2: Comprobante enviado",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  approved: {
    label: "Cupo Aprobado",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  rejected: {
    label: "Rechazado",
    badgeClass: "bg-red-100 text-red-800",
  },
};

export default function AdminDashboardClient({
  adminSession,
  initialSettings,
  initialTournaments,
  initialRegistrations,
  initialHighlights,
  initialBackgroundVideos,
  initialPortfolioItems,
  initialQuotes,
  initialTickets,
  initialCvItems,
  initialPosts,
  initialGiveaways,
  initialPlayers,
}: {
  adminSession: AdminSession;
  initialSettings: SiteSettings;
  initialTournaments: Tournament[];
  initialRegistrations: TournamentRegistration[];
  initialHighlights: TikTokHighlight[];
  initialBackgroundVideos: BackgroundVideo[];
  initialPortfolioItems: PortfolioProject[];
  initialQuotes: QuoteRequest[];
  initialTickets: SupportTicket[];
  initialCvItems: CvItem[];
  initialPosts: CommunityPost[];
  initialGiveaways: CommunityGiveaway[];
  initialPlayers: PlayerRosterItem[];
}) {
  const router = useRouter();
  const isOwner = adminSession.role === "owner";
  const [tab, setTab] = useState<AdminTab>("tournaments");
  const [statusMsg, setStatusMsg] = useState("");
  const [playerQuery, setPlayerQuery] = useState("");

  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [tournaments, setTournaments] =
    useState<Tournament[]>(initialTournaments);
  const [registrations, setRegistrations] =
    useState<TournamentRegistration[]>(initialRegistrations);
  const [highlights, setHighlights] =
    useState<TikTokHighlight[]>(initialHighlights);
  const [backgroundVideos, setBackgroundVideos] = useState<BackgroundVideo[]>(
    initialBackgroundVideos
  );
  const [portfolioItems, setPortfolioItems] = useState<PortfolioProject[]>(
    initialPortfolioItems
  );
  const [quotes, setQuotes] = useState<QuoteRequest[]>(initialQuotes);
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [cvItems, setCvItems] = useState<CvItem[]>(initialCvItems);
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts);
  const [giveaways, setGiveaways] =
    useState<CommunityGiveaway[]>(initialGiveaways);
  const players = initialPlayers;

  // Publicaciones & Sorteos comunidad
  const [postTitle, setPostTitle] = useState("");
  const [postCategory, setPostCategory] =
    useState<CommunityPostCategory>("anuncio");
  const [postAuthor, setPostAuthor] = useState(
    adminSession.account === "paolo"
      ? `${initialSettings.admin1_name || "Paolo"} · Admin`
      : adminSession.account === "stiward"
        ? `${initialSettings.admin2_name || "Stiward"} · Admin`
        : initialSettings.leader_name
  );
  const [postPinned, setPostPinned] = useState(false);
  const [postContent, setPostContent] = useState("");

  const [gTitle, setGTitle] = useState("");
  const [gPrize, setGPrize] = useState("");
  const [gEndsAt, setGEndsAt] = useState("");
  const [gReq, setGReq] = useState("");
  const [gDesc, setGDesc] = useState("");

  // Nuevo torneo
  const [tTitle, setTTitle] = useState("");
  const [tMode, setTMode] = useState<TournamentMode>("1v1");
  const [tFormatBadge, setTFormatBadge] = useState("BO3 · Hard Fearless");
  const [tDate, setTDate] = useState("");
  const [tSlots, setTSlots] = useState(16);
  const [tClp, setTClp] = useState(3000);
  const [tUsd, setTUsd] = useState(4);
  const [tPrize, setTPrize] = useState("");
  const [tRules, setTRules] = useState("");
  const [tChallonge, setTChallonge] = useState("");

  // Nuevo clip TikTok
  const [cTitle, setCTitle] = useState("");
  const [cHandle, setCHandle] = useState("@vipersnxs");
  const [cUrl, setCUrl] = useState("");
  const [cLabel, setCLabel] = useState("Jugada de la Comunidad");

  // Nuevo video MP4 de fondo
  const [vTitle, setVTitle] = useState("");
  const [vFile, setVFile] = useState<File | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Nuevo programa / proyecto portafolio
  const [pCat, setPCat] = useState<PortfolioCategory>("Programas & Sistemas");
  const [pTitle, setPTitle] = useState("");
  const [pSub, setPSub] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pTags, setPTags] = useState("");
  const [pRepo, setPRepo] = useState("");
  const [pDemo, setPDemo] = useState("");

  // Nuevo ítem Sobre mí
  const [cvCategory, setCvCategory] = useState<CvCategory>("experience");
  const [cvTitle, setCvTitle] = useState("");
  const [cvOrg, setCvOrg] = useState("");
  const [cvPeriod, setCvPeriod] = useState("");
  const [cvDesc, setCvDesc] = useState("");
  const [cvTags, setCvTags] = useState("");

  function flash(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  }

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleCreateTournament(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: tTitle,
        mode: tMode,
        format_badge: tFormatBadge,
        event_date: tDate,
        max_slots: Number(tSlots),
        fee_clp: Number(tClp),
        fee_usd: Number(tUsd),
        prize_pool: tPrize,
        rules: tRules,
        challonge_url: tChallonge,
        status: "open",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTournaments((prev) => [data.tournament, ...prev]);
      setTTitle("");
      setTDate("");
      setTPrize("");
      setTRules("");
      setTChallonge("");
      flash("Torneo creado y publicado.");
    }
  }

  async function handleDeleteTournament(id: string) {
    const res = await fetch(`/api/tournaments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTournaments((prev) => prev.filter((t) => t.id !== id));
      flash("Torneo eliminado.");
    }
  }

  async function handleTournamentStatus(
    id: string,
    status: Tournament["status"]
  ) {
    const res = await fetch("/api/tournaments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setTournaments((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
      flash("Estado del torneo actualizado.");
    }
  }

  async function handleCopyApprovedCheckin() {
    const approved = registrations.filter((r) => r.status === "approved");
    if (approved.length === 0) {
      flash("Aún no hay equipos/jugadores aprobados para copiar.");
      return;
    }
    const text = approved
      .map((r) => {
        const playersText = r.players
          .map((p) => `${p.riot_id} (${p.role})`)
          .join(", ");
        return `• [${r.tournament_title || "Torneo"}] ${r.team_name} | Discord: ${r.captain_discord} | ${playersText}`;
      })
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      flash(`Lista Check-in copiada (${approved.length} aprobados).`);
    } catch {
      flash("No se pudo acceder al portapapeles.");
    }
  }

  function handleExportAccountingCsv() {
    if (!isOwner) return;
    const rows: string[][] = [
      ["Tipo", "Nombre / Equipo", "Correo / Contacto", "Servicio / Torneo", "Monto / Rango", "Estado", "Fecha"],
      ...quotes.map((q) => [
        "Cotización Estudio",
        q.client_name,
        q.client_email,
        `${q.service} (${q.scope})`,
        q.estimated_range,
        q.status,
        q.created_at,
      ]),
      ...registrations.map((r) => [
        "Inscripción Torneo",
        r.team_name,
        `${r.captain_email} / ${r.captain_discord}`,
        r.tournament_title || r.tournament_id,
        r.payment_method === "chile_transfer" ? "Transferencia CLP" : "AstroPay USD",
        r.status,
        r.created_at,
      ]),
    ];

    const csv = rows
      .map((cols) =>
        cols
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reporte-contable-nesdry-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    flash("Planilla CSV contable descargada.");
  }

  async function handleRegStatus(id: string, status: "approved" | "rejected") {
    const res = await fetch("/api/tournaments/register", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      flash(
        status === "approved"
          ? "Cupo aprobado y correo de confirmación enviado."
          : "Inscripción rechazada."
      );
    }
  }

  async function handleDeleteRegistration(id: string) {
    const res = await fetch(
      `/api/tournaments/register?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setRegistrations((prev) => prev.filter((r) => r.id !== id));
      flash("Inscripción y comprobante eliminados.");
    }
  }

  async function handleCreateHighlight(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/highlights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: cTitle,
        player_handle: cHandle,
        tiktok_url: cUrl,
        tournament_label: cLabel,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setHighlights((prev) => [data.highlight, ...prev]);
      setCTitle("");
      setCUrl("");
      flash("Clip de TikTok agregado.");
    }
  }

  async function handleDeleteHighlight(id: string) {
    const res = await fetch(`/api/highlights?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      flash("Clip eliminado.");
    }
  }

  async function handleUploadBackgroundVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!vFile) return;
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append("title", vTitle || "Jugada Nexus Vipers");
      formData.append("video", vFile);

      const res = await fetch("/api/background-videos", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setBackgroundVideos((prev) => [data.video, ...prev]);
        setVTitle("");
        setVFile(null);
        flash("Video de fondo subido al escenario de Wild Rift.");
      } else {
        flash(data.error || "Error subiendo video.");
      }
    } finally {
      setUploadingVideo(false);
    }
  }

  async function handleDeleteBackgroundVideo(id: string) {
    const res = await fetch(
      `/api/background-videos?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setBackgroundVideos((prev) => prev.filter((v) => v.id !== id));
      flash("Video de fondo eliminado.");
    }
  }

  async function handleCreatePortfolio(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: pCat,
        title: pTitle,
        subtitle: pSub,
        description: pDesc,
        tags: pTags,
        repo_url: pRepo,
        demo_url: pDemo,
        image: "/images/hero-3d-studio.jpg",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPortfolioItems((prev) => [data.item, ...prev]);
      setPTitle("");
      setPSub("");
      setPDesc("");
      setPTags("");
      setPRepo("");
      setPDemo("");
      flash("Programa / proyecto agregado al Portafolio.");
    }
  }

  async function handleDeletePortfolio(id: string) {
    const res = await fetch(`/api/portfolio?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPortfolioItems((prev) => prev.filter((p) => p.id !== id));
      flash("Proyecto eliminado del Portafolio.");
    }
  }

  async function handleCreateCvItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: cvCategory,
        title: cvTitle,
        organization: cvOrg,
        period: cvPeriod,
        description: cvDesc,
        tags: cvTags,
        sort_order: cvItems.length + 1,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setCvItems((prev) => [...prev, data.item]);
      setCvTitle("");
      setCvOrg("");
      setCvPeriod("");
      setCvDesc("");
      setCvTags("");
      flash("Ítem agregado a Sobre mí.");
    }
  }

  async function handleDeleteCvItem(id: string) {
    const res = await fetch(`/api/cv?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCvItems((prev) => prev.filter((c) => c.id !== id));
      flash("Ítem eliminado de Sobre mí.");
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/community/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: postTitle,
        category: postCategory,
        author: postAuthor,
        pinned: postPinned,
        content: postContent,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => [data.post, ...prev]);
      setPostTitle("");
      setPostContent("");
      setPostPinned(false);
      flash("Publicación enviada al portal de jugadores.");
    }
  }

  async function handleDeletePost(id: string) {
    const res = await fetch(
      `/api/community/posts?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      flash("Publicación eliminada.");
    }
  }

  async function handleCreateGiveaway(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/community/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: gTitle,
        prize: gPrize,
        ends_at: gEndsAt,
        requirements: gReq,
        description: gDesc,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGiveaways((prev) => [data.giveaway, ...prev]);
      setGTitle("");
      setGPrize("");
      setGEndsAt("");
      setGReq("");
      setGDesc("");
      flash("Sorteo publicado para la comunidad.");
    }
  }

  async function handleDrawGiveaway(id: string) {
    const res = await fetch("/api/community/giveaways", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "draw", id }),
    });
    const data = await res.json();
    if (res.ok && data.giveaway) {
      setGiveaways((prev) =>
        prev.map((g) => (g.id === id ? data.giveaway : g))
      );
      flash(`¡Ganador elegido: ${data.winner?.user_name || ""}!`);
    } else {
      flash(data.error || "No se pudo sortear.");
    }
  }

  async function handleToggleGiveawayStatus(
    id: string,
    nextStatus: "open" | "closed"
  ) {
    const res = await fetch("/api/community/giveaways", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", id, status: nextStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setGiveaways((prev) =>
        prev.map((g) => (g.id === id ? data.giveaway : g))
      );
    }
  }

  async function handleDeleteGiveaway(id: string) {
    const res = await fetch(
      `/api/community/giveaways?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setGiveaways((prev) => prev.filter((g) => g.id !== id));
      flash("Sorteo eliminado.");
    }
  }

  async function handleSaveSettings(
    e?: React.FormEvent,
    patch?: Partial<SiteSettings>
  ) {
    e?.preventDefault();
    const payload = patch ? { ...settings, ...patch } : settings;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      flash("Configuración guardada en vivo.");
      router.refresh();
    }
  }

  async function updateQuote(id: string, status: QuoteRequest["status"]) {
    const res = await fetch("/api/quotes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status } : q))
      );
    }
  }

  async function updateTicket(id: string, status: SupportTicket["status"]) {
    const res = await fetch("/api/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    }
  }

  const cardClass = isOwner
    ? "rounded-3xl border border-[#43389C]/20 bg-white/95 p-6 shadow-sm backdrop-blur-md dark:border-indigo-500/25 dark:bg-[#110F24]/95 dark:text-[#EEF0FF]"
    : "rounded-3xl border border-emerald-500/25 bg-white/92 p-6 text-slate-900 shadow-lg backdrop-blur-md dark:bg-[#0D131D]/92 dark:text-slate-100";
  const inputClass = isOwner
    ? "w-full rounded-xl border border-[#43389C]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#43389C] dark:border-white/15 dark:bg-[#0A0918] dark:text-white"
    : "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-[#070B10] dark:text-white";

  const openTournamentsCount = tournaments.filter((t) => t.status === "open").length;
  const approvedRegsCount = registrations.filter((r) => r.status === "approved").length;
  const pendingRegsCount = registrations.filter(
    (r) => r.status === "pre_registered" || r.status === "payment_submitted"
  ).length;
  const openTicketsCount = tickets.filter((t) => t.status === "open").length;
  const filteredPlayers = players.filter((p) => {
    const q = playerQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.riot_id.toLowerCase().includes(q) ||
      p.discord.toLowerCase().includes(q)
    );
  });

  const adminTabs: Array<[AdminTab, string]> = isOwner
    ? [
        ["tournaments", "Torneos & Validación"],
        ["community", `Comunidad & Sorteos (${posts.length}/${giveaways.length})`],
        ["players", `Jugadores (${players.length})`],
        ["highlights", "Clips TikTok & Fondo MP4"],
        ["portfolio", `🔒 Portafolio (${portfolioItems.length})`],
        ["inbox", `🔒 Cotizaciones (${quotes.length}) & Tickets (${tickets.length})`],
        ["cv", "🔒 Sobre mí"],
        ["settings", "🔒 Pagos, Coaching & Accesos Staff"],
      ]
    : [
        ["tournaments", "Torneos & Check-in"],
        ["community", `Comunidad & Sorteos (${posts.length}/${giveaways.length})`],
        ["players", `Jugadores (${players.length})`],
        ["highlights", "Clips TikTok & Fondo MP4"],
        ["inbox", `Soporte Gamer & Sponsors (${tickets.length})`],
        ["settings", "Redes Comunidad & Perfiles Staff"],
      ];

  return (
    <div
      className={`${
        isOwner ? "paper-grain" : "nexus-esports-bg"
      } relative min-h-screen overflow-hidden py-10`}
    >
      <AnimatedBackdrop variant={isOwner ? "editorial" : "wild-rift"} />

      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div
          className={`flex flex-col gap-4 rounded-3xl border p-6 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between ${
            isOwner
              ? "border-[#43389C]/25 bg-white/95 dark:border-indigo-500/25 dark:bg-[#110F24]/95"
              : "border-emerald-500/30 bg-white/92 text-slate-900 dark:bg-[#0D131D]/92 dark:text-slate-100"
          }`}
        >
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase ${
                isOwner
                  ? "bg-[#EEF0FF] text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-200"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {isOwner ? (
                <>
                  <Lock className="h-3 w-3" />
                  Super Admin · Acceso Total
                </>
              ) : (
                <>
                  <Swords className="h-3 w-3" />
                  Acceso exclusivo The OG Nexus Vipers · Espacio personal de Nesdry aislado
                </>
              )}
            </span>
            <h1 className="font-editorial mt-2 text-3xl font-bold">
              {isOwner
                ? "Panel Maestro · Nesdry Osorio"
                : `Panel Staff Wild Rift · Hola, ${adminSession.staffName}`}
            </h1>
            <p className="text-xs opacity-75">
              {isOwner
                ? "Control completo de Estudio Creativo, Contabilidad CSV, Portafolio, Sobre mí, Coaching y Wild Rift."
                : "Gestiona torneos 1v1–5v5, check-in, publicaciones, sorteos, clips y soporte comunitario."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {statusMsg && (
              <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
                {statusMsg}
              </span>
            )}
            {isOwner && (
              <button
                type="button"
                onClick={handleExportAccountingCsv}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar CSV Contable
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold ${
                isOwner
                  ? "border-[#43389C]/30 text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:text-indigo-300 dark:hover:bg-white/5"
                  : "border-emerald-500/35 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
              }`}
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Barra de 4 KPIs adaptada al rol */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isOwner ? (
            <>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Cotizaciones Estudio
                </p>
                <p className="mt-1 text-3xl font-extrabold text-[#43389C] dark:text-indigo-300">
                  {quotes.length}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  {quotes.filter((q) => q.status === "new").length} nuevas por responder
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Portafolio & Sobre mí
                </p>
                <p className="mt-1 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {portfolioItems.length}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  {cvItems.length} bloques en /sobre-mi
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Torneos & Paso 2
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {approvedRegsCount}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  {pendingRegsCount} en validación · {openTournamentsCount} torneos abiertos
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Comunidad & Sorteos
                </p>
                <p className="mt-1 text-3xl font-extrabold text-cyan-600 dark:text-cyan-400">
                  {players.length}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Jugadores registrados · {giveaways.filter((g) => g.status === "open").length} sorteos activos
                </p>
              </div>
            </>
          ) : (
            <>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Torneos Activos
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-500">
                  {openTournamentsCount}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  {approvedRegsCount} cupos aprobados en total
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Validación / Check-in
                </p>
                <p className="mt-1 text-3xl font-extrabold text-amber-500">
                  {pendingRegsCount}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Solicitudes pendientes de revisar
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Roster Jugadores
                </p>
                <p className="mt-1 text-3xl font-extrabold text-cyan-500">
                  {players.length}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Cuentas gamers activas en /cuenta
                </p>
              </div>
              <div className={cardClass}>
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                  Soporte Gamer & Sponsors
                </p>
                <p className="mt-1 text-3xl font-extrabold text-indigo-500 dark:text-indigo-300">
                  {openTicketsCount}
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Tickets abiertos de comunidad
                </p>
              </div>
            </>
          )}
        </div>

        {/* Pestañas */}
        <div className="flex flex-wrap gap-2">
          {adminTabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === key
                  ? isOwner
                    ? "bg-[#43389C] text-white dark:bg-indigo-500"
                    : "bg-emerald-500 text-slate-950"
                  : isOwner
                    ? "border border-[#43389C]/25 bg-white text-[#141224] dark:border-white/15 dark:bg-[#110F24] dark:text-slate-200"
                    : "border border-emerald-500/25 bg-white/90 text-slate-800 dark:bg-[#0D131D] dark:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: Torneos y Doble Validación */}
        {tab === "tournaments" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateTournament}
              className={`space-y-3 lg:col-span-5 ${cardClass}`}
            >
              <h2 className="text-lg font-bold">Crear nuevo torneo</h2>
              <input
                required
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                placeholder="Nombre del torneo"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tMode}
                  onChange={(e) => setTMode(e.target.value as TournamentMode)}
                  className={inputClass}
                >
                  {(["1v1", "2v2", "3v3", "4v4", "5v5"] as const).map((m) => (
                    <option key={m} value={m}>
                      Modo {m}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={tFormatBadge}
                  onChange={(e) => setTFormatBadge(e.target.value)}
                  placeholder="Ej. BO3 · Hard Fearless"
                  className={inputClass}
                />
              </div>
              <input
                required
                value={tDate}
                onChange={(e) => setTDate(e.target.value)}
                placeholder="Fecha / Hora Chile"
                className={inputClass}
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={tSlots}
                  onChange={(e) => setTSlots(Number(e.target.value))}
                  placeholder="Cupos"
                  className={inputClass}
                />
                <input
                  type="number"
                  value={tClp}
                  onChange={(e) => setTClp(Number(e.target.value))}
                  placeholder="CLP"
                  className={inputClass}
                />
                <input
                  type="number"
                  value={tUsd}
                  onChange={(e) => setTUsd(Number(e.target.value))}
                  placeholder="USD"
                  className={inputClass}
                />
              </div>
              <input
                required
                value={tPrize}
                onChange={(e) => setTPrize(e.target.value)}
                placeholder="Premio (ej. 70% del pozo)"
                className={inputClass}
              />
              <input
                value={tChallonge}
                onChange={(e) => setTChallonge(e.target.value)}
                placeholder="URL de llaves Challonge (opcional)"
                className={inputClass}
              />
              <textarea
                required
                rows={3}
                value={tRules}
                onChange={(e) => setTRules(e.target.value)}
                placeholder="Reglas de jugabilidad (Fearless) + reglas de conducta..."
                className={inputClass}
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#43389C] py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                Publicar torneo
              </button>
            </form>

            <div className="space-y-6 lg:col-span-7">
              <div className={cardClass}>
                <h2 className="text-lg font-bold">
                  Torneos publicados ({tournaments.length})
                </h2>
                <div className="mt-3 space-y-2.5">
                  {tournaments.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3.5 text-sm dark:border-white/10 dark:bg-[#0A0918]"
                    >
                      <div>
                        <span className="mr-2 rounded-full bg-[#43389C] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-indigo-500">
                          {t.mode}
                        </span>
                        <strong>{t.title}</strong>
                        <p className="text-xs opacity-70 mt-0.5">
                          {t.format_badge} · {t.event_date} · $
                          {t.fee_clp.toLocaleString("es-CL")} CLP / ${t.fee_usd}{" "}
                          USD
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Estado de ${t.title}`}
                          value={t.status}
                          onChange={(e) =>
                            handleTournamentStatus(
                              t.id,
                              e.target.value as Tournament["status"]
                            )
                          }
                          className="rounded-lg border border-black/15 bg-white px-2 py-1 text-xs font-bold dark:border-white/15 dark:bg-[#110F24]"
                        >
                          <option value="open">Abierto</option>
                          <option value="in_progress">En Curso</option>
                          <option value="closed">Cerrado</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteTournament(t.id)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    Solicitudes & Doble Validación ({registrations.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyApprovedCheckin}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copiar Check-in Aprobados
                  </button>
                </div>
                {registrations.length === 0 ? (
                  <p className="mt-3 text-xs opacity-65">
                    Aún no hay inscripciones recibidas.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {registrations.map((r) => {
                      const st =
                        REG_STATUS_LABELS[r.status] ??
                        REG_STATUS_LABELS.pre_registered;
                      return (
                        <div
                          key={r.id}
                          className="rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-4 text-xs space-y-2 dark:border-white/10 dark:bg-[#0A0918]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <strong className="text-sm">{r.team_name}</strong>{" "}
                              <span className="text-[#43389C] dark:text-indigo-300 font-semibold">
                                ({r.tournament_title})
                              </span>
                              <p className="opacity-75">
                                {r.captain_email} · Discord: {r.captain_discord} ·{" "}
                                {r.payment_method === "chile_transfer"
                                  ? "Chile"
                                  : "AstroPay"}
                                {r.favorite_champion
                                  ? ` · Main: ${r.favorite_champion}`
                                  : ""}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-bold ${st.badgeClass}`}
                            >
                              {st.label}
                            </span>
                          </div>
                          <p className="opacity-85">
                            Jugadores:{" "}
                            {r.players
                              .map((p) => `${p.riot_id} [${p.role}]`)
                              .join(", ")}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div>
                              {r.proof_url ? (
                                <a
                                  href={r.proof_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-[#43389C] underline dark:text-indigo-300"
                                >
                                  Ver comprobante
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <a
                                  href={`/wild-rift/pago/${r.payment_token}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-indigo-500 underline dark:text-indigo-300"
                                >
                                  Enlace Paso 2 privado
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleRegStatus(r.id, "approved")}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 font-bold text-white"
                              >
                                <Check className="h-3 w-3" />
                                Aprobar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegStatus(r.id, "rejected")}
                                className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 font-bold text-white"
                              >
                                <X className="h-3 w-3" />
                                Rechazar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRegistration(r.id)}
                                className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-2.5 py-1 font-bold text-red-600 dark:bg-transparent dark:border-red-500/40"
                              >
                                <Trash2 className="h-3 w-3" />
                                Borrar
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Publicaciones, Ruleta & Sorteos para Jugadores */}
        {tab === "community" && (
          <div className="space-y-6">
            <GiveawayRoulette
              giveaways={giveaways}
              cardClass={cardClass}
              inputClass={inputClass}
              onGiveawayUpdated={(updated) => {
                setGiveaways((prev) =>
                  prev.map((g) => (g.id === updated.id ? updated : g))
                );
                flash(
                  `Ganador guardado en ${updated.title}: ${updated.winner?.user_name || ""}`
                );
              }}
            />

            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreatePost}
                className={`space-y-3 lg:col-span-5 ${cardClass}`}
              >
                <div className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />
                  <h2 className="text-lg font-bold">
                    Nueva Publicación para Jugadores
                  </h2>
                </div>
                <input
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Título del anuncio o publicación"
                  className={inputClass}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={postCategory}
                    onChange={(e) =>
                      setPostCategory(e.target.value as CommunityPostCategory)
                    }
                    className={inputClass}
                  >
                    <option value="anuncio">Anuncio General</option>
                    <option value="torneo">Torneos</option>
                    <option value="actualizacion">Actualización</option>
                    <option value="familia">Familia Nexus</option>
                  </select>
                  <select
                    value={postAuthor}
                    onChange={(e) => setPostAuthor(e.target.value)}
                    className={inputClass}
                  >
                    {isOwner && (
                      <option value={settings.leader_name}>
                        {settings.leader_name}
                      </option>
                    )}
                    <option value={`${settings.admin1_name} · Admin`}>
                      {settings.admin1_name} · Admin
                    </option>
                    <option value={`${settings.admin2_name} · Admin`}>
                      {settings.admin2_name} · Admin
                    </option>
                    {isOwner && (
                      <option value="Nesdry, Paolo & Stiward">
                        Nesdry, Paolo & Stiward
                      </option>
                    )}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Mensaje para los jugadores en /cuenta..."
                  className={inputClass}
                />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={postPinned}
                    onChange={(e) => setPostPinned(e.target.checked)}
                  />
                  Fijar arriba en el muro de jugadores
                </label>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#43389C] py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
                >
                  <Plus className="h-4 w-4" />
                  Publicar aviso
                </button>
              </form>

              <div className={`space-y-3 lg:col-span-7 ${cardClass}`}>
                <h2 className="text-lg font-bold">
                  Publicaciones Activas ({posts.length})
                </h2>
                {posts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3.5 text-xs dark:border-white/10 dark:bg-[#0A0918]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 font-bold uppercase text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
                          {p.category}
                        </span>
                        {p.pinned && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                            Fijado
                          </span>
                        )}
                        <span className="opacity-65">{p.author}</span>
                      </div>
                      <p className="mt-1 text-sm font-bold">{p.title}</p>
                      <p className="mt-1 opacity-80">{p.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(p.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateGiveaway}
                className={`space-y-3 lg:col-span-5 ${cardClass}`}
              >
                <div className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-emerald-500" />
                  <h2 className="text-lg font-bold">Crear Nuevo Sorteo</h2>
                </div>
                <input
                  required
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  placeholder="Título (ej. Sorteo Skin Épica)"
                  className={inputClass}
                />
                <input
                  required
                  value={gPrize}
                  onChange={(e) => setGPrize(e.target.value)}
                  placeholder="Premio (ej. 1 Aspecto Wild Rift o Pase)"
                  className={inputClass}
                />
                <input
                  required
                  value={gEndsAt}
                  onChange={(e) => setGEndsAt(e.target.value)}
                  placeholder="Fecha / hora del sorteo (ej. Viernes 21:00 Chile)"
                  className={inputClass}
                />
                <input
                  value={gReq}
                  onChange={(e) => setGReq(e.target.value)}
                  placeholder="Requisito (ej. Estar en Discord y WhatsApp)"
                  className={inputClass}
                />
                <textarea
                  required
                  rows={3}
                  value={gDesc}
                  onChange={(e) => setGDesc(e.target.value)}
                  placeholder="Detalles del sorteo..."
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  <Gift className="h-4 w-4" />
                  Lanzar Sorteo
                </button>
              </form>

              <div className={`space-y-3 lg:col-span-7 ${cardClass}`}>
                <h2 className="text-lg font-bold">
                  Sorteos de la Comunidad ({giveaways.length})
                </h2>
                {giveaways.map((g) => (
                  <div
                    key={g.id}
                    className="space-y-2.5 rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-4 text-xs dark:border-white/10 dark:bg-[#0A0918]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                            g.status === "open"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {g.status === "open" ? "Abierto" : "Cerrado"}
                        </span>
                        <h3 className="mt-1.5 text-sm font-bold">{g.title}</h3>
                        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                          Premio: {g.prize} · Cierre: {g.ends_at}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDrawGiveaway(g.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Sortear Ganador
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleGiveawayStatus(
                              g.id,
                              g.status === "open" ? "closed" : "open"
                            )
                          }
                          className="rounded-full border border-[#43389C]/25 px-3 py-1.5 font-semibold"
                        >
                          {g.status === "open" ? "Cerrar" : "Reabrir"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGiveaway(g.id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {g.winner && (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5 font-bold text-emerald-800 dark:text-emerald-300">
                        Ganador elegido: {g.winner.user_name} ({g.winner.riot_id}
                        {g.winner.discord ? ` · ${g.winner.discord}` : ""})
                      </div>
                    )}

                    <div>
                      <p className="font-bold opacity-80">
                        Participantes inscritos ({g.entries.length}):
                      </p>
                      {g.entries.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {g.entries.map((entry) => (
                            <span
                              key={entry.user_id}
                              className="rounded-full border border-[#43389C]/20 bg-white px-2.5 py-0.5 text-[11px] dark:border-white/15 dark:bg-[#110F24]"
                            >
                              {entry.user_name} ({entry.riot_id})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Clips TikTok & Fondo MP4 */}
        {tab === "highlights" && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <form
                onSubmit={handleCreateHighlight}
                className={`space-y-3 ${cardClass}`}
              >
                <h2 className="text-lg font-bold">
                  Agregar Jugada de la Comunidad (TikTok)
                </h2>
                <input
                  required
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  placeholder="Título de la jugada"
                  className={inputClass}
                />
                <input
                  required
                  value={cHandle}
                  onChange={(e) => setCHandle(e.target.value)}
                  placeholder="@jugador o @vipersnxs"
                  className={inputClass}
                />
                <input
                  required
                  type="url"
                  value={cUrl}
                  onChange={(e) => setCUrl(e.target.value)}
                  placeholder="https://www.tiktok.com/@vipersnxs/video/..."
                  className={inputClass}
                />
                <input
                  value={cLabel}
                  onChange={(e) => setCLabel(e.target.value)}
                  placeholder="Etiqueta (ej. Jugada de la Comunidad)"
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#43389C] py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
                >
                  Publicar jugada
                </button>
              </form>

              <div className={`space-y-2.5 ${cardClass}`}>
                <h2 className="text-lg font-bold">
                  Clips publicados ({highlights.length})
                </h2>
                {highlights.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3 text-sm dark:border-white/10 dark:bg-[#0A0918]"
                  >
                    <div>
                      <strong>{h.title}</strong>
                      <p className="text-xs opacity-65">
                        {h.player_handle} · {h.tournament_label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteHighlight(h.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <form
                onSubmit={handleUploadBackgroundVideo}
                className={`space-y-3 ${cardClass}`}
              >
                <div className="flex items-center gap-2">
                  <Film className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />
                  <h2 className="text-lg font-bold">
                    Videos MP4 de Fondo en Wild Rift
                  </h2>
                </div>
                <p className="text-xs opacity-75">
                  Sube tus jugadas de TikTok descargadas en MP4 (máx. 25 MB)
                  para reproducirlas de fondo en <code>/wild-rift</code>.
                </p>
                <input
                  required
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  placeholder="Nombre del clip (ej. Pentakill Ahri)"
                  className={inputClass}
                />
                <input
                  required
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={(e) => setVFile(e.target.files?.[0] ?? null)}
                  className={inputClass}
                />
                <button
                  disabled={uploadingVideo}
                  type="submit"
                  className="w-full rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                >
                  {uploadingVideo ? "Subiendo video..." : "Subir video de fondo"}
                </button>
              </form>

              <div className={`space-y-2.5 ${cardClass}`}>
                <h2 className="text-lg font-bold">
                  Videos activos en el fondo ({backgroundVideos.length})
                </h2>
                {backgroundVideos.length === 0 ? (
                  <p className="text-xs opacity-65">
                    Actualmente se muestra el carrusel animado de campeones de
                    Wild Rift.
                  </p>
                ) : (
                  backgroundVideos.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3 text-sm dark:border-white/10 dark:bg-[#0A0918]"
                    >
                      <div>
                        <strong>{v.title}</strong>
                        <p className="text-xs opacity-65 truncate max-w-[220px]">
                          {v.video_url}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBackgroundVideo(v.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: Roster de Jugadores */}
        {tab === "players" && (
          <div className={`space-y-4 ${cardClass}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="inline-flex items-center gap-2 text-lg font-bold">
                  <Users className="h-5 w-5 text-emerald-500" />
                  Roster de Jugadores Registrados ({players.length})
                </h2>
                <p className="text-xs opacity-70">
                  {isOwner
                    ? "Cuentas registradas en /cuenta con Riot ID, Discord y correo."
                    : "Cuentas de jugadores en /cuenta (correos protegidos por privacidad)."}
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 opacity-55" />
                <input
                  value={playerQuery}
                  onChange={(e) => setPlayerQuery(e.target.value)}
                  placeholder="Buscar Nick, Riot ID o Discord..."
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            {filteredPlayers.length === 0 ? (
              <p className="text-xs opacity-65">
                No hay jugadores registrados que coincidan con la búsqueda.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPlayers.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-emerald-500/20 bg-black/[0.02] p-4 text-xs dark:bg-white/[0.03]"
                  >
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      Riot ID: {p.riot_id || "Sin vincular"}
                    </p>
                    <p className="opacity-75">
                      Discord: {p.discord || "Sin indicar"}
                    </p>
                    {p.favorite_champion && (
                      <p className="opacity-75">Main: {p.favorite_champion}</p>
                    )}
                    {isOwner && p.email && (
                      <p className="mt-1 truncate opacity-65">{p.email}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Portafolio & Programas Dinámicos (Solo Nesdry) */}
        {isOwner && tab === "portfolio" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreatePortfolio}
              className={`space-y-3 lg:col-span-5 ${cardClass}`}
            >
              <h2 className="text-lg font-bold">
                Subir Nuevo Programa o Proyecto
              </h2>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as PortfolioCategory)}
                className={inputClass}
              >
                <option value="Programas & Sistemas">Programas & Sistemas</option>
                <option value="UX/UI & Canva">UX/UI & Canva</option>
                <option value="Branding & IA">Branding & IA</option>
              </select>
              <input
                required
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="Nombre del programa o proyecto"
                className={inputClass}
              />
              <input
                required
                value={pSub}
                onChange={(e) => setPSub(e.target.value)}
                placeholder="Subtítulo (ej. Sistema Web + Supabase)"
                className={inputClass}
              />
              <textarea
                required
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Qué hace y qué problema resuelve..."
                className={inputClass}
              />
              <input
                value={pTags}
                onChange={(e) => setPTags(e.target.value)}
                placeholder="Tecnologías / herramientas (Python, React, Canva)"
                className={inputClass}
              />
              <input
                type="url"
                value={pRepo}
                onChange={(e) => setPRepo(e.target.value)}
                placeholder="Link GitHub (opcional)"
                className={inputClass}
              />
              <input
                type="url"
                value={pDemo}
                onChange={(e) => setPDemo(e.target.value)}
                placeholder="Link Demo / Figma / Web (opcional)"
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#43389C] py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
              >
                Publicar en Portafolio
              </button>
            </form>

            <div className={`lg:col-span-7 space-y-2.5 ${cardClass}`}>
              <h2 className="text-lg font-bold">
                Programas y Proyectos publicados ({portfolioItems.length})
              </h2>
              {portfolioItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3.5 text-xs dark:border-white/10 dark:bg-[#0A0918]"
                >
                  <div>
                    <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 font-bold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
                      {item.category}
                    </span>
                    <p className="mt-1 text-sm font-bold">{item.title}</p>
                    <p className="opacity-70">{item.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePortfolio(item.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Cotizaciones (Solo Nesdry) y Soporte */}
        {tab === "inbox" && (
          <div className={`grid gap-6 ${isOwner ? "lg:grid-cols-2" : ""}`}>
            {isOwner && (
              <div className={`space-y-3 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    Cotizaciones ({quotes.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleExportAccountingCsv}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                  >
                    <Download className="h-3 w-3" />
                    CSV Contable
                  </button>
                </div>
                {quotes.length === 0 ? (
                  <p className="text-xs opacity-60">Sin cotizaciones aún.</p>
                ) : (
                  quotes.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-4 text-xs space-y-1.5 dark:border-white/10 dark:bg-[#0A0918]"
                    >
                      <div className="flex justify-between font-bold">
                        <span>
                          {q.client_name} · {q.service}
                        </span>
                        <span className="text-[#43389C] dark:text-indigo-300">
                          {q.estimated_range}
                        </span>
                      </div>
                      <p className="opacity-75">
                        {q.client_email} · {q.scope} · {q.urgency}
                      </p>
                      <p className="opacity-90">{q.details}</p>
                      <div className="pt-1 flex gap-2">
                        {(["new", "contacted", "archived"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateQuote(q.id, st)}
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              q.status === st
                                ? "bg-[#43389C] text-white dark:bg-indigo-500"
                                : "bg-white border border-[#43389C]/20 dark:bg-transparent dark:border-white/20"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className={`space-y-3 ${cardClass}`}>
              <h2 className="text-lg font-bold">
                {isOwner
                  ? `Tickets de Soporte & Sponsors (${tickets.length})`
                  : `Soporte Gamer & Sponsors (${tickets.length})`}
              </h2>
              {tickets.length === 0 ? (
                <p className="text-xs opacity-60">Sin tickets pendientes.</p>
              ) : (
                tickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-4 text-xs space-y-1.5 dark:border-white/10 dark:bg-[#0A0918]"
                  >
                    <div className="flex justify-between font-bold">
                      <span>
                        [{t.origin}] {t.subject}
                      </span>
                      <span>{t.status}</span>
                    </div>
                    <p className="opacity-75">
                      {t.name} ({t.email})
                    </p>
                    <p className="opacity-90">{t.message}</p>
                    <div className="pt-1 flex gap-2">
                      {(["open", "resolved"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateTicket(t.id, st)}
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            t.status === st
                              ? "bg-emerald-600 text-white"
                              : "bg-white border border-[#43389C]/20 dark:bg-transparent dark:border-white/20"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Sobre mí Editable (Solo Nesdry) */}
        {isOwner && tab === "cv" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCvItem}
              className={`space-y-3 lg:col-span-5 ${cardClass}`}
            >
              <h2 className="text-lg font-bold">Agregar bloque a Sobre mí</h2>
              <select
                value={cvCategory}
                onChange={(e) => setCvCategory(e.target.value as CvCategory)}
                className={inputClass}
              >
                <option value="experience">Experiencia & Práctica</option>
                <option value="education">Formación Académica</option>
                <option value="project">Proyecto Adicional</option>
                <option value="skill">Habilidad</option>
              </select>
              <input
                required
                value={cvTitle}
                onChange={(e) => setCvTitle(e.target.value)}
                placeholder="Título / Cargo / Estudio"
                className={inputClass}
              />
              <input
                required
                value={cvOrg}
                onChange={(e) => setCvOrg(e.target.value)}
                placeholder="Institución / Empresa"
                className={inputClass}
              />
              <input
                required
                value={cvPeriod}
                onChange={(e) => setCvPeriod(e.target.value)}
                placeholder="Período (ej. En curso)"
                className={inputClass}
              />
              <textarea
                required
                rows={3}
                value={cvDesc}
                onChange={(e) => setCvDesc(e.target.value)}
                placeholder="Descripción de logros y herramientas..."
                className={inputClass}
              />
              <input
                value={cvTags}
                onChange={(e) => setCvTags(e.target.value)}
                placeholder="Etiquetas separadas por coma"
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#43389C] py-2.5 text-sm font-semibold text-white dark:bg-indigo-500"
              >
                Agregar a Sobre mí
              </button>
            </form>

            <div className={`lg:col-span-7 space-y-2.5 ${cardClass}`}>
              <h2 className="text-lg font-bold">
                Bloques actuales en /sobre-mi ({cvItems.length})
              </h2>
              {cvItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#43389C]/15 bg-[#FAF8F3] p-3.5 text-xs dark:border-white/10 dark:bg-[#0A0918]"
                >
                  <div>
                    <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 font-bold text-[#43389C] uppercase dark:bg-indigo-500/20 dark:text-indigo-300">
                      {item.category}
                    </span>
                    <p className="mt-1 text-sm font-bold">{item.title}</p>
                    <p className="opacity-70">
                      {item.organization} · {item.period}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCvItem(item.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: Configuración según Rol */}
        {tab === "settings" && (
          <div className={`grid gap-6 ${isOwner ? "lg:grid-cols-12" : ""}`}>
            {isOwner && (
              <div className="space-y-6 lg:col-span-5">
                <div className={`space-y-4 ${cardClass}`}>
                  <h2 className="text-lg font-bold">Módulo Coaching</h2>
                  <p className="text-xs leading-relaxed opacity-75">
                    Mientras esté desactivado, nadie verá Coaching en el menú y la
                    ruta <code>/coaching</code> mostrará un aviso privado.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      handleSaveSettings(undefined, {
                        coaching_enabled: !settings.coaching_enabled,
                      })
                    }
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 font-bold text-sm transition ${
                      settings.coaching_enabled
                        ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                        : "border-[#43389C]/25 bg-[#FAF8F3] text-[#141224] dark:border-white/15 dark:bg-[#0A0918] dark:text-white"
                    }`}
                  >
                    <span>
                      {settings.coaching_enabled
                        ? "Coaching VISIBLE al público"
                        : "Coaching OCULTO al público"}
                    </span>
                    {settings.coaching_enabled ? (
                      <Eye className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-[#43389C] dark:text-indigo-300" />
                    )}
                  </button>
                </div>

                <div className={`space-y-3 ${cardClass}`}>
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-emerald-500" />
                    <h2 className="text-lg font-bold">
                      Accesos de Paolo & Stiward (Solo Wild Rift)
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed opacity-80">
                    Sus cuentas tienen rol restringido (<code>wr_admin</code>):
                    solo administran torneos, check-in, publicaciones, sorteos,
                    clips y tickets de Wild Rift. No tienen acceso a cotizaciones,
                    portafolio, Sobre mí, Coaching ni datos bancarios.
                  </p>
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs space-y-1">
                    <p>
                      <strong>Enlace de ingreso Staff:</strong>{" "}
                      <code>/admin/login</code> (eligen su perfil{" "}
                      <strong>Paolo</strong> o <strong>Stiward</strong> e
                      ingresan su clave).
                    </p>
                    <p>
                      <strong>Paolo:</strong> clave local <code>paolo-vipers-2026</code>{" "}
                      (var <code>PAOLO_ADMIN_PASSWORD</code>)
                    </p>
                    <p>
                      <strong>Stiward:</strong> clave local{" "}
                      <code>stiward-vipers-2026</code> (var{" "}
                      <code>STIWARD_ADMIN_PASSWORD</code>)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const url = `${window.location.origin}/admin/login`;
                      await navigator.clipboard.writeText(url);
                      flash(`Enlace copiado: ${url}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copiar link de acceso (/admin/login)
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => handleSaveSettings(e)}
              className={`space-y-3 ${isOwner ? "lg:col-span-7" : ""} ${cardClass}`}
            >
              <h2 className="text-lg font-bold">
                {isOwner
                  ? "Redes, Familia The Originals & Datos de Pago Privados"
                  : "Redes de la Comunidad & Perfiles Staff (Paolo / Stiward)"}
              </h2>

              {isOwner && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    Los datos bancarios y AstroPay nunca salen en la página
                    pública ni en el panel de Paolo/Stiward; solo se envían en el
                    Paso 2 al participante inscrito.
                  </span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {isOwner && (
                  <>
                    <div>
                      <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                        Instagram Personal
                      </label>
                      <input
                        value={settings.instagram_url}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            instagram_url: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                        TikTok Personal (pega tu URL real aquí)
                      </label>
                      <input
                        value={settings.personal_tiktok_url}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            personal_tiktok_url: e.target.value,
                          })
                        }
                        placeholder="https://www.tiktok.com/@tu_usuario"
                        className={inputClass}
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    TikTok Comunidad (Wild Rift)
                  </label>
                  <input
                    value={settings.community_tiktok_url}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        community_tiktok_url: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    Discord Comunidad
                  </label>
                  <input
                    value={settings.discord_url}
                    onChange={(e) =>
                      setSettings({ ...settings, discord_url: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    WhatsApp Comunidad (enlace grupal)
                  </label>
                  <input
                    value={settings.community_whatsapp_url}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        community_whatsapp_url: e.target.value,
                      })
                    }
                    placeholder="https://chat.whatsapp.com/..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className={`grid gap-3 ${isOwner ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {isOwner && (
                  <div>
                    <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                      Líder Fundadora
                    </label>
                    <input
                      value={settings.leader_name}
                      onChange={(e) =>
                        setSettings({ ...settings, leader_name: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    Admin & Amigo 1 (Paolo)
                  </label>
                  <input
                    value={settings.admin1_name}
                    onChange={(e) =>
                      setSettings({ ...settings, admin1_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    Admin & Amigo 2 (Stiward)
                  </label>
                  <input
                    value={settings.admin2_name}
                    onChange={(e) =>
                      setSettings({ ...settings, admin2_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    Instagram de {settings.admin1_name || "Paolo"}
                  </label>
                  <input
                    value={settings.admin1_ig_url}
                    onChange={(e) =>
                      setSettings({ ...settings, admin1_ig_url: e.target.value })
                    }
                    placeholder="https://www.instagram.com/..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    TikTok de {settings.admin1_name || "Paolo"}
                  </label>
                  <input
                    value={settings.admin1_tiktok_url}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        admin1_tiktok_url: e.target.value,
                      })
                    }
                    placeholder="https://www.tiktok.com/@..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    Instagram de {settings.admin2_name || "Stiward"}
                  </label>
                  <input
                    value={settings.admin2_ig_url}
                    onChange={(e) =>
                      setSettings({ ...settings, admin2_ig_url: e.target.value })
                    }
                    placeholder="https://www.instagram.com/..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                    TikTok de {settings.admin2_name || "Stiward"}
                  </label>
                  <input
                    value={settings.admin2_tiktok_url}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        admin2_tiktok_url: e.target.value,
                      })
                    }
                    placeholder="https://www.tiktok.com/@..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                  Historia Familiar (The Originals)
                </label>
                <textarea
                  rows={3}
                  value={settings.founders_story}
                  onChange={(e) =>
                    setSettings({ ...settings, founders_story: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {isOwner && (
                <>
                  <div>
                    <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                      Datos Privados Transferencia Chile (Torneos CLP)
                    </label>
                    <textarea
                      rows={2}
                      value={settings.chile_bank_info}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          chile_bank_info: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#43389C] dark:text-indigo-300">
                      Datos Privados AstroPay Internacional (Torneos USD)
                    </label>
                    <textarea
                      rows={2}
                      value={settings.astropay_info}
                      onChange={(e) =>
                        setSettings({ ...settings, astropay_info: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className={`rounded-full px-6 py-2.5 text-sm font-semibold ${
                  isOwner
                    ? "bg-[#43389C] text-white dark:bg-indigo-500"
                    : "bg-emerald-500 text-slate-950 font-bold"
                }`}
              >
                Guardar configuración
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
