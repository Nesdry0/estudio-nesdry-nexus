"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  FolderKanban,
  Gift,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageCircle,
  Moon,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { AdminSession } from "@/lib/admin-auth";
import { compressImageToDataUrl } from "@/lib/compress-image";
import { getSiteLinks } from "@/lib/domains";
import {
  BackgroundVideo,
  CommunityGiveaway,
  CommunityPost,
  CommunityPostCategory,
  CvCategory,
  CvItem,
  PaymentMethod,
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
import ConfirmDeleteButton from "./ConfirmDeleteButton";
import GiveawayRoulette from "./GiveawayRoulette";
import { useTheme } from "./ThemeProvider";

type AdminTab =
  | "overview"
  | "tournaments"
  | "community"
  | "players"
  | "highlights"
  | "portfolio"
  | "inbox"
  | "cv"
  | "settings";

type PurgeTarget =
  | "giveaways"
  | "posts"
  | "highlights"
  | "champion_votes"
  | "registrations"
  | "tickets"
  | "quotes";

interface DbStatusState {
  checked: boolean;
  connected: boolean;
  database: "supabase" | "local";
  error?: string;
}

const REG_STATUS_LABELS: Record<
  RegistrationStatus,
  { label: string; badgeClass: string }
> = {
  pre_registered: {
    label: "Paso 1: Pre-inscrito",
    badgeClass:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
  },
  payment_submitted: {
    label: "Paso 2: Comprobante enviado",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
  },
  approved: {
    label: "4. Inscrito oficial ✓",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
  },
  rejected: {
    label: "Rechazado",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200",
  },
};

const QUOTE_STATUS_LABELS: Record<QuoteRequest["status"], string> = {
  new: "Nueva",
  contacted: "Contactada",
  archived: "Archivada",
};

const TICKET_STATUS_LABELS: Record<SupportTicket["status"], string> = {
  open: "Abierto",
  resolved: "Resuelto",
};

const PORTFOLIO_IMAGE_PRESETS = [
  { label: "Estudio 3D", url: "/images/hero-3d-studio.jpg" },
  { label: "BraveNest Wolf", url: "/images/portfolio-bravenest-wolf.jpg" },
  { label: "Arquitectura UX/UI", url: "/images/portfolio-ux-ui.jpg" },
  { label: "Camiseta Navy", url: "/images/nexus/jersey-navy-clean.jpg" },
  { label: "Monograma N-O", url: "/images/logo-nesdry-no.jpg" },
];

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
  initialChampionVotes,
  initialHost = "",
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
  initialChampionVotes: Record<string, number>;
  initialHost?: string;
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const isOwner = adminSession.role === "owner";
  const siteLinks = getSiteLinks(initialHost);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [dbStatus, setDbStatus] = useState<DbStatusState>({
    checked: false,
    connected: true,
    database: "local",
  });

  // Colecciones principales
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
  const [players, setPlayers] = useState<PlayerRosterItem[]>(initialPlayers);
  const [championVotes, setChampionVotes] =
    useState<Record<string, number>>(initialChampionVotes);

  // Limpieza masiva de datos de prueba
  const [purgeTargets, setPurgeTargets] = useState<PurgeTarget[]>([]);

  // Estados Torneos & Inscripciones
  const [editingTournamentId, setEditingTournamentId] = useState<string | null>(
    null
  );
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
  const [tNotify, setTNotify] = useState(false);

  const [regSearch, setRegSearch] = useState("");
  const [regFilterTournament, setRegFilterTournament] = useState("all");
  const [regFilterStatus, setRegFilterStatus] = useState<string>("all");
  const [showManualReg, setShowManualReg] = useState(false);
  const [mTournamentId, setMTournamentId] = useState(
    initialTournaments[0]?.id ?? ""
  );
  const [mTeamName, setMTeamName] = useState("");
  const [mRiotId, setMRiotId] = useState("");
  const [mDiscord, setMDiscord] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPayment, setMPayment] = useState<PaymentMethod>("chile_transfer");
  const [mStatus, setMStatus] = useState<RegistrationStatus>("approved");
  const [busyRegId, setBusyRegId] = useState<string | null>(null);

  // Estados Comunidad (Publicaciones & Sorteos)
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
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
  const [postNotify, setPostNotify] = useState(false);
  const [postContent, setPostContent] = useState("");

  const [editingGiveawayId, setEditingGiveawayId] = useState<string | null>(
    null
  );
  const [gTitle, setGTitle] = useState("");
  const [gPrize, setGPrize] = useState("");
  const [gEndsAt, setGEndsAt] = useState("");
  const [gReq, setGReq] = useState("");
  const [gDesc, setGDesc] = useState("");
  const [gNotify, setGNotify] = useState(false);
  const [busyGiveawayId, setBusyGiveawayId] = useState<string | null>(null);

  // Estados Jugadores
  const [playerQuery, setPlayerQuery] = useState("");
  const [playerFilter, setPlayerFilter] = useState<"all" | "with_riot">("all");
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [epName, setEpName] = useState("");
  const [epRiot, setEpRiot] = useState("");
  const [epDiscord, setEpDiscord] = useState("");

  // Estados Clips & Video MP4
  const [editingHighlightId, setEditingHighlightId] = useState<string | null>(
    null
  );
  const [cTitle, setCTitle] = useState("");
  const [cHandle, setCHandle] = useState("@vipersnxs");
  const [cUrl, setCUrl] = useState("");
  const [cLabel, setCLabel] = useState("Jugada de la Comunidad");

  const [vTitle, setVTitle] = useState("");
  const [vFile, setVFile] = useState<File | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Estados Portafolio (solo Nesdry)
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(
    null
  );
  const [portfolioFilter, setPortfolioFilter] = useState<string>("all");
  const [pCat, setPCat] = useState<PortfolioCategory>("Programas & Sistemas");
  const [pTitle, setPTitle] = useState("");
  const [pSub, setPSub] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pTags, setPTags] = useState("");
  const [pRepo, setPRepo] = useState("");
  const [pDemo, setPDemo] = useState("");
  const [pImage, setPImage] = useState("/images/hero-3d-studio.jpg");

  // Estados Bandeja (Cotizaciones & Tickets)
  const [quoteFilter, setQuoteFilter] = useState<string>("all");
  const [quoteSearch, setQuoteSearch] = useState("");
  const [ticketFilterStatus, setTicketFilterStatus] = useState<string>("all");
  const [ticketFilterOrigin, setTicketFilterOrigin] = useState<string>("all");

  // Estados Sobre mí (solo Nesdry)
  const [editingCvId, setEditingCvId] = useState<string | null>(null);
  const [cvFilter, setCvFilter] = useState<string>("all");
  const [cvCategory, setCvCategory] = useState<CvCategory>("experience");
  const [cvTitle, setCvTitle] = useState("");
  const [cvOrg, setCvOrg] = useState("");
  const [cvPeriod, setCvPeriod] = useState("");
  const [cvDesc, setCvDesc] = useState("");
  const [cvTags, setCvTags] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/keepalive", { cache: "no-store" })
      .then((res) => res.json().catch(() => null))
      .then((data) => {
        if (!active || !data) return;
        setDbStatus({
          checked: true,
          connected: Boolean(data.connected ?? data.ok),
          database: data.database === "supabase" ? "supabase" : "local",
          error: data.error,
        });
      })
      .catch(() => {
        if (active) {
          setDbStatus({
            checked: true,
            connected: false,
            database: "local",
            error: "No se pudo consultar el estado de la base de datos.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function flash(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), msg.startsWith("⚠️") ? 7500 : 5000);
  }

  async function flashError(res: Response, fallback: string) {
    let message = fallback;
    try {
      const data = await res.json();
      if (data?.error) message = String(data.error);
    } catch {
      message = `${fallback} (error del servidor ${res.status}). Revisa el estado de Supabase arriba.`;
    }
    flash(`⚠️ ${message}`);
  }

  async function handleRefresh() {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => {
      setRefreshing(false);
      flash("Datos sincronizados.");
    }, 500);
  }

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  // ---------------- TORNEOS & INSCRIPCIONES ----------------
  function resetTournamentForm() {
    setEditingTournamentId(null);
    setTTitle("");
    setTMode("1v1");
    setTFormatBadge("BO3 · Hard Fearless");
    setTDate("");
    setTSlots(16);
    setTClp(3000);
    setTUsd(4);
    setTPrize("");
    setTRules("");
    setTChallonge("");
  }

  function startEditTournament(t: Tournament) {
    setEditingTournamentId(t.id);
    setTTitle(t.title);
    setTMode(t.mode);
    setTFormatBadge(t.format_badge);
    setTDate(t.event_date);
    setTSlots(t.max_slots);
    setTClp(t.fee_clp);
    setTUsd(t.fee_usd);
    setTPrize(t.prize_pool);
    setTRules(t.rules);
    setTChallonge(t.challonge_url || "");
  }

  function duplicateTournament(t: Tournament) {
    setEditingTournamentId(null);
    setTTitle(`${t.title} (Nueva Edición)`);
    setTMode(t.mode);
    setTFormatBadge(t.format_badge);
    setTDate(t.event_date);
    setTSlots(t.max_slots);
    setTClp(t.fee_clp);
    setTUsd(t.fee_usd);
    setTPrize(t.prize_pool);
    setTRules(t.rules);
    setTChallonge("");
    flash("Plantilla cargada en el formulario. Ajusta la fecha y publica.");
  }

  async function handleSaveTournament(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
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
    };

    if (editingTournamentId) {
      const res = await fetch("/api/tournaments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingTournamentId, ...payload }),
      });
      if (res.ok) {
        const data = await res.json();
        setTournaments((prev) =>
          prev.map((t) =>
            t.id === editingTournamentId ? { ...t, ...data.tournament } : t
          )
        );
        resetTournamentForm();
        flash("Torneo actualizado.");
      } else {
        await flashError(res, "No se pudo actualizar el torneo");
      }
      return;
    }

    const res = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        status: "open",
        notify_players: tNotify,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTournaments((prev) => [data.tournament, ...prev]);
      if (!mTournamentId && data.tournament?.id) {
        setMTournamentId(data.tournament.id);
      }
      const b = data.email_broadcast;
      setTNotify(false);
      resetTournamentForm();
      if (b?.warning) {
        flash(`⚠️ Torneo publicado. ${b.warning}`);
      } else if (b && b.total === 0) {
        flash("Torneo publicado (aún no hay jugadores registrados para correo).");
      } else if (b && b.sent > 0) {
        flash(`Torneo publicado · Correo enviado a ${b.sent} jugador(es).`);
      } else {
        flash("Torneo creado y publicado.");
      }
    } else {
      await flashError(res, "No se pudo crear el torneo");
    }
  }

  async function handleDeleteTournament(id: string) {
    const res = await fetch(`/api/tournaments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTournaments((prev) => prev.filter((t) => t.id !== id));
      setRegistrations((prev) => prev.filter((r) => r.tournament_id !== id));
      if (editingTournamentId === id) resetTournamentForm();
      flash("Torneo eliminado.");
    } else {
      await flashError(res, "No se pudo eliminar el torneo");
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
    } else {
      await flashError(res, "No se pudo cambiar el estado del torneo");
    }
  }

  async function handleCreateManualReg(e: React.FormEvent) {
    e.preventDefault();
    const targetTourneyId = mTournamentId || tournaments[0]?.id;
    if (!targetTourneyId) {
      flash("⚠️ Crea primero un torneo para inscribir jugadores.");
      return;
    }
    const res = await fetch("/api/tournaments/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        manual: true,
        tournament_id: targetTourneyId,
        team_name: mTeamName || mRiotId,
        captain_email: mEmail,
        captain_phone: mPhone,
        captain_discord: mDiscord,
        payment_method: mPayment,
        status: mStatus,
        players: [{ riot_id: mRiotId, role: "Capitán" }],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const tourney = tournaments.find((t) => t.id === targetTourneyId);
      setRegistrations((prev) => [
        { ...data.registration, tournament_title: tourney?.title ?? "Torneo" },
        ...prev,
      ]);
      setMTeamName("");
      setMRiotId("");
      setMDiscord("");
      setMPhone("");
      setMEmail("");
      setShowManualReg(false);
      flash("Participante agregado manualmente.");
    } else {
      await flashError(res, "No se pudo inscribir al participante");
    }
  }

  async function handleAuthorizePayment(id: string) {
    setBusyRegId(id);
    try {
      const res = await fetch("/api/tournaments/register", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "authorize_payment" }),
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations((prev) =>
          prev.map((r) => (r.id === id ? { ...r, ...data.registration } : r))
        );
        if (data.email_sent) {
          flash("Pago autorizado · Datos de transferencia enviados por correo.");
        } else {
          flash(
            `⚠️ Pago autorizado, pero no se envió el correo: ${data.email_error || "revisa Resend en Vercel"}`
          );
        }
      } else {
        await flashError(res, "No se pudo autorizar el pago");
      }
    } finally {
      setBusyRegId(null);
    }
  }

  async function handleRegStatus(id: string, status: RegistrationStatus) {
    setBusyRegId(id);
    try {
      const res = await fetch("/api/tournaments/register", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, ...(data.registration ?? {}), status } : r
          )
        );
        if (status === "approved") {
          if (data.email_sent) {
            flash(
              "¡Inscripción confirmada! Correo oficial enviado al jugador."
            );
          } else {
            flash(
              `⚠️ Cupo aprobado, pero no se envió el correo: ${data.email_error || "revisa Resend en Vercel"}`
            );
          }
        } else if (status === "rejected") {
          flash("Inscripción rechazada.");
        } else {
          flash("Estado actualizado.");
        }
      } else {
        await flashError(res, "No se pudo actualizar la inscripción");
      }
    } finally {
      setBusyRegId(null);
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
    } else {
      await flashError(res, "No se pudo eliminar la inscripción");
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
        return `• [${r.tournament_title || "Torneo"}] ${r.team_name} | Discord: ${r.captain_discord}${r.captain_phone ? ` | Tel: ${r.captain_phone}` : ""} | ${playersText}`;
      })
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      flash(`Lista Check-in copiada (${approved.length} aprobados).`);
    } catch {
      flash("No se pudo acceder al portapapeles.");
    }
  }

  // ---------------- COMUNIDAD: PUBLICACIONES & SORTEOS ----------------
  function resetPostForm() {
    setEditingPostId(null);
    setPostTitle("");
    setPostContent("");
    setPostPinned(false);
  }

  function startEditPost(p: CommunityPost) {
    setEditingPostId(p.id);
    setPostTitle(p.title);
    setPostCategory(p.category);
    setPostAuthor(p.author);
    setPostPinned(p.pinned);
    setPostContent(p.content);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    if (editingPostId) {
      const res = await fetch("/api/community/posts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPostId,
          title: postTitle,
          category: postCategory,
          author: postAuthor,
          pinned: postPinned,
          content: postContent,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) => (p.id === editingPostId ? data.post : p))
        );
        resetPostForm();
        flash("Publicación actualizada.");
      } else {
        await flashError(res, "No se pudo actualizar la publicación");
      }
      return;
    }

    const res = await fetch("/api/community/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: postTitle,
        category: postCategory,
        author: postAuthor,
        pinned: postPinned,
        content: postContent,
        notify_players: postNotify,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => [data.post, ...prev]);
      const b = data.email_broadcast;
      setPostNotify(false);
      resetPostForm();
      if (b?.warning) {
        flash(`⚠️ Aviso publicado. ${b.warning}`);
      } else if (b && b.total === 0) {
        flash("Aviso publicado (aún no hay jugadores registrados para correo).");
      } else if (b && b.sent > 0) {
        flash(`Aviso publicado · Correo enviado a ${b.sent} jugador(es).`);
      } else {
        flash("Publicación enviada al portal de jugadores.");
      }
    } else {
      await flashError(res, "No se pudo publicar");
    }
  }

  async function handleTogglePinPost(post: CommunityPost) {
    const res = await fetch("/api/community/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, pinned: !post.pinned }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === post.id ? data.post : p)));
      flash(data.post.pinned ? "Aviso fijado arriba." : "Aviso desfijado.");
    } else {
      await flashError(res, "No se pudo actualizar el pin");
    }
  }

  async function handleDeletePost(id: string) {
    const res = await fetch(
      `/api/community/posts?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      if (editingPostId === id) resetPostForm();
      flash("Publicación eliminada.");
    } else {
      await flashError(res, "No se pudo eliminar la publicación");
    }
  }

  function resetGiveawayForm() {
    setEditingGiveawayId(null);
    setGTitle("");
    setGPrize("");
    setGEndsAt("");
    setGReq("");
    setGDesc("");
  }

  function startEditGiveaway(g: CommunityGiveaway) {
    setEditingGiveawayId(g.id);
    setGTitle(g.title);
    setGPrize(g.prize);
    setGEndsAt(g.ends_at);
    setGReq(g.requirements || "");
    setGDesc(g.description);
  }

  async function handleSaveGiveaway(e: React.FormEvent) {
    e.preventDefault();
    if (editingGiveawayId) {
      const res = await fetch("/api/community/giveaways", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit",
          id: editingGiveawayId,
          title: gTitle,
          prize: gPrize,
          ends_at: gEndsAt,
          requirements: gReq,
          description: gDesc,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setGiveaways((prev) =>
          prev.map((g) => (g.id === editingGiveawayId ? data.giveaway : g))
        );
        resetGiveawayForm();
        flash("Sorteo actualizado.");
      } else {
        await flashError(res, "No se pudo editar el sorteo");
      }
      return;
    }

    const res = await fetch("/api/community/giveaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: gTitle,
        prize: gPrize,
        ends_at: gEndsAt,
        requirements: gReq,
        description: gDesc,
        notify_players: gNotify,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGiveaways((prev) => [data.giveaway, ...prev]);
      const b = data.email_broadcast;
      setGNotify(false);
      resetGiveawayForm();
      if (b?.warning) {
        flash(`⚠️ Sorteo publicado. ${b.warning}`);
      } else if (b && b.total === 0) {
        flash("Sorteo publicado (aún no hay jugadores registrados para correo).");
      } else if (b && b.sent > 0) {
        flash(`Sorteo publicado · Correo enviado a ${b.sent} jugador(es).`);
      } else {
        flash("Sorteo publicado para la comunidad.");
      }
    } else {
      await flashError(res, "No se pudo publicar el sorteo");
    }
  }

  async function handleDrawGiveaway(id: string) {
    setBusyGiveawayId(id);
    try {
      const res = await fetch("/api/community/giveaways", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "draw", id }),
      });
      if (!res.ok) {
        await flashError(res, "No se pudo sortear");
        return;
      }
      const data = await res.json();
      if (data.giveaway) {
        setGiveaways((prev) =>
          prev.map((g) => (g.id === id ? data.giveaway : g))
        );
        flash(`¡Ganador elegido: ${data.winner?.user_name || ""}!`);
      }
    } finally {
      setBusyGiveawayId(null);
    }
  }

  async function handleToggleGiveawayStatus(
    id: string,
    nextStatus: "open" | "closed"
  ) {
    setBusyGiveawayId(id);
    try {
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
        flash(nextStatus === "closed" ? "Sorteo cerrado." : "Sorteo reabierto.");
      } else {
        await flashError(res, "No se pudo cambiar el estado del sorteo");
      }
    } finally {
      setBusyGiveawayId(null);
    }
  }

  async function handleClearGiveawayWinner(id: string) {
    setBusyGiveawayId(id);
    try {
      const res = await fetch("/api/community/giveaways", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_winner", id, reopen: true }),
      });
      if (res.ok) {
        const data = await res.json();
        setGiveaways((prev) =>
          prev.map((g) => (g.id === id ? data.giveaway : g))
        );
        flash("Ganador limpiado y sorteo reabierto.");
      } else {
        await flashError(res, "No se pudo reiniciar el ganador");
      }
    } finally {
      setBusyGiveawayId(null);
    }
  }

  async function handleRemoveGiveawayEntry(giveawayId: string, userId: string) {
    setBusyGiveawayId(giveawayId);
    try {
      const res = await fetch("/api/community/giveaways", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove_entry",
          id: giveawayId,
          entry_user_id: userId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setGiveaways((prev) =>
          prev.map((g) => (g.id === giveawayId ? data.giveaway : g))
        );
        flash("Participante quitado del sorteo.");
      } else {
        await flashError(res, "No se pudo quitar al participante");
      }
    } finally {
      setBusyGiveawayId(null);
    }
  }

  async function handleDeleteGiveaway(id: string) {
    const res = await fetch(
      `/api/community/giveaways?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setGiveaways((prev) => prev.filter((g) => g.id !== id));
      if (editingGiveawayId === id) resetGiveawayForm();
      flash("Sorteo eliminado.");
    } else {
      await flashError(res, "No se pudo eliminar el sorteo");
    }
  }

  // ---------------- JUGADORES & VOTOS CAMPEONES ----------------
  async function handleSavePlayerEdit(id: string) {
    const res = await fetch("/api/admin/players", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        name: epName,
        riot_id: epRiot,
        discord: epDiscord,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setPlayers((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...data.player } : p))
      );
      setEditingPlayerId(null);
      flash("Perfil del jugador actualizado.");
    } else {
      await flashError(res, "No se pudo actualizar el jugador");
    }
  }

  async function handleDeletePlayer(id: string) {
    const res = await fetch(
      `/api/admin/players?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      if (editingPlayerId === id) setEditingPlayerId(null);
      flash("Cuenta de jugador eliminada.");
    } else {
      await flashError(res, "No se pudo eliminar la cuenta");
    }
  }

  async function handleResetChampionVotes() {
    const res = await fetch("/api/champions", { method: "DELETE" });
    if (res.ok) {
      setChampionVotes({});
      flash("Votos de campeones reiniciados a 0.");
    } else {
      await flashError(res, "No se pudieron reiniciar los votos");
    }
  }

  function handleExportPlayersCsv() {
    const rows = [
      ["Nombre", "Riot ID", "Discord", "Main", ...(isOwner ? ["Correo"] : []), "Registro"],
      ...players.map((p) => [
        p.name,
        p.riot_id || "",
        p.discord || "",
        p.favorite_champion || "",
        ...(isOwner ? [p.email || ""] : []),
        p.created_at,
      ]),
    ];
    const csv = rows
      .map((cols) =>
        cols.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `jugadores-nexus-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    flash("CSV de jugadores descargado.");
  }

  // ---------------- CLIPS TIKTOK & VIDEOS MP4 ----------------
  function resetHighlightForm() {
    setEditingHighlightId(null);
    setCTitle("");
    setCHandle("@vipersnxs");
    setCUrl("");
    setCLabel("Jugada de la Comunidad");
  }

  function startEditHighlight(h: TikTokHighlight) {
    setEditingHighlightId(h.id);
    setCTitle(h.title);
    setCHandle(h.player_handle);
    setCUrl(h.tiktok_url);
    setCLabel(h.tournament_label || "");
  }

  async function handleSaveHighlight(e: React.FormEvent) {
    e.preventDefault();
    if (editingHighlightId) {
      const res = await fetch("/api/highlights", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingHighlightId,
          title: cTitle,
          player_handle: cHandle,
          tiktok_url: cUrl,
          tournament_label: cLabel,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setHighlights((prev) =>
          prev.map((h) => (h.id === editingHighlightId ? data.highlight : h))
        );
        resetHighlightForm();
        flash("Clip actualizado.");
      } else {
        await flashError(res, "No se pudo actualizar el clip");
      }
      return;
    }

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
      resetHighlightForm();
      flash("Clip de TikTok agregado.");
    } else {
      await flashError(res, "No se pudo agregar el clip");
    }
  }

  async function handleDeleteHighlight(id: string) {
    const res = await fetch(`/api/highlights?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      if (editingHighlightId === id) resetHighlightForm();
      flash("Clip eliminado.");
    } else {
      await flashError(res, "No se pudo eliminar el clip");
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
        flash(`⚠️ ${data.error || "Error subiendo video."}`);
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
    } else {
      await flashError(res, "No se pudo eliminar el video");
    }
  }

  // ---------------- PORTAFOLIO (SOLO NESDRY) ----------------
  function resetPortfolioForm() {
    setEditingPortfolioId(null);
    setPCat("Programas & Sistemas");
    setPTitle("");
    setPSub("");
    setPDesc("");
    setPTags("");
    setPRepo("");
    setPDemo("");
    setPImage("/images/hero-3d-studio.jpg");
  }

  function startEditPortfolio(item: PortfolioProject) {
    setEditingPortfolioId(item.id);
    setPCat(item.category);
    setPTitle(item.title);
    setPSub(item.subtitle);
    setPDesc(item.description);
    setPTags(item.tags.join(", "));
    setPRepo(item.repo_url || "");
    setPDemo(item.demo_url || "");
    setPImage(item.image || "/images/hero-3d-studio.jpg");
  }

  async function handlePortfolioImageFile(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 960);
      setPImage(dataUrl);
      flash("Imagen cargada y optimizada para el Portafolio.");
    } catch (err) {
      flash(
        `⚠️ ${err instanceof Error ? err.message : "No se pudo cargar la imagen."}`
      );
    }
  }

  async function handleSavePortfolio(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      category: pCat,
      title: pTitle,
      subtitle: pSub,
      description: pDesc,
      tags: pTags,
      repo_url: pRepo,
      demo_url: pDemo,
      image: pImage || "/images/hero-3d-studio.jpg",
    };

    if (editingPortfolioId) {
      const res = await fetch("/api/portfolio", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingPortfolioId, ...payload }),
      });
      if (res.ok) {
        const data = await res.json();
        setPortfolioItems((prev) =>
          prev.map((p) => (p.id === editingPortfolioId ? data.item : p))
        );
        resetPortfolioForm();
        flash("Proyecto actualizado en el Portafolio.");
      } else {
        await flashError(res, "No se pudo actualizar el proyecto");
      }
      return;
    }

    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setPortfolioItems((prev) => [data.item, ...prev]);
      resetPortfolioForm();
      flash("Programa / proyecto agregado al Portafolio.");
    } else {
      await flashError(res, "No se pudo publicar el proyecto");
    }
  }

  async function handleDeletePortfolio(id: string) {
    const res = await fetch(`/api/portfolio?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPortfolioItems((prev) => prev.filter((p) => p.id !== id));
      if (editingPortfolioId === id) resetPortfolioForm();
      flash("Proyecto eliminado del Portafolio.");
    } else {
      await flashError(res, "No se pudo eliminar el proyecto");
    }
  }

  // ---------------- SOBRE MÍ (SOLO NESDRY) ----------------
  function resetCvForm() {
    setEditingCvId(null);
    setCvCategory("experience");
    setCvTitle("");
    setCvOrg("");
    setCvPeriod("");
    setCvDesc("");
    setCvTags("");
  }

  function startEditCv(item: CvItem) {
    setEditingCvId(item.id);
    setCvCategory(item.category);
    setCvTitle(item.title);
    setCvOrg(item.organization);
    setCvPeriod(item.period);
    setCvDesc(item.description);
    setCvTags(item.tags.join(", "));
  }

  async function handleSaveCvItem(e: React.FormEvent) {
    e.preventDefault();
    if (editingCvId) {
      const res = await fetch("/api/cv", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCvId,
          category: cvCategory,
          title: cvTitle,
          organization: cvOrg,
          period: cvPeriod,
          description: cvDesc,
          tags: cvTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCvItems((prev) =>
          prev.map((c) => (c.id === editingCvId ? data.item : c))
        );
        resetCvForm();
        flash("Bloque de Sobre mí actualizado.");
      } else {
        await flashError(res, "No se pudo actualizar el bloque");
      }
      return;
    }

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
      resetCvForm();
      flash("Ítem agregado a Sobre mí.");
    } else {
      await flashError(res, "No se pudo agregar el ítem");
    }
  }

  async function handleMoveCvItem(index: number, direction: -1 | 1) {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= cvItems.length) return;
    const current = cvItems[index];
    const target = cvItems[swapIdx];

    const [resA, resB] = await Promise.all([
      fetch("/api/cv", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, sort_order: swapIdx + 1 }),
      }),
      fetch("/api/cv", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, sort_order: index + 1 }),
      }),
    ]);

    if (resA.ok && resB.ok) {
      const next = [...cvItems];
      next[index] = { ...target, sort_order: index + 1 };
      next[swapIdx] = { ...current, sort_order: swapIdx + 1 };
      setCvItems(next);
      flash("Orden actualizado.");
    } else {
      flash("⚠️ No se pudo reordenar.");
    }
  }

  async function handleDeleteCvItem(id: string) {
    const res = await fetch(`/api/cv?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCvItems((prev) => prev.filter((c) => c.id !== id));
      if (editingCvId === id) resetCvForm();
      flash("Ítem eliminado de Sobre mí.");
    } else {
      await flashError(res, "No se pudo eliminar el ítem");
    }
  }

  // ---------------- BANDEJA: COTIZACIONES & TICKETS ----------------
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
      flash("Estado de cotización actualizado.");
    } else {
      await flashError(res, "No se pudo actualizar la cotización");
    }
  }

  async function handleDeleteQuote(id: string) {
    const res = await fetch(`/api/quotes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      flash("Cotización eliminada.");
    } else {
      await flashError(res, "No se pudo eliminar la cotización");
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
      flash("Estado del ticket actualizado.");
    } else {
      await flashError(res, "No se pudo actualizar el ticket");
    }
  }

  async function handleDeleteTicket(id: string) {
    const res = await fetch(`/api/tickets?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      flash("Ticket eliminado.");
    } else {
      await flashError(res, "No se pudo eliminar el ticket");
    }
  }

  function handleExportAccountingCsv() {
    if (!isOwner) return;
    const rows: string[][] = [
      [
        "Tipo",
        "Nombre / Equipo",
        "Correo / Contacto",
        "Servicio / Torneo",
        "Monto / Rango",
        "Estado",
        "Fecha",
      ],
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
        `${r.captain_email} / ${r.captain_discord}${r.captain_phone ? ` / ${r.captain_phone}` : ""}`,
        r.tournament_title || r.tournament_id,
        r.payment_method === "chile_transfer"
          ? "Transferencia CLP"
          : "AstroPay USD",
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

  // ---------------- CONFIGURACIÓN & LIMPIEZA ----------------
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
    } else {
      await flashError(res, "No se pudo guardar la configuración");
    }
  }

  async function handlePurgeSelected() {
    if (purgeTargets.length === 0) {
      flash("⚠️ Marca al menos una casilla para limpiar.");
      return;
    }
    const res = await fetch("/api/admin/purge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targets: purgeTargets }),
    });
    if (res.ok) {
      if (purgeTargets.includes("giveaways")) setGiveaways([]);
      if (purgeTargets.includes("posts")) setPosts([]);
      if (purgeTargets.includes("highlights")) setHighlights([]);
      if (purgeTargets.includes("champion_votes")) setChampionVotes({});
      if (purgeTargets.includes("registrations")) setRegistrations([]);
      if (purgeTargets.includes("tickets")) setTickets([]);
      if (purgeTargets.includes("quotes")) setQuotes([]);
      setPurgeTargets([]);
      flash("Limpieza completada correctamente.");
    } else {
      await flashError(res, "No se pudo ejecutar la limpieza");
    }
  }

  // ---------------- ESTILOS Y FILTROS ----------------
  const cardClass = isOwner
    ? "rounded-3xl border border-[#43389C]/18 bg-white/95 p-5 shadow-sm backdrop-blur-md dark:border-indigo-500/25 dark:bg-[#110F24]/95 dark:text-[#EEF0FF]"
    : "rounded-3xl border border-emerald-500/25 bg-white/94 p-5 text-slate-900 shadow-lg backdrop-blur-md dark:bg-[#0D131D]/94 dark:text-slate-100";
  const inputClass = isOwner
    ? "w-full rounded-xl border border-[#43389C]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#43389C] dark:border-white/15 dark:bg-[#0A0918] dark:text-white"
    : "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-[#070B10] dark:text-white";
  const primaryBtnClass = isOwner
    ? "bg-[#43389C] text-white hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
    : "bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400";

  const openTournamentsCount = tournaments.filter(
    (t) => t.status === "open"
  ).length;
  const approvedRegsCount = registrations.filter(
    (r) => r.status === "approved"
  ).length;
  const pendingRegsCount = registrations.filter(
    (r) => r.status === "pre_registered" || r.status === "payment_submitted"
  ).length;
  const openTicketsCount = tickets.filter((t) => t.status === "open").length;
  const newQuotesCount = quotes.filter((q) => q.status === "new").length;

  const filteredRegistrations = registrations.filter((r) => {
    if (
      regFilterTournament !== "all" &&
      r.tournament_id !== regFilterTournament
    ) {
      return false;
    }
    if (regFilterStatus === "awaiting_auth") {
      if (!(r.status === "pre_registered" && !r.payment_authorized)) {
        return false;
      }
    } else if (regFilterStatus === "payment_authorized") {
      if (!(r.status === "pre_registered" && r.payment_authorized)) {
        return false;
      }
    } else if (regFilterStatus !== "all" && r.status !== regFilterStatus) {
      return false;
    }
    const q = regSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.team_name.toLowerCase().includes(q) ||
      r.captain_discord.toLowerCase().includes(q) ||
      r.captain_email.toLowerCase().includes(q) ||
      (r.captain_phone || "").toLowerCase().includes(q) ||
      r.players.some((p) => p.riot_id.toLowerCase().includes(q))
    );
  });

  const filteredPlayers = players.filter((p) => {
    if (playerFilter === "with_riot" && !p.riot_id) return false;
    const q = playerQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.riot_id.toLowerCase().includes(q) ||
      p.discord.toLowerCase().includes(q) ||
      (p.email ?? "").toLowerCase().includes(q)
    );
  });

  const sortedVotes = Object.entries(championVotes).sort(
    ([, a], [, b]) => b - a
  );

  const filteredPortfolio =
    portfolioFilter === "all"
      ? portfolioItems
      : portfolioItems.filter((i) => i.category === portfolioFilter);

  const filteredQuotes = quotes.filter((q) => {
    if (quoteFilter !== "all" && q.status !== quoteFilter) return false;
    const term = quoteSearch.trim().toLowerCase();
    if (!term) return true;
    return (
      q.client_name.toLowerCase().includes(term) ||
      q.client_email.toLowerCase().includes(term) ||
      q.service.toLowerCase().includes(term)
    );
  });

  const filteredTickets = tickets.filter((t) => {
    if (ticketFilterStatus !== "all" && t.status !== ticketFilterStatus)
      return false;
    if (ticketFilterOrigin !== "all" && t.origin !== ticketFilterOrigin)
      return false;
    return true;
  });

  const filteredCv =
    cvFilter === "all"
      ? cvItems
      : cvItems.filter((c) => c.category === cvFilter);

  const navGroups: Array<{
    group: string;
    items: Array<{
      id: AdminTab;
      label: string;
      badge?: number | string;
      icon: React.ReactNode;
    }>;
  }> = [
    {
      group: "Consola",
      items: [
        {
          id: "overview",
          label: "Resumen & Limpieza",
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
      ],
    },
    {
      group: "Wild Rift · Nexus Vipers",
      items: [
        {
          id: "tournaments",
          label: "Torneos & Validación",
          badge: tournaments.length,
          icon: <Trophy className="h-4 w-4" />,
        },
        {
          id: "community",
          label: "Sorteos & Avisos",
          badge: `${giveaways.length}/${posts.length}`,
          icon: <Gift className="h-4 w-4" />,
        },
        {
          id: "players",
          label: "Jugadores & Votos",
          badge: players.length,
          icon: <Users className="h-4 w-4" />,
        },
        {
          id: "highlights",
          label: "Clips & Fondo MP4",
          badge: highlights.length,
          icon: <Film className="h-4 w-4" />,
        },
      ],
    },
    ...(isOwner
      ? [
          {
            group: "Estudio Creativo · Nesdry",
            items: [
              {
                id: "portfolio" as AdminTab,
                label: "Portafolio & Programas",
                badge: portfolioItems.length,
                icon: <FolderKanban className="h-4 w-4" />,
              },
              {
                id: "cv" as AdminTab,
                label: "Sobre mí",
                badge: cvItems.length,
                icon: <Briefcase className="h-4 w-4" />,
              },
            ],
          },
        ]
      : []),
    {
      group: "Bandeja & Ajustes",
      items: [
        {
          id: "inbox",
          label: isOwner ? "Cotizaciones & Tickets" : "Soporte & Sponsors",
          badge: isOwner ? newQuotesCount + openTicketsCount : openTicketsCount,
          icon: <Inbox className="h-4 w-4" />,
        },
        {
          id: "settings",
          label: isOwner ? "Pagos, Coaching & Staff" : "Redes & Staff",
          icon: <Settings className="h-4 w-4" />,
        },
      ],
    },
  ];

  const purgeOptions: Array<{
    id: PurgeTarget;
    label: string;
    count: number;
  }> = [
    { id: "giveaways", label: "Sorteos", count: giveaways.length },
    { id: "posts", label: "Publicaciones", count: posts.length },
    { id: "highlights", label: "Clips TikTok", count: highlights.length },
    {
      id: "champion_votes",
      label: "Votos de campeones",
      count: sortedVotes.length,
    },
    ...(isOwner
      ? [
          {
            id: "registrations" as PurgeTarget,
            label: "Inscripciones",
            count: registrations.length,
          },
          { id: "tickets" as PurgeTarget, label: "Tickets", count: tickets.length },
          {
            id: "quotes" as PurgeTarget,
            label: "Cotizaciones",
            count: quotes.length,
          },
        ]
      : []),
  ];

  return (
    <div
      className={`${
        isOwner ? "paper-grain" : "nexus-esports-bg"
      } relative min-h-screen overflow-x-hidden`}
    >
      <AnimatedBackdrop variant={isOwner ? "editorial" : "wild-rift"} />

      {/* Toast flotante visible para éxito o error */}
      {statusMsg && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded-2xl px-4 py-2.5 text-sm font-bold shadow-2xl ${
            statusMsg.startsWith("⚠️")
              ? "bg-red-600 text-white"
              : "bg-emerald-600 text-white"
          }`}
        >
          {statusMsg}
        </div>
      )}

      {/* Barra Superior Privada del Backoffice */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          isOwner
            ? "border-[#43389C]/15 bg-[#FAF8F3]/92 text-[#141224] dark:border-indigo-500/25 dark:bg-[#080716]/92 dark:text-white"
            : "border-emerald-500/20 bg-white/92 text-slate-900 dark:bg-[#070B10]/92 dark:text-slate-100"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Abrir menú del panel"
              className="rounded-xl border border-black/10 p-2 lg:hidden dark:border-white/15"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${
                  isOwner ? "bg-[#43389C] dark:bg-indigo-500" : "bg-emerald-600"
                }`}
              >
                {isOwner ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Swords className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">
                  {isOwner
                    ? "Backoffice · Nesdry Osorio"
                    : `Staff Wild Rift · ${adminSession.staffName}`}
                </p>
                <div className="flex items-center gap-2 text-[11px] opacity-75">
                  <span className="inline-flex items-center gap-1">
                    <Database className="h-3 w-3" />
                    {!dbStatus.checked
                      ? "Verificando BD..."
                      : dbStatus.connected && dbStatus.database === "supabase"
                        ? "🟢 Supabase conectado"
                        : dbStatus.database === "local" && dbStatus.connected
                          ? "🟡 Base local (dev)"
                          : "🔴 Sin conexión Supabase"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <a
                href={siteLinks.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
              >
                Ver Estudio
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <a
              href={siteLinks.wildRiftUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/35 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
            >
              Ver Wild Rift
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
              title="Actualizar datos desde la base"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden md:inline">Actualizar</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Cambiar modo claro u oscuro"
              className="rounded-full border border-black/15 p-1.5 hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={handleExportAccountingCsv}
                className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-3.5 w-3.5" />
                CSV Contable
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-500/20 dark:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Alerta crítica si en producción falta Supabase */}
      {dbStatus.checked && !dbStatus.connected && (
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          <div className="flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-600/95 p-4 text-xs text-white shadow-lg">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-extrabold">
                La base de datos Supabase no está conectada — los cambios (crear,
                editar o borrar) no podrán guardarse en la nube.
              </p>
              <p className="mt-1 opacity-90">
                {dbStatus.error ||
                  "Verifica en Vercel → Settings → Environment Variables que existan NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (clave secreta service_role) y luego haz Redeploy."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cuerpo principal: Sidebar + Área de trabajo */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        {/* Sidebar navegación */}
        <aside
          className={`${
            mobileNavOpen ? "block" : "hidden"
          } w-full shrink-0 lg:block lg:w-64`}
        >
          <div className={`sticky top-20 space-y-5 ${cardClass}`}>
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <p className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider opacity-55">
                  {group.group}
                </p>
                {group.items.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                        active
                          ? primaryBtnClass
                          : "hover:bg-black/5 dark:hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            active
                              ? "bg-white/25 text-current"
                              : "bg-black/5 dark:bg-white/10"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Contenido del módulo activo */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* ---------------- TAB 0: RESUMEN & LIMPIEZA ---------------- */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setTab("tournaments")}
                  className={`text-left transition hover:-translate-y-0.5 ${cardClass}`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                    Torneos & Cupos
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {openTournamentsCount}
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    {pendingRegsCount} por validar · {approvedRegsCount} aprobados
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("community")}
                  className={`text-left transition hover:-translate-y-0.5 ${cardClass}`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                    Sorteos & Avisos
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {giveaways.length}
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    {posts.length} publicaciones en /cuenta
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("players")}
                  className={`text-left transition hover:-translate-y-0.5 ${cardClass}`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                    Jugadores & Votos
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-cyan-600 dark:text-cyan-400">
                    {players.length}
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    {sortedVotes.length} campeones con votos
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("inbox")}
                  className={`text-left transition hover:-translate-y-0.5 ${cardClass}`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-65">
                    {isOwner ? "Cotizaciones & Tickets" : "Soporte Gamer"}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-amber-500">
                    {isOwner ? newQuotesCount + openTicketsCount : openTicketsCount}
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    {isOwner
                      ? `${quotes.length} cotizaciones · ${tickets.length} tickets`
                      : `${tickets.length} tickets en total`}
                  </p>
                </button>
              </div>

              {/* Acciones Rápidas */}
              <div className={cardClass}>
                <h2 className="text-base font-bold">Acciones Rápidas</h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      resetTournamentForm();
                      setTab("tournaments");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${primaryBtnClass}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Nuevo Torneo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetGiveawayForm();
                      setTab("community");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    Nuevo Sorteo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetPostForm();
                      setTab("community");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
                  >
                    <Megaphone className="h-3.5 w-3.5" />
                    Nueva Publicación
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        resetPortfolioForm();
                        setTab("portfolio");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#43389C]/30 px-4 py-2 text-xs font-bold hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:hover:bg-white/10"
                    >
                      <FolderKanban className="h-3.5 w-3.5" />
                      Subir Proyecto
                    </button>
                  )}
                </div>
              </div>

              {/* Limpieza de datos de prueba */}
              <div className={`space-y-3 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">
                      Limpieza Rápida de Datos de Prueba
                    </h2>
                    <p className="text-xs opacity-75">
                      Marca los módulos que quieras dejar en cero (útil si
                      cargaste datos iniciales de prueba) y confirma en 2 clics.
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
                  {purgeOptions.map((opt) => {
                    const checked = purgeTargets.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3 text-xs font-semibold transition ${
                          checked
                            ? "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300"
                            : "border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setPurgeTargets((prev) =>
                                e.target.checked
                                  ? [...prev, opt.id]
                                  : prev.filter((x) => x !== opt.id)
                              );
                            }}
                          />
                          {opt.label}
                        </span>
                        <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-bold dark:bg-white/10">
                          {opt.count}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <ConfirmDeleteButton
                    label={`Vaciar seleccionados (${purgeTargets.length})`}
                    confirmText="¿Vaciar todo lo marcado?"
                    confirmLabel="Sí, limpiar"
                    onConfirm={handlePurgeSelected}
                  />
                  {purgeTargets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setPurgeTargets([])}
                      className="text-xs font-semibold opacity-70 hover:opacity-100"
                    >
                      Desmarcar todo
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 1: TORNEOS & VALIDACIÓN ---------------- */}
          {tab === "tournaments" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveTournament}
                className={`space-y-3 lg:col-span-5 ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    {editingTournamentId
                      ? "Editar torneo"
                      : "Crear nuevo torneo"}
                  </h2>
                  {editingTournamentId && (
                    <button
                      type="button"
                      onClick={resetTournamentForm}
                      className="text-xs font-bold text-red-500 hover:underline"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold opacity-75">
                    Nombre del torneo
                  </label>
                  <input
                    required
                    value={tTitle}
                    onChange={(e) => setTTitle(e.target.value)}
                    placeholder="Ej. Copa Nexus Vipers #1 · 1v1 Mid"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold opacity-75">
                      Modalidad
                    </label>
                    <select
                      value={tMode}
                      onChange={(e) => setTMode(e.target.value as TournamentMode)}
                      className={inputClass}
                    >
                      {(["1v1", "2v2", "3v3", "4v4", "5v5"] as const).map(
                        (m) => (
                          <option key={m} value={m}>
                            Modo {m}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold opacity-75">
                      Formato
                    </label>
                    <input
                      required
                      value={tFormatBadge}
                      onChange={(e) => setTFormatBadge(e.target.value)}
                      placeholder="Ej. BO3 · Hard Fearless"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold opacity-75">
                    Fecha y hora (Chile)
                  </label>
                  <input
                    required
                    value={tDate}
                    onChange={(e) => setTDate(e.target.value)}
                    placeholder="Ej. Sábado 27 Dic · 20:00 hrs"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold opacity-75">
                      Cupos máx.
                    </label>
                    <input
                      type="number"
                      min={2}
                      value={tSlots}
                      onChange={(e) => setTSlots(Number(e.target.value))}
                      placeholder="16"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold opacity-75">
                      Valor CLP (0=gratis)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={tClp}
                      onChange={(e) => setTClp(Number(e.target.value))}
                      placeholder="3000"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold opacity-75">
                      Valor USD (0=gratis)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={tUsd}
                      onChange={(e) => setTUsd(Number(e.target.value))}
                      placeholder="4"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold opacity-75">
                    Premio
                  </label>
                  <input
                    required
                    value={tPrize}
                    onChange={(e) => setTPrize(e.target.value)}
                    placeholder="Ej. 70% del pozo + Aspecto Épico"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold opacity-75">
                    Llaves Challonge (opcional)
                  </label>
                  <input
                    value={tChallonge}
                    onChange={(e) => setTChallonge(e.target.value)}
                    placeholder="https://challonge.com/es/..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold opacity-75">
                    Reglas (jugabilidad + conducta)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={tRules}
                    onChange={(e) => setTRules(e.target.value)}
                    placeholder="Ej. 1v1 en Mid: primera sangre, 100 súbditos o primera torre. Check-in 15 min antes en Discord. Cero toxicidad."
                    className={inputClass}
                  />
                </div>
                {!editingTournamentId && (
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    <input
                      type="checkbox"
                      checked={tNotify}
                      onChange={(e) => setTNotify(e.target.checked)}
                    />
                    Avisar por correo a los jugadores registrados ({players.length})
                  </label>
                )}
                <button
                  type="submit"
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                >
                  {editingTournamentId ? (
                    <>
                      <Check className="h-4 w-4" />
                      Guardar cambios
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Publicar torneo
                    </>
                  )}
                </button>
              </form>

              <div className="space-y-6 lg:col-span-7">
                <div className={cardClass}>
                  <h2 className="text-lg font-bold">
                    Torneos publicados ({tournaments.length})
                  </h2>
                  {tournaments.length === 0 ? (
                    <p className="mt-3 text-xs opacity-65">
                      No hay torneos activos. Crea uno desde el formulario.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {tournaments.map((t) => (
                        <div
                          key={t.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/10 bg-black/[0.02] p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          <div>
                            <span className="mr-2 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
                              {t.mode}
                            </span>
                            <strong>{t.title}</strong>
                            <p className="mt-0.5 text-xs opacity-70">
                              {t.format_badge} · {t.event_date} · $
                              {t.fee_clp.toLocaleString("es-CL")} CLP / $
                              {t.fee_usd} USD
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditTournament(t)}
                              className="inline-flex items-center gap-1 rounded-lg border border-black/15 px-2 py-1 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                            >
                              <Pencil className="h-3 w-3" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateTournament(t)}
                              className="inline-flex items-center gap-1 rounded-lg border border-black/15 px-2 py-1 text-xs font-semibold hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                              title="Duplicar como plantilla"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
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
                            <ConfirmDeleteButton
                              compact
                              label="Eliminar torneo"
                              onConfirm={() => handleDeleteTournament(t.id)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inscripciones & Doble Validación */}
                <div className={`space-y-4 ${cardClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">
                      Inscripciones ({filteredRegistrations.length}/
                      {registrations.length})
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setShowManualReg((s) => !s)}
                        className="inline-flex items-center gap-1 rounded-full border border-indigo-400/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        + Inscribir manual
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyApprovedCheckin}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copiar Check-in
                      </button>
                    </div>
                  </div>

                  {showManualReg && (
                    <form
                      onSubmit={handleCreateManualReg}
                      className="space-y-2.5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 text-xs"
                    >
                      <p className="font-bold">
                        Agregar equipo/jugador manual (invitado o cupo ganador)
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <select
                          required
                          value={mTournamentId || tournaments[0]?.id || ""}
                          onChange={(e) => setMTournamentId(e.target.value)}
                          className={inputClass}
                        >
                          {tournaments.length === 0 ? (
                            <option value="">Sin torneos creados</option>
                          ) : (
                            tournaments.map((t) => (
                              <option key={t.id} value={t.id}>
                                [{t.mode}] {t.title}
                              </option>
                            ))
                          )}
                        </select>
                        <input
                          required
                          value={mRiotId}
                          onChange={(e) => setMRiotId(e.target.value)}
                          placeholder="Riot ID Capitán (Ej. Viper#LAS)"
                          className={inputClass}
                        />
                        <input
                          value={mTeamName}
                          onChange={(e) => setMTeamName(e.target.value)}
                          placeholder="Nombre Equipo (opcional)"
                          className={inputClass}
                        />
                        <input
                          value={mDiscord}
                          onChange={(e) => setMDiscord(e.target.value)}
                          placeholder="Discord (ej. @usuario)"
                          className={inputClass}
                        />
                        <input
                          type="tel"
                          value={mPhone}
                          onChange={(e) => setMPhone(e.target.value)}
                          placeholder="Teléfono / WhatsApp (opcional)"
                          className={inputClass}
                        />
                        <input
                          type="email"
                          value={mEmail}
                          onChange={(e) => setMEmail(e.target.value)}
                          placeholder="Correo (opcional)"
                          className={inputClass}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={mPayment}
                            onChange={(e) =>
                              setMPayment(e.target.value as PaymentMethod)
                            }
                            className={inputClass}
                          >
                            <option value="chile_transfer">Chile CLP</option>
                            <option value="astropay">AstroPay USD</option>
                          </select>
                          <select
                            value={mStatus}
                            onChange={(e) =>
                              setMStatus(e.target.value as RegistrationStatus)
                            }
                            className={inputClass}
                          >
                            <option value="approved">Aprobado</option>
                            <option value="pre_registered">Pre-inscrito</option>
                          </select>
                        </div>
                      </div>
                      <button
                        type="submit"
                        className={`rounded-full px-4 py-1.5 font-bold ${primaryBtnClass}`}
                      >
                        Guardar inscripción
                      </button>
                    </form>
                  )}

                  {/* Filtros de inscripciones */}
                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 opacity-55" />
                      <input
                        value={regSearch}
                        onChange={(e) => setRegSearch(e.target.value)}
                        placeholder="Buscar equipo, Riot ID, teléfono..."
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                    <select
                      value={regFilterTournament}
                      onChange={(e) => setRegFilterTournament(e.target.value)}
                      className={inputClass}
                    >
                      <option value="all">Todos los torneos</option>
                      {tournaments.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={regFilterStatus}
                      onChange={(e) => setRegFilterStatus(e.target.value)}
                      className={inputClass}
                    >
                      <option value="all">Todos los estados</option>
                      <option value="awaiting_auth">
                        1. Pre-inscrito (Sin autorizar pago)
                      </option>
                      <option value="payment_authorized">
                        2. Pago autorizado (Esperando transferencia)
                      </option>
                      <option value="payment_submitted">
                        3. Comprobante enviado (Por chequear)
                      </option>
                      <option value="approved">4. Inscrito oficial</option>
                      <option value="rejected">Rechazado</option>
                    </select>
                  </div>

                  {filteredRegistrations.length === 0 ? (
                    <p className="text-xs opacity-65">
                      No hay inscripciones que coincidan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredRegistrations.map((r) => {
                        const isWaitingAuth =
                          r.status === "pre_registered" && !r.payment_authorized;
                        const isAuthPendingProof =
                          r.status === "pre_registered" &&
                          Boolean(r.payment_authorized);
                        const st = isWaitingAuth
                          ? {
                              label: "1. Pre-inscrito (Sin autorizar pago)",
                              badgeClass:
                                "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
                            }
                          : isAuthPendingProof
                            ? {
                                label: "2. Pago autorizado (Esperando transferencia)",
                                badgeClass:
                                  "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200",
                              }
                            : r.status === "payment_submitted"
                              ? {
                                  label: "3. Comprobante enviado (Chequear pago)",
                                  badgeClass:
                                    "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
                                }
                              : REG_STATUS_LABELS[r.status] ??
                                REG_STATUS_LABELS.pre_registered;

                        const phoneDigits = (r.captain_phone || "").replace(
                          /\D/g,
                          ""
                        );
                        const publicPaymentUrl = siteLinks.isExternalCrossSite
                          ? `${siteLinks.wildRiftUrl}/pago/${r.payment_token}`
                          : typeof window !== "undefined"
                            ? `${window.location.origin}/wild-rift/pago/${r.payment_token}`
                            : `/wild-rift/pago/${r.payment_token}`;
                        const isBusy = busyRegId === r.id;

                        return (
                          <div
                            key={r.id}
                            className="space-y-2 rounded-2xl border border-black/10 bg-black/[0.02] p-4 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <strong className="text-sm">
                                  {r.team_name}
                                </strong>{" "}
                                <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                                  ({r.tournament_title})
                                </span>
                                <p className="opacity-75 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                  <span>{r.captain_email}</span>
                                  <span>· Discord: {r.captain_discord}</span>
                                  {r.captain_phone && (
                                    <span className="inline-flex items-center gap-1">
                                      · Tel: <strong>{r.captain_phone}</strong>
                                      {phoneDigits.length >= 7 && (
                                        <a
                                          href={`https://wa.me/${phoneDigits}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                                        >
                                          <MessageCircle className="h-2.5 w-2.5" />
                                          WhatsApp ↗
                                        </a>
                                      )}
                                    </span>
                                  )}
                                  <span>
                                    ·{" "}
                                    {r.payment_method === "chile_transfer"
                                      ? "Chile CLP"
                                      : "AstroPay USD"}
                                  </span>
                                  {r.favorite_champion && (
                                    <span>· Main: {r.favorite_champion}</span>
                                  )}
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
                              <div className="flex flex-wrap items-center gap-3">
                                {r.proof_url ? (
                                  <a
                                    href={r.proof_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 font-bold text-amber-700 underline hover:bg-amber-500/25 dark:text-amber-300"
                                  >
                                    Ver comprobante
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                ) : r.payment_authorized ? (
                                  <>
                                    <a
                                      href={publicPaymentUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-semibold text-indigo-500 underline dark:text-indigo-300"
                                    >
                                      Enlace de pago privado
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await navigator.clipboard.writeText(
                                          publicPaymentUrl
                                        );
                                        flash(
                                          "Enlace privado de pago copiado."
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 font-semibold opacity-70 hover:opacity-100"
                                    >
                                      <Copy className="h-3 w-3" />
                                      Copiar enlace
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-[11px] italic opacity-65">
                                    Datos de pago bloqueados hasta autorizar.
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {isWaitingAuth && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleAuthorizePayment(r.id)}
                                    className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 font-bold text-white hover:bg-indigo-500 disabled:opacity-60"
                                  >
                                    <Send className="h-3 w-3" />
                                    {isBusy
                                      ? "Enviando..."
                                      : "Autorizar y enviar datos de pago"}
                                  </button>
                                )}
                                {isAuthPendingProof && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleAuthorizePayment(r.id)}
                                    className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-bold text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300 disabled:opacity-60"
                                  >
                                    <Mail className="h-3 w-3" />
                                    {isBusy
                                      ? "Enviando..."
                                      : "Reenviar datos de pago"}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleRegStatus(r.id, "approved")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
                                >
                                  <Check className="h-3 w-3" />
                                  {r.status === "payment_submitted"
                                    ? "Confirmar inscripción"
                                    : "Aprobar"}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleRegStatus(r.id, "rejected")
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 font-bold text-white hover:bg-red-500 disabled:opacity-60"
                                >
                                  <X className="h-3 w-3" />
                                  Rechazar
                                </button>
                                <ConfirmDeleteButton
                                  label="Borrar"
                                  onConfirm={() =>
                                    handleDeleteRegistration(r.id)
                                  }
                                />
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

          {/* ---------------- TAB 2: SORTEOS, RULETA & PUBLICACIONES ---------------- */}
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

              {/* Sorteos CRUD */}
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveGiveaway}
                  className={`space-y-3 lg:col-span-5 ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Gift className="h-5 w-5 text-emerald-500" />
                      <h2 className="text-lg font-bold">
                        {editingGiveawayId ? "Editar Sorteo" : "Crear Sorteo"}
                      </h2>
                    </div>
                    {editingGiveawayId && (
                      <button
                        type="button"
                        onClick={resetGiveawayForm}
                        className="text-xs font-bold text-red-500 hover:underline"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                  <input
                    required
                    value={gTitle}
                    onChange={(e) => setGTitle(e.target.value)}
                    placeholder="Nombre del sorteo"
                    className={inputClass}
                  />
                  <input
                    required
                    value={gPrize}
                    onChange={(e) => setGPrize(e.target.value)}
                    placeholder="Premio (ej. Aspecto Wild Rift / Cupo)"
                    className={inputClass}
                  />
                  <input
                    value={gEndsAt}
                    onChange={(e) => setGEndsAt(e.target.value)}
                    placeholder="Fecha de cierre (ej. Domingo 22:00 hrs)"
                    className={inputClass}
                  />
                  <input
                    value={gReq}
                    onChange={(e) => setGReq(e.target.value)}
                    placeholder="Requisitos (ej. Tener Riot ID en /cuenta)"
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
                  {!editingGiveawayId && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      <input
                        type="checkbox"
                        checked={gNotify}
                        onChange={(e) => setGNotify(e.target.checked)}
                      />
                      Avisar por correo a los jugadores registrados ({players.length})
                    </label>
                  )}
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    {editingGiveawayId ? (
                      <>
                        <Check className="h-4 w-4" />
                        Guardar cambios del sorteo
                      </>
                    ) : (
                      <>
                        <Gift className="h-4 w-4" />
                        Lanzar Sorteo
                      </>
                    )}
                  </button>
                </form>

                <div className={`space-y-3 lg:col-span-7 ${cardClass}`}>
                  <h2 className="text-lg font-bold">
                    Sorteos de la Comunidad ({giveaways.length})
                  </h2>
                  {giveaways.length === 0 ? (
                    <p className="text-xs opacity-65">
                      No hay sorteos creados todavía. Puedes lanzar uno desde el
                      formulario.
                    </p>
                  ) : (
                    giveaways.map((g) => {
                      const isBusy = busyGiveawayId === g.id;
                      return (
                        <div
                          key={g.id}
                          className="space-y-2.5 rounded-2xl border border-black/10 bg-black/[0.02] p-4 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                                  g.status === "open"
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
                                    : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                                }`}
                              >
                                {g.status === "open" ? "Abierto" : "Cerrado"}
                              </span>
                              <h3 className="mt-1.5 text-sm font-bold">
                                {g.title}
                              </h3>
                              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                                Premio: {g.prize} · Cierre: {g.ends_at}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDrawGiveaway(g.id)}
                                className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500 disabled:opacity-60"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                Sortear Ganador
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleGiveawayStatus(
                                    g.id,
                                    g.status === "open" ? "closed" : "open"
                                  )
                                }
                                className="rounded-full border border-black/20 px-3 py-1.5 font-semibold hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
                              >
                                {isBusy
                                  ? "..."
                                  : g.status === "open"
                                    ? "Cerrar"
                                    : "Reabrir"}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditGiveaway(g)}
                                className="inline-flex items-center gap-1 rounded-full border border-black/20 px-2.5 py-1.5 font-semibold hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                              >
                                <Pencil className="h-3 w-3" />
                                Editar
                              </button>
                              <ConfirmDeleteButton
                                compact
                                label="Eliminar sorteo"
                                onConfirm={() => handleDeleteGiveaway(g.id)}
                              />
                            </div>
                          </div>

                          {g.winner && (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5 font-bold text-emerald-800 dark:text-emerald-300">
                              <span>
                                Ganador elegido: {g.winner.user_name} (
                                {g.winner.riot_id}
                                {g.winner.discord
                                  ? ` · ${g.winner.discord}`
                                  : ""}
                                )
                              </span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleClearGiveawayWinner(g.id)}
                                className="rounded-full border border-emerald-600/40 px-2.5 py-0.5 text-[11px] hover:bg-emerald-500/20"
                              >
                                Quitar ganador y reabrir
                              </button>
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
                                    className="inline-flex items-center gap-1 rounded-full border border-black/15 bg-white px-2.5 py-0.5 text-[11px] dark:border-white/15 dark:bg-[#110F24]"
                                  >
                                    <span>
                                      {entry.user_name} ({entry.riot_id})
                                    </span>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleRemoveGiveawayEntry(
                                          g.id,
                                          entry.user_id
                                        )
                                      }
                                      title="Quitar participante"
                                      className="rounded-full p-0.5 text-red-500 hover:bg-red-500/15"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Publicaciones CRUD */}
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleSavePost}
                  className={`space-y-3 lg:col-span-5 ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="h-5 w-5 text-indigo-500" />
                      <h2 className="text-lg font-bold">
                        {editingPostId
                          ? "Editar Publicación"
                          : "Nueva Publicación"}
                      </h2>
                    </div>
                    {editingPostId && (
                      <button
                        type="button"
                        onClick={resetPostForm}
                        className="text-xs font-bold text-red-500 hover:underline"
                      >
                        Cancelar
                      </button>
                    )}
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
                  {!editingPostId && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      <input
                        type="checkbox"
                        checked={postNotify}
                        onChange={(e) => setPostNotify(e.target.checked)}
                      />
                      Avisar por correo a los jugadores registrados ({players.length})
                    </label>
                  )}
                  <button
                    type="submit"
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                  >
                    {editingPostId ? (
                      <>
                        <Check className="h-4 w-4" />
                        Guardar cambios
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Publicar aviso
                      </>
                    )}
                  </button>
                </form>

                <div className={`space-y-3 lg:col-span-7 ${cardClass}`}>
                  <h2 className="text-lg font-bold">
                    Publicaciones Activas ({posts.length})
                  </h2>
                  {posts.length === 0 ? (
                    <p className="text-xs opacity-65">
                      No hay publicaciones activas. Crea un aviso para tus
                      jugadores.
                    </p>
                  ) : (
                    posts.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-black/10 bg-black/[0.02] p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 font-bold uppercase text-indigo-700 dark:text-indigo-300">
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
                          <p className="mt-0.5 opacity-80">{p.content}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePinPost(p)}
                            title={p.pinned ? "Desfijar" : "Fijar arriba"}
                            className={`rounded-lg p-1.5 transition ${
                              p.pinned
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                                : "opacity-60 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                            }`}
                          >
                            <Pin className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditPost(p)}
                            title="Editar publicación"
                            className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <ConfirmDeleteButton
                            compact
                            label="Eliminar publicación"
                            onConfirm={() => handleDeletePost(p.id)}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 3: JUGADORES & VOTOS CAMPEONES ---------------- */}
          {tab === "players" && (
            <div className="space-y-6">
              <div className={`space-y-4 ${cardClass}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="inline-flex items-center gap-2 text-lg font-bold">
                      <Users className="h-5 w-5 text-emerald-500" />
                      Roster de Jugadores ({filteredPlayers.length}/
                      {players.length})
                    </h2>
                    <p className="text-xs opacity-70">
                      {isOwner
                        ? "Edita Riot ID/Discord o elimina cuentas de jugadores."
                        : "Edita Riot ID o Discord de jugadores (correos protegidos)."}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportPlayersCsv}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      CSV Jugadores
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 opacity-55" />
                    <input
                      value={playerQuery}
                      onChange={(e) => setPlayerQuery(e.target.value)}
                      placeholder="Buscar Nick, Riot ID o Discord..."
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                  <select
                    value={playerFilter}
                    onChange={(e) =>
                      setPlayerFilter(e.target.value as "all" | "with_riot")
                    }
                    className={`${inputClass} sm:w-48`}
                  >
                    <option value="all">Todos los registros</option>
                    <option value="with_riot">Con Riot ID vinculado</option>
                  </select>
                </div>

                {filteredPlayers.length === 0 ? (
                  <p className="text-xs opacity-65">
                    No hay jugadores registrados que coincidan.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {filteredPlayers.map((p) => {
                      const editing = editingPlayerId === p.id;
                      return (
                        <div
                          key={p.id}
                          className="space-y-2 rounded-2xl border border-emerald-500/20 bg-black/[0.02] p-4 text-xs dark:bg-white/[0.03]"
                        >
                          {editing ? (
                            <div className="space-y-2">
                              <input
                                value={epName}
                                onChange={(e) => setEpName(e.target.value)}
                                placeholder="Nombre / Nick"
                                className={inputClass}
                              />
                              <input
                                value={epRiot}
                                onChange={(e) => setEpRiot(e.target.value)}
                                placeholder="Riot ID (Ej. Nick#LAS)"
                                className={inputClass}
                              />
                              <input
                                value={epDiscord}
                                onChange={(e) => setEpDiscord(e.target.value)}
                                placeholder="Discord"
                                className={inputClass}
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSavePlayerEdit(p.id)}
                                  className="rounded-full bg-emerald-600 px-3 py-1 font-bold text-white"
                                >
                                  Guardar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPlayerId(null)}
                                  className="rounded-full border border-black/15 px-3 py-1 font-semibold dark:border-white/20"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-bold">{p.name}</p>
                                  <p className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                    Riot ID: {p.riot_id || "Sin vincular"}
                                  </p>
                                  <p className="opacity-75">
                                    Discord: {p.discord || "Sin indicar"}
                                  </p>
                                  {p.favorite_champion && (
                                    <p className="opacity-75">
                                      Main: {p.favorite_champion}
                                    </p>
                                  )}
                                  {isOwner && p.email && (
                                    <p className="mt-1 truncate opacity-65">
                                      {p.email}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingPlayerId(p.id);
                                      setEpName(p.name);
                                      setEpRiot(p.riot_id || "");
                                      setEpDiscord(p.discord || "");
                                    }}
                                    title="Editar jugador"
                                    className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  {isOwner && (
                                    <ConfirmDeleteButton
                                      compact
                                      label="Eliminar jugador"
                                      onConfirm={() => handleDeletePlayer(p.id)}
                                    />
                                  )}
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Votos de Campeones */}
              <div className={`space-y-3 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">
                      Ranking de Campeones Favoritos ({sortedVotes.length})
                    </h2>
                    <p className="text-xs opacity-70">
                      Votos reales registrados por visitantes en /wild-rift.
                    </p>
                  </div>
                  {sortedVotes.length > 0 && (
                    <ConfirmDeleteButton
                      label="Reiniciar votos a 0"
                      confirmText="¿Borrar todos los votos?"
                      confirmLabel="Sí, reiniciar"
                      onConfirm={handleResetChampionVotes}
                    />
                  )}
                </div>
                {sortedVotes.length === 0 ? (
                  <p className="text-xs opacity-65">
                    Aún no hay votos de campeones registrados.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {sortedVotes.map(([champ, count]) => (
                      <span
                        key={champ}
                        className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-200"
                      >
                        {champ}: {count}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB 4: CLIPS TIKTOK & VIDEOS MP4 ---------------- */}
          {tab === "highlights" && (
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <form
                  onSubmit={handleSaveHighlight}
                  className={`space-y-3 ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">
                      {editingHighlightId
                        ? "Editar Jugada de la Comunidad"
                        : "Agregar Jugada de la Comunidad (TikTok)"}
                    </h2>
                    {editingHighlightId && (
                      <button
                        type="button"
                        onClick={resetHighlightForm}
                        className="text-xs font-bold text-red-500 hover:underline"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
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
                    className={`w-full rounded-full py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                  >
                    {editingHighlightId ? "Guardar cambios" : "Publicar jugada"}
                  </button>
                </form>

                <div className={`space-y-2.5 ${cardClass}`}>
                  <h2 className="text-lg font-bold">
                    Clips publicados ({highlights.length})
                  </h2>
                  {highlights.length === 0 ? (
                    <p className="text-xs opacity-65">
                      Sin clips agregados aún.
                    </p>
                  ) : (
                    highlights.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-black/10 bg-black/[0.02] p-3 text-sm dark:border-white/10 dark:bg-white/[0.03]"
                      >
                        <div className="min-w-0 flex-1">
                          <strong className="block truncate">{h.title}</strong>
                          <p className="text-xs opacity-65">
                            {h.player_handle} · {h.tournament_label}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <a
                            href={h.tiktok_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                            title="Abrir en TikTok"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => startEditHighlight(h)}
                            className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                            title="Editar clip"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <ConfirmDeleteButton
                            compact
                            label="Eliminar clip"
                            onConfirm={() => handleDeleteHighlight(h.id)}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <form
                  onSubmit={handleUploadBackgroundVideo}
                  className={`space-y-3 ${cardClass}`}
                >
                  <div className="flex items-center gap-2">
                    <Film className="h-5 w-5 text-indigo-500" />
                    <h2 className="text-lg font-bold">
                      Videos MP4 de Fondo en Wild Rift
                    </h2>
                  </div>
                  <p className="text-xs opacity-75">
                    Sube tus jugadas descargadas en MP4/WebM (máx. 25 MB) para
                    reproducirlas de fondo en <code>/wild-rift</code>.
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
                    {uploadingVideo
                      ? "Subiendo video..."
                      : "Subir video de fondo"}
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
                        className="space-y-2 rounded-2xl border border-black/10 bg-black/[0.02] p-3 text-sm dark:border-white/10 dark:bg-white/[0.03]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="truncate">{v.title}</strong>
                          <ConfirmDeleteButton
                            compact
                            label="Eliminar video"
                            onConfirm={() => handleDeleteBackgroundVideo(v.id)}
                          />
                        </div>
                        <video
                          src={v.video_url}
                          controls
                          muted
                          playsInline
                          className="h-32 w-full rounded-xl bg-black object-cover"
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 5: PORTAFOLIO (SOLO NESDRY) ---------------- */}
          {isOwner && tab === "portfolio" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSavePortfolio}
                className={`space-y-3 lg:col-span-5 ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    {editingPortfolioId
                      ? "Editar Proyecto"
                      : "Subir Programa o Proyecto"}
                  </h2>
                  {editingPortfolioId && (
                    <button
                      type="button"
                      onClick={resetPortfolioForm}
                      className="text-xs font-bold text-red-500 hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
                <select
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value as PortfolioCategory)}
                  className={inputClass}
                >
                  <option value="Programas & Sistemas">
                    Programas & Sistemas
                  </option>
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

                {/* Selector de Portada */}
                <div className="space-y-2 rounded-2xl border border-black/10 p-3 text-xs dark:border-white/10">
                  <p className="font-bold">Portada del proyecto</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTFOLIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setPImage(preset.url)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          pImage === preset.url
                            ? "bg-[#43389C] text-white dark:bg-indigo-500"
                            : "bg-black/5 hover:bg-black/10 dark:bg-white/10"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#43389C]/30 px-3 py-1 font-bold text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:text-indigo-300 dark:hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Subir imagen desde tu PC
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePortfolioImageFile}
                      className="hidden"
                    />
                  </label>
                  <input
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    placeholder="O pega una URL de imagen"
                    className={inputClass}
                  />
                  {pImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pImage}
                      alt="Vista previa portada"
                      className="h-28 w-full rounded-xl object-cover"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className={`w-full rounded-full py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                >
                  {editingPortfolioId
                    ? "Guardar cambios"
                    : "Publicar en Portafolio"}
                </button>
              </form>

              <div className={`space-y-3 lg:col-span-7 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    Proyectos ({filteredPortfolio.length}/{portfolioItems.length})
                  </h2>
                  <select
                    value={portfolioFilter}
                    onChange={(e) => setPortfolioFilter(e.target.value)}
                    className={`${inputClass} w-auto`}
                  >
                    <option value="all">Todas las categorías</option>
                    <option value="Programas & Sistemas">
                      Programas & Sistemas
                    </option>
                    <option value="UX/UI & Canva">UX/UI & Canva</option>
                    <option value="Branding & IA">Branding & IA</option>
                  </select>
                </div>

                {filteredPortfolio.length === 0 ? (
                  <p className="text-xs opacity-65">
                    No hay proyectos en esta categoría.
                  </p>
                ) : (
                  filteredPortfolio.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-black/10 bg-black/[0.02] p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 font-bold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
                          {item.category}
                        </span>
                        <p className="mt-1 text-sm font-bold">{item.title}</p>
                        <p className="opacity-70">{item.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditPortfolio(item)}
                          className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                          title="Editar proyecto"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <ConfirmDeleteButton
                          compact
                          label="Eliminar proyecto"
                          onConfirm={() => handleDeletePortfolio(item.id)}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB 6: COTIZACIONES & TICKETS ---------------- */}
          {tab === "inbox" && (
            <div className={`grid gap-6 ${isOwner ? "lg:grid-cols-2" : ""}`}>
              {isOwner && (
                <div className={`space-y-3 ${cardClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">
                      Cotizaciones ({filteredQuotes.length}/{quotes.length})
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
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      placeholder="Buscar cliente o servicio..."
                      className={inputClass}
                    />
                    <select
                      value={quoteFilter}
                      onChange={(e) => setQuoteFilter(e.target.value)}
                      className={inputClass}
                    >
                      <option value="all">Todas</option>
                      <option value="new">Nuevas</option>
                      <option value="contacted">Contactadas</option>
                      <option value="archived">Archivadas</option>
                    </select>
                  </div>
                  {filteredQuotes.length === 0 ? (
                    <p className="text-xs opacity-60">
                      Sin cotizaciones que coincidan.
                    </p>
                  ) : (
                    filteredQuotes.map((q) => (
                      <div
                        key={q.id}
                        className="space-y-1.5 rounded-2xl border border-black/10 bg-black/[0.02] p-4 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                      >
                        <div className="flex justify-between gap-2 font-bold">
                          <span>
                            {q.client_name} · {q.service}
                          </span>
                          <span className="text-indigo-600 dark:text-indigo-300">
                            {q.estimated_range}
                          </span>
                        </div>
                        <p className="opacity-75">
                          {q.client_email} · {q.scope} · {q.urgency}
                        </p>
                        <p className="opacity-90">{q.details}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                          <div className="flex flex-wrap gap-1.5">
                            {(["new", "contacted", "archived"] as const).map(
                              (st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => updateQuote(q.id, st)}
                                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                                    q.status === st
                                      ? primaryBtnClass
                                      : "border border-black/15 bg-white dark:border-white/20 dark:bg-transparent"
                                  }`}
                                >
                                  {QUOTE_STATUS_LABELS[st]}
                                </button>
                              )
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`mailto:${q.client_email}?subject=${encodeURIComponent(`Cotización ${q.service} · Nesdry Osorio`)}`}
                              className="inline-flex items-center gap-1 rounded-full border border-indigo-400/40 px-2.5 py-0.5 font-bold text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-300"
                            >
                              <Mail className="h-3 w-3" />
                              Responder
                            </a>
                            <ConfirmDeleteButton
                              compact
                              label="Eliminar cotización"
                              onConfirm={() => handleDeleteQuote(q.id)}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              <div className={`space-y-3 ${cardClass}`}>
                <h2 className="text-lg font-bold">
                  {isOwner
                    ? `Tickets de Soporte & Sponsors (${filteredTickets.length}/${tickets.length})`
                    : `Soporte Gamer & Sponsors (${filteredTickets.length}/${tickets.length})`}
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={ticketFilterStatus}
                    onChange={(e) => setTicketFilterStatus(e.target.value)}
                    className={inputClass}
                  >
                    <option value="all">Todos los estados</option>
                    <option value="open">Abiertos</option>
                    <option value="resolved">Resueltos</option>
                  </select>
                  <select
                    value={ticketFilterOrigin}
                    onChange={(e) => setTicketFilterOrigin(e.target.value)}
                    className={inputClass}
                  >
                    <option value="all">Todos los orígenes</option>
                    <option value="wild-rift">Wild Rift</option>
                    <option value="sponsor">Sponsor</option>
                    {isOwner && <option value="servicios">Servicios</option>}
                    {isOwner && <option value="general">General</option>}
                  </select>
                </div>
                {filteredTickets.length === 0 ? (
                  <p className="text-xs opacity-60">
                    Sin tickets que coincidan.
                  </p>
                ) : (
                  filteredTickets.map((t) => (
                    <div
                      key={t.id}
                      className="space-y-1.5 rounded-2xl border border-black/10 bg-black/[0.02] p-4 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex justify-between gap-2 font-bold">
                        <span>
                          [{t.origin}] {t.subject}
                        </span>
                        <span
                          className={
                            t.status === "open"
                              ? "text-amber-600 dark:text-amber-300"
                              : "text-emerald-600 dark:text-emerald-300"
                          }
                        >
                          {TICKET_STATUS_LABELS[t.status]}
                        </span>
                      </div>
                      <p className="opacity-75">
                        {t.name} ({t.email})
                      </p>
                      <p className="opacity-90">{t.message}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div className="flex gap-1.5">
                          {(["open", "resolved"] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateTicket(t.id, st)}
                              className={`rounded-full px-2.5 py-0.5 font-bold ${
                                t.status === st
                                  ? "bg-emerald-600 text-white"
                                  : "border border-black/15 bg-white dark:border-white/20 dark:bg-transparent"
                              }`}
                            >
                              {TICKET_STATUS_LABELS[st]}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`mailto:${t.email}?subject=${encodeURIComponent(`Re: ${t.subject}`)}`}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-400/40 px-2.5 py-0.5 font-bold text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-300"
                          >
                            <Mail className="h-3 w-3" />
                            Responder
                          </a>
                          <ConfirmDeleteButton
                            compact
                            label="Eliminar ticket"
                            onConfirm={() => handleDeleteTicket(t.id)}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB 7: SOBRE MÍ (SOLO NESDRY) ---------------- */}
          {isOwner && tab === "cv" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveCvItem}
                className={`space-y-3 lg:col-span-5 ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    {editingCvId
                      ? "Editar bloque de Sobre mí"
                      : "Agregar bloque a Sobre mí"}
                  </h2>
                  {editingCvId && (
                    <button
                      type="button"
                      onClick={resetCvForm}
                      className="text-xs font-bold text-red-500 hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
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
                  className={`w-full rounded-full py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                >
                  {editingCvId ? "Guardar cambios" : "Agregar a Sobre mí"}
                </button>
              </form>

              <div className={`space-y-2.5 lg:col-span-7 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    Bloques en /sobre-mi ({filteredCv.length}/{cvItems.length})
                  </h2>
                  <select
                    value={cvFilter}
                    onChange={(e) => setCvFilter(e.target.value)}
                    className={`${inputClass} w-auto`}
                  >
                    <option value="all">Todas las secciones</option>
                    <option value="experience">Experiencia</option>
                    <option value="education">Formación</option>
                    <option value="project">Proyectos</option>
                    <option value="skill">Habilidades</option>
                  </select>
                </div>
                {filteredCv.map((item) => {
                  const fullIdx = cvItems.findIndex((c) => c.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-black/10 bg-black/[0.02] p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 font-bold uppercase text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
                          {item.category}
                        </span>
                        <p className="mt-1 text-sm font-bold">{item.title}</p>
                        <p className="opacity-70">
                          {item.organization} · {item.period}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {cvFilter === "all" && (
                          <>
                            <button
                              type="button"
                              disabled={fullIdx <= 0}
                              onClick={() => handleMoveCvItem(fullIdx, -1)}
                              title="Subir"
                              className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 disabled:opacity-25 dark:hover:bg-white/10"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={fullIdx >= cvItems.length - 1}
                              onClick={() => handleMoveCvItem(fullIdx, 1)}
                              title="Bajar"
                              className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 disabled:opacity-25 dark:hover:bg-white/10"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => startEditCv(item)}
                          title="Editar bloque"
                          className="rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <ConfirmDeleteButton
                          compact
                          label="Eliminar bloque"
                          onConfirm={() => handleDeleteCvItem(item.id)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------- TAB 8: CONFIGURACIÓN & PAGOS ---------------- */}
          {tab === "settings" && (
            <div className={`grid gap-6 ${isOwner ? "lg:grid-cols-12" : ""}`}>
              {isOwner && (
                <div className="space-y-6 lg:col-span-5">
                  <div className={`space-y-4 ${cardClass}`}>
                    <h2 className="text-lg font-bold">Módulo Coaching</h2>
                    <p className="text-xs leading-relaxed opacity-75">
                      Viene oculto por defecto. Cuando quieras ofrecer sesiones,
                      actívalo aquí y aparecerá automáticamente en el menú
                      público.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        handleSaveSettings(undefined, {
                          coaching_enabled: !settings.coaching_enabled,
                        })
                      }
                      className={`flex w-full items-center justify-between rounded-2xl border p-4 text-sm font-bold transition ${
                        settings.coaching_enabled
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                          : "border-black/15 bg-black/[0.02] dark:border-white/15 dark:bg-white/[0.03]"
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
                        <EyeOff className="h-5 w-5 text-indigo-500 dark:text-indigo-300" />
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
                      clips y tickets de Wild Rift. No tienen acceso a
                      cotizaciones, portafolio, Sobre mí, Coaching ni datos
                      bancarios.
                    </p>
                    <div className="space-y-1 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs">
                      <p>
                        <strong>Enlace privado de Staff:</strong>{" "}
                        <code>/admin/login</code>
                      </p>
                      <p>
                        Sus claves se configuran en Vercel → Settings →
                        Environment Variables (<code>PAOLO_ADMIN_PASSWORD</code>{" "}
                        y <code>STIWARD_ADMIN_PASSWORD</code>) y luego Redeploy.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const url = `${window.location.origin}/admin/login`;
                        await navigator.clipboard.writeText(url);
                        flash(`Enlace copiado: ${url}`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copiar enlace de acceso staff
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
                    ? "Identidad, Redes & Datos de Pago Privados"
                    : "Redes de la Comunidad & Perfiles Staff"}
                </h2>

                {isOwner && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>
                      Los datos bancarios y AstroPay nunca salen en la web
                      pública ni en el panel de Paolo/Stiward; solo se muestran
                      en el Paso 2 privado al inscrito.
                    </span>
                  </div>
                )}

                {isOwner && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold opacity-80">
                        Título del sitio
                      </label>
                      <input
                        value={settings.site_title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            site_title: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold opacity-80">
                        Correo de contacto
                      </label>
                      <input
                        value={settings.contact_email}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact_email: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold opacity-80">
                        Subtítulo / Presentación
                      </label>
                      <input
                        value={settings.tagline}
                        onChange={(e) =>
                          setSettings({ ...settings, tagline: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {isOwner && (
                    <>
                      <div>
                        <label className="text-xs font-bold opacity-80">
                          Instagram de Marca / Estudio (opcional)
                        </label>
                        <input
                          value={settings.instagram_url}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              instagram_url: e.target.value,
                            })
                          }
                          placeholder="https://www.instagram.com/tu_marca/"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold opacity-80">
                          TikTok Personal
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
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold opacity-80">
                          WhatsApp Business Estudio (enlace corto, sin número)
                        </label>
                        <input
                          value={settings.business_whatsapp_url || ""}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              business_whatsapp_url: e.target.value,
                            })
                          }
                          placeholder="https://wa.me/message/..."
                          className={inputClass}
                        />
                        <p className="mt-1 text-[11px] opacity-65">
                          Si lo dejas vacío, el botón flotante de WhatsApp del
                          estudio abrirá Soporte Directo sin exponer tu número.
                        </p>
                      </div>
                    </>
                  )}
                  <div>
                    <label className="text-xs font-bold opacity-80">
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
                    <label className="text-xs font-bold opacity-80">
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
                    <label className="text-xs font-bold opacity-80">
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

                <div
                  className={`grid gap-3 ${isOwner ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
                >
                  {isOwner && (
                    <div>
                      <label className="text-xs font-bold opacity-80">
                        Líder Fundadora
                      </label>
                      <input
                        value={settings.leader_name}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            leader_name: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-bold opacity-80">
                      Admin 1 (Paolo)
                    </label>
                    <input
                      value={settings.admin1_name}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          admin1_name: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold opacity-80">
                      Admin 2 (Stiward)
                    </label>
                    <input
                      value={settings.admin2_name}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          admin2_name: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold opacity-80">
                      Instagram de {settings.admin1_name || "Paolo"}
                    </label>
                    <input
                      value={settings.admin1_ig_url}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          admin1_ig_url: e.target.value,
                        })
                      }
                      placeholder="https://www.instagram.com/..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold opacity-80">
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
                    <label className="text-xs font-bold opacity-80">
                      Instagram de {settings.admin2_name || "Stiward"}
                    </label>
                    <input
                      value={settings.admin2_ig_url}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          admin2_ig_url: e.target.value,
                        })
                      }
                      placeholder="https://www.instagram.com/..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold opacity-80">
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
                  <label className="text-xs font-bold opacity-80">
                    Historia Familiar (The Originals)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.founders_story}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        founders_story: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                {isOwner && (
                  <>
                    <div>
                      <label className="text-xs font-bold opacity-80">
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
                        placeholder="Banco, tipo de cuenta, RUT y correo de transferencia"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold opacity-80">
                        Datos Privados AstroPay Internacional (Torneos USD)
                      </label>
                      <textarea
                        rows={2}
                        value={settings.astropay_info}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            astropay_info: e.target.value,
                          })
                        }
                        placeholder="Usuario/ID o enlace privado de AstroPay"
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className={`rounded-full px-6 py-2.5 text-sm font-semibold ${primaryBtnClass}`}
                >
                  Guardar configuración
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
