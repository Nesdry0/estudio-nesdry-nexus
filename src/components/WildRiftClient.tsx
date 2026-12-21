"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { detectSiteHost } from "@/lib/domains";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  ExternalLink,
  Flame,
  Handshake,
  Heart,
  Lock,
  MessageCircle,
  Play,
  Shield,
  ShieldCheck,
  Shirt,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { MERCH_JERSEYS } from "@/lib/default-data";
import {
  BackgroundVideo,
  PaymentMethod,
  SiteSettings,
  TikTokHighlight,
  Tournament,
  TournamentMode,
  TournamentPlayer,
  WildRiftChampion,
} from "@/lib/types";
import AnimatedBackdrop from "./AnimatedBackdrop";
import ChampionSelector from "./ChampionSelector";
import InteractiveCarousel from "./InteractiveCarousel";
import Tilt3DCard from "./Tilt3DCard";
import WildRiftCompanion from "./WildRiftCompanion";

type WildRiftSpace = "arena" | "torneos" | "clips" | "merch" | "originals";

const WR_SPACES: Array<{
  id: WildRiftSpace;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "arena", label: "Arena & Campeones", icon: <Swords className="h-4 w-4" /> },
  { id: "torneos", label: "Torneos & Reglas", icon: <Trophy className="h-4 w-4" /> },
  { id: "clips", label: "Jugadas Comunidad", icon: <Flame className="h-4 w-4" /> },
  { id: "merch", label: "Camisetas & Sponsors", icon: <Shirt className="h-4 w-4" /> },
  { id: "originals", label: "The Originals", icon: <Crown className="h-4 w-4" /> },
];

const MODE_PLAYER_COUNT: Record<TournamentMode, number> = {
  "1v1": 1,
  "2v2": 2,
  "3v3": 3,
  "4v4": 4,
  "5v5": 5,
};

const ROLES = ["Top / Barón", "Jungla", "Mid", "ADC / Dragón", "Soporte", "Flex"];

const GAMEPLAY_RULES = [
  {
    id: "fearless",
    label: "Hard Fearless Draft (BO3 / BO5)",
    summary:
      "Regla profesional de ligas mundiales: ningún campeón elegido vuelve a estar disponible durante el resto de la serie.",
    bullets: [
      "Juego 1: Draft estándar con 10 bans iniciales.",
      "Juego 2: Los 10 campeones jugados en el Game 1 quedan bloqueados para AMBOS equipos.",
      "Juego 3 (BO3): 20 campeones fuera antes de empezar los bans.",
      "Juego 5 (Final BO5): 40 campeones bloqueados por Fearless + 10 bans = 50 campeones fuera.",
    ],
  },
  {
    id: "swiss",
    label: "Formato Suizo (Swiss Stage)",
    summary:
      "Nadie queda fuera en el primer partido: cada ronda enfrenta a equipos con el mismo récord de victorias.",
    bullets: [
      "Más partidas competitivas garantizadas para todos los participantes.",
      "Clasificación justa hacia Playoffs BO3 y Gran Final BO5 Fearless.",
      "Desempates claros publicados en llaves Challonge.",
    ],
  },
  {
    id: "viper",
    label: "Viper Strike & Veneno Creciente (1v1–3v3)",
    summary:
      "Reglas ágiles creadas en Nexus Vipers para duelos intensos y series impredecibles.",
    bullets: [
      "1v1 BO3: Game 1 y 2 sin repetir campeón ganador; Game 3 Mirror Match a ciegas si empatan 1-1.",
      "2v2 / 3v3 Veneno Creciente: el equipo ganador bloquea sus campeones y hechizos clave en el siguiente mapa.",
      "Victoria 1v1: Primera Sangre, 100 súbditos o Primera Torre.",
    ],
  },
];

const CONDUCT_RULES = [
  {
    title: "Respeto & Cero Toxicidad",
    desc: "Somos una familia. Insultos en chat, burlas despectivas, acoso o discriminación significan sanción o expulsión inmediata.",
  },
  {
    title: "Juego Limpio & Anti-Smurf",
    desc: "Cada jugador compite con su Riot ID oficial registrado. Scripts, suplantación de cuentas o wintrade conllevan descalificación.",
  },
  {
    title: "Puntualidad & Check-in",
    desc: "Los capitanes y jugadores 1v1 deben reportarse en Discord 10–15 minutos antes del inicio. Máximo 1 pausa técnica de 3 min con evidencia.",
  },
  {
    title: "Acompañamiento del Staff",
    desc: "Cualquier conflicto en sala se resuelve con capturas ante Nesdry y los administradores en Discord, siempre con trato justo.",
  },
];

export default function WildRiftClient({
  settings,
  initialTournaments,
  highlights,
  backgroundVideos,
  championVotes,
}: {
  settings: SiteSettings;
  initialTournaments: Tournament[];
  highlights: TikTokHighlight[];
  backgroundVideos: BackgroundVideo[];
  championVotes: Record<string, number>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawSpace = searchParams.get("espacio");
  const activeSpace: WildRiftSpace =
    rawSpace === "torneos" ||
    rawSpace === "clips" ||
    rawSpace === "merch" ||
    rawSpace === "originals"
      ? rawSpace
      : "arena";

  function goToSpace(space: WildRiftSpace, scrollToId?: string) {
    const isSubdomain =
      typeof window !== "undefined" &&
      detectSiteHost(window.location.host).isWildRiftHost;
    const basePath = isSubdomain ? "/" : "/wild-rift";
    router.replace(`${basePath}?espacio=${space}`, { scroll: false });
    if (scrollToId) {
      setTimeout(() => {
        document.getElementById(scrollToId)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const [tournaments, setTournaments] =
    useState<Tournament[]>(initialTournaments);
  const [modeFilter, setModeFilter] = useState<string>("Todos");
  const [expandedRules, setExpandedRules] = useState<string | null>(null);
  const [activeProTab, setActiveProTab] = useState<string>("fearless");
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(
    initialTournaments[0]?.id ?? ""
  );

  // Campeón guía / favorito
  const [selectedCompanion, setSelectedCompanion] =
    useState<WildRiftChampion | null>(null);
  const [favoriteChamp, setFavoriteChamp] = useState("");
  const [champAccent, setChampAccent] = useState("#10B981");

  const selectedTournament = useMemo(
    () => tournaments.find((t) => t.id === selectedTournamentId) ?? tournaments[0],
    [tournaments, selectedTournamentId]
  );

  const playerCount = selectedTournament
    ? MODE_PLAYER_COUNT[selectedTournament.mode]
    : 1;

  const [teamName, setTeamName] = useState("");
  const [captainEmail, setCaptainEmail] = useState("");
  const [captainPhone, setCaptainPhone] = useState("");
  const [captainDiscord, setCaptainDiscord] = useState("");
  const [players, setPlayers] = useState<TournamentPlayer[]>(
    Array.from({ length: 5 }, (_, idx) => ({
      riot_id: "",
      role: ROLES[idx % ROLES.length],
    }))
  );
  const [hasSub, setHasSub] = useState(false);
  const [substitute, setSubstitute] = useState<TournamentPlayer>({
    riot_id: "",
    role: "Flex",
  });
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("chile_transfer");
  const [submittingReg, setSubmittingReg] = useState(false);
  const [preRegDone, setPreRegDone] = useState<{
    teamName: string;
    tournamentTitle: string;
    email: string;
  } | null>(null);
  const [regError, setRegError] = useState("");

  // Modal patrocinio
  const [sponsorModal, setSponsorModal] = useState(false);
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorEmail, setSponsorEmail] = useState("");
  const [sponsorMessage, setSponsorMessage] = useState("");
  const [sponsorSent, setSponsorSent] = useState(false);

  // Autollenar si el jugador inició sesión en /cuenta
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCaptainEmail((p) => p || data.user.email || "");
          setCaptainDiscord((p) => p || data.user.discord || "");
          if (data.user.riot_id) {
            setPlayers((prev) =>
              prev.map((pl, idx) =>
                idx === 0 && !pl.riot_id
                  ? { ...pl, riot_id: data.user.riot_id }
                  : pl
              )
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  const filteredTournaments =
    modeFilter === "Todos"
      ? tournaments
      : tournaments.filter((t) => t.mode === modeFilter);

  const totalApproved = tournaments.reduce(
    (acc, t) => acc + (t.approved_count ?? 0),
    0
  );

  function handleSelectFavorite(champName: string, lane: string, accent: string) {
    setFavoriteChamp(champName);
    setChampAccent(accent);
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === 0 ? { ...p, role: lane } : p))
    );
  }

  function handleCompanionPicked(champ: WildRiftChampion) {
    setSelectedCompanion(champ);
    handleSelectFavorite(champ.name, champ.role, champ.accent);
  }

  function updatePlayer(idx: number, field: keyof TournamentPlayer, val: string) {
    setPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p))
    );
  }

  function handleSelectTournament(id: string) {
    setSelectedTournamentId(id);
    setPreRegDone(null);
    goToSpace("torneos", "inscripcion-torneo");
  }

  async function handleRegistrationStep1(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTournament) return;
    setSubmittingReg(true);
    setRegError("");

    try {
      const activePlayers = players.slice(0, playerCount);
      if (activePlayers.some((p) => !p.riot_id.trim())) {
        throw new Error("Completa el Riot ID (Nick#Tag) de todos los jugadores.");
      }
      const cleanPhone = captainPhone.trim();
      if (cleanPhone.replace(/\D/g, "").length < 7) {
        throw new Error("Ingresa un número de teléfono / WhatsApp válido.");
      }

      const finalTeamName =
        selectedTournament.mode === "1v1"
          ? activePlayers[0].riot_id
          : teamName.trim() || "Equipo Sin Nombre";

      const res = await fetch("/api/tournaments/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tournament_id: selectedTournament.id,
          team_name: finalTeamName,
          captain_email: captainEmail,
          captain_phone: cleanPhone,
          captain_discord: captainDiscord,
          favorite_champion: favoriteChamp,
          players: activePlayers,
          substitute:
            hasSub && substitute.riot_id.trim() ? substitute : null,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo enviar tu solicitud.");
      }

      setPreRegDone({
        teamName: finalTeamName,
        tournamentTitle: selectedTournament.title,
        email: captainEmail.trim(),
      });
      setTeamName("");
      setTournaments((prev) =>
        prev.map((t) =>
          t.id === selectedTournament.id
            ? { ...t, pending_count: (t.pending_count ?? 0) + 1 }
            : t
        )
      );
    } catch (err) {
      setRegError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmittingReg(false);
    }
  }

  async function handleSponsorSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: "sponsor",
        name: sponsorName,
        email: sponsorEmail,
        subject: "Propuesta de Patrocinio — The OG Nexus Vipers",
        message: sponsorMessage,
      }),
    });
    if (res.ok) {
      setSponsorSent(true);
      setSponsorName("");
      setSponsorEmail("");
      setSponsorMessage("");
    }
  }

  const activeRuleTab =
    GAMEPLAY_RULES.find((t) => t.id === activeProTab) ?? GAMEPLAY_RULES[0];

  const surfaceClass =
    "border border-slate-200/90 bg-white/90 text-slate-900 shadow-lg backdrop-blur-md dark:border-emerald-500/25 dark:bg-[#0D131D]/88 dark:text-slate-100";
  const subSurfaceClass =
    "border border-slate-200 bg-slate-50/90 text-slate-800 dark:border-white/10 dark:bg-[#070B10]/85 dark:text-slate-200";
  const inputDarkLightClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-[#070B10] dark:text-white";

  const highlightCards = highlights.map((clip) => (
    <Tilt3DCard
      key={clip.id}
      glowColor="rgba(6, 182, 212, 0.25)"
      className={`h-full rounded-2xl p-5 ${surfaceClass}`}
    >
      <a
        href={clip.tiktok_url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
              {clip.tournament_label || "Jugada de la Comunidad"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/10 dark:bg-white/10 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
              <Play className="h-4 w-4" />
            </span>
          </div>
          <h3 className="mt-4 text-base font-bold">{clip.title}</h3>
          <p className="mt-1 text-xs opacity-70">Por {clip.player_handle}</p>
        </div>
        <span className="mt-4 text-xs font-semibold text-cyan-700 dark:text-cyan-300 group-hover:underline">
          Ver jugada en TikTok ↗
        </span>
      </a>
    </Tilt3DCard>
  ));

  const merchCards = [
    ...MERCH_JERSEYS.map((jersey) => (
      <Tilt3DCard
        key={jersey.id}
        glowColor="rgba(16, 185, 129, 0.25)"
        className={`h-full overflow-hidden rounded-2xl ${surfaceClass}`}
      >
        <div className="flex h-full flex-col">
          <div className="relative aspect-square overflow-hidden bg-black">
            <Image
              src={jersey.image}
              alt={jersey.title}
              fill
              sizes="(max-width: 768px) 85vw, 340px"
              className="object-cover transition duration-500 hover:scale-105"
            />
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                {jersey.badge}
              </span>
              <h3 className="mt-2 text-base font-bold">{jersey.title}</h3>
              <p className="mt-1 text-xs leading-relaxed opacity-75">
                {jersey.description}
              </p>
            </div>
          </div>
        </div>
      </Tilt3DCard>
    )),
    <div
      key="more-designs"
      className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-500/45 bg-emerald-500/10 p-6 text-center"
    >
      <Shield className="h-9 w-9 text-emerald-500" />
      <h3 className="mt-3 text-base font-bold">
        Más diseños + primeros sponsors
      </h3>
      <p className="mt-2 text-xs opacity-75">
        Todas nuestras camisetas están abiertas para sumar los logos de nuestros
        futuros patrocinadores.
      </p>
    </div>,
  ];

  return (
    <div className="nexus-esports-bg relative min-h-screen overflow-hidden text-slate-900 dark:text-slate-100">
      <AnimatedBackdrop
        variant="wild-rift"
        videos={backgroundVideos}
        accentHex={champAccent}
      />

      <WildRiftCompanion
        activeSpace={activeSpace}
        selectedChamp={selectedCompanion}
        onSelectChampion={handleCompanionPicked}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Barra de Sub-Espacios Internos */}
        <div
          className={`mb-8 flex items-center gap-2 overflow-x-auto rounded-2xl p-2 no-scrollbar ${surfaceClass}`}
        >
          {WR_SPACES.map((space) => {
            const active = activeSpace === space.id;
            return (
              <button
                key={space.id}
                type="button"
                onClick={() => goToSpace(space.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-emerald-500 text-slate-950 shadow"
                    : "opacity-80 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                {space.icon}
                <span>{space.label}</span>
              </button>
            );
          })}
        </div>

        {/* ESPACIO 1: ARENA & CAMPEONES */}
        {activeSpace === "arena" && (
          <div className="space-y-10">
            <section className={`relative overflow-hidden rounded-[2rem] p-7 sm:p-12 ${surfaceClass}`}>
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    <Swords className="h-3.5 w-3.5" />
                    Torneos de Wild Rift Chile · Esports & Familia
                  </div>

                  <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {settings.community_name}
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed opacity-85">
                    Donde nacen las leyendas de Wild Rift en Chile. Compite bajo
                    reglamentos profesionales{" "}
                    <strong className="text-emerald-600 dark:text-emerald-300">
                      Fearless Draft BO3 y BO5
                    </strong>{" "}
                    en formatos 1v1 hasta 5v5, comparte las jugadas de nuestra
                    comunidad en{" "}
                    <strong className="text-cyan-600 dark:text-cyan-300">
                      @vipersnxs
                    </strong>{" "}
                    y vive el competitivo en familia.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => goToSpace("torneos")}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:scale-[1.02] hover:bg-emerald-400"
                    >
                      <Trophy className="h-4 w-4" />
                      Explorar Torneos
                    </button>
                    <a
                      href={settings.discord_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
                    >
                      Unirse al Discord
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    {settings.community_whatsapp_url && (
                      <a
                        href={settings.community_whatsapp_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp Comunidad
                      </a>
                    )}
                    <Link
                      href="/cuenta"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 px-5 py-3 text-sm font-semibold hover:bg-emerald-500/10 transition"
                    >
                      Cuenta Gamer & Sorteos
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <Tilt3DCard
                    glowColor="rgba(16, 185, 129, 0.35)"
                    className="animate-float-slow overflow-hidden rounded-3xl border border-emerald-500/35 bg-black/80 shadow-2xl"
                  >
                    <Image
                      src="/images/nexus/logo-nexus.jpg"
                      alt="Escudo oficial The OG Nexus Vipers"
                      width={720}
                      height={480}
                      priority
                      sizes="(max-width: 768px) 92vw, 440px"
                      className="w-full h-auto object-cover"
                    />
                  </Tilt3DCard>
                </div>
              </div>
            </section>

            <ChampionSelector
              initialVotes={championVotes}
              onSelectFavorite={handleSelectFavorite}
            />

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className={`rounded-2xl p-5 ${surfaceClass}`}>
                <p className="text-xs uppercase tracking-wider opacity-60">
                  Torneos Activos
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-500">
                  {tournaments.filter((t) => t.status === "open").length}
                </p>
                <p className="mt-1 text-xs opacity-65">Modalidades 1v1 a 5v5</p>
              </div>

              <div className={`rounded-2xl p-5 ${surfaceClass}`}>
                <p className="text-xs uppercase tracking-wider opacity-60">
                  Cupos Confirmados
                </p>
                <p className="mt-1 text-3xl font-extrabold text-cyan-500">
                  {totalApproved}
                </p>
                <p className="mt-1 text-xs opacity-65">
                  Doble validación segura
                </p>
              </div>

              <div className={`rounded-2xl p-5 ${surfaceClass}`}>
                <p className="text-xs uppercase tracking-wider opacity-60">
                  Reglamento Pro
                </p>
                <p className="mt-1 text-xl font-bold">
                  Fearless + Conducta
                </p>
                <p className="mt-1 text-xs opacity-65">
                  Juego limpio y familia Viper
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSponsorSent(false);
                  setSponsorModal(true);
                }}
                className="flex flex-col justify-between rounded-2xl border border-indigo-400/45 bg-indigo-600/15 p-5 text-left transition hover:border-indigo-400"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                    Alianzas & Sponsors
                  </span>
                  <Handshake className="h-5 w-5 text-indigo-500 dark:text-indigo-300" />
                </div>
                <p className="mt-2 text-sm font-bold">
                  ¿Quieres patrocinar The OG Nexus Vipers?
                </p>
                <span className="mt-1 text-xs text-indigo-600 dark:text-indigo-300 underline">
                  Enviar propuesta de marca →
                </span>
              </button>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  id: "torneos" as WildRiftSpace,
                  title: "Torneos & Reglas",
                  desc: "Jugabilidad Fearless + Conducta + Solicitud Paso 1.",
                  icon: <Trophy className="h-5 w-5 text-emerald-500" />,
                },
                {
                  id: "clips" as WildRiftSpace,
                  title: "Jugadas Comunidad",
                  desc: "Highlights de @vipersnxs y envío de replays.",
                  icon: <Flame className="h-5 w-5 text-cyan-500" />,
                },
                {
                  id: "merch" as WildRiftSpace,
                  title: "Camisetas & Sponsors",
                  desc: "Todas abiertas a futuros patrocinadores.",
                  icon: <Shirt className="h-5 w-5 text-indigo-500" />,
                },
                {
                  id: "originals" as WildRiftSpace,
                  title: "The Originals",
                  desc: "Nuestra historia familiar y los 3 administradores.",
                  icon: <Crown className="h-5 w-5 text-emerald-500" />,
                },
              ].map((card) => (
                <Tilt3DCard
                  key={card.id}
                  glowColor="rgba(16, 185, 129, 0.2)"
                  className={`rounded-2xl p-5 ${surfaceClass}`}
                >
                  <button
                    type="button"
                    onClick={() => goToSpace(card.id)}
                    className="flex h-full w-full flex-col justify-between text-left"
                  >
                    <div>
                      {card.icon}
                      <h3 className="mt-3 text-base font-bold">{card.title}</h3>
                      <p className="mt-1 text-xs opacity-70">{card.desc}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Entrar <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </Tilt3DCard>
              ))}
            </section>
          </div>
        )}

        {/* ESPACIO 2: TORNEOS & REGLAS (JUGABILIDAD + CONDUCTA) */}
        {activeSpace === "torneos" && (
          <div className="space-y-12">
            {/* 1. Reglas de Jugabilidad */}
            <section className={`rounded-3xl p-6 sm:p-8 ${surfaceClass}`}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Reglamento Oficial · Parte 1
                  </span>
                  <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                    Reglas de Jugabilidad Pro
                  </h1>
                </div>

                <div className="flex flex-wrap gap-2">
                  {GAMEPLAY_RULES.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveProTab(tab.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        activeProTab === tab.id
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-300 dark:border-white/15 bg-black/5 dark:bg-white/5 hover:border-indigo-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`mt-5 rounded-2xl p-5 ${subSurfaceClass}`}>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-300">
                  {activeRuleTab.summary}
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                  {activeRuleTab.bullets.map((b) => (
                    <li
                      key={b}
                      className="rounded-xl border border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5 px-3.5 py-2.5"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Reglas de Conducta */}
              <div className="mt-8 border-t border-black/10 dark:border-white/10 pt-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Reglamento Oficial · Parte 2: Conducta & Familia Viper</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {CONDUCT_RULES.map((rule) => (
                    <div
                      key={rule.title}
                      className={`rounded-2xl p-4 text-xs ${subSurfaceClass}`}
                    >
                      <h3 className="font-bold text-sm">{rule.title}</h3>
                      <p className="mt-1.5 leading-relaxed opacity-80">
                        {rule.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Torneos Activos */}
            <section id="torneos">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                    Competencia Oficial Chile
                  </span>
                  <h2 className="mt-2 text-3xl font-extrabold">
                    Torneos Activos (1v1 a 5v5)
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["Todos", "1v1", "2v2", "3v3", "4v4", "5v5"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModeFilter(m)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        modeFilter === m
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/5"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {filteredTournaments.length === 0 ? (
                <div className={`mt-6 rounded-2xl p-8 text-center text-sm space-y-3 ${surfaceClass}`}>
                  <Trophy className="mx-auto h-8 w-8 text-emerald-500 opacity-85" />
                  <p className="font-bold text-base">
                    {tournaments.length === 0
                      ? "Próximamente anunciaremos la nueva fecha oficial de torneos"
                      : `No hay torneos abiertos en modalidad ${modeFilter} por ahora.`}
                  </p>
                  <p className="max-w-lg mx-auto text-xs opacity-75">
                    Crea tu cuenta gamer con tu Riot ID para participar en sorteos
                    y recibir el aviso apenas abramos inscripciones 1v1 a 5v5.
                  </p>
                </div>
              ) : (
                <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTournaments.map((t) => {
                    const isExpanded = expandedRules === t.id;
                    const slotsUsed = t.approved_count ?? 0;
                    return (
                      <Tilt3DCard
                        key={t.id}
                        glowColor="rgba(16, 185, 129, 0.2)"
                        className={`rounded-3xl p-6 ${surfaceClass}`}
                      >
                        <article className="flex h-full flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-3 py-0.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                                {t.mode}
                              </span>
                              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                                {t.format_badge}
                              </span>
                            </div>

                            <h3 className="mt-3 text-xl font-bold">{t.title}</h3>
                            <p className="mt-1 text-xs text-cyan-700 dark:text-cyan-300">
                              {t.event_date} · {slotsUsed} / {t.max_slots} cupos
                            </p>

                            <div className={`mt-4 rounded-2xl p-3.5 text-xs space-y-1.5 ${subSurfaceClass}`}>
                              <div className="flex justify-between">
                                <span className="opacity-65">Aporte:</span>
                                <span className="font-bold">
                                  ${t.fee_clp.toLocaleString("es-CL")} CLP · $
                                  {t.fee_usd} USD
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="opacity-65">Premio:</span>
                                <span className="text-right font-medium text-emerald-600 dark:text-emerald-300">
                                  {t.prize_pool}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedRules(isExpanded ? null : t.id)
                              }
                              className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                            >
                              {isExpanded
                                ? "Ocultar reglas ▲"
                                : "Ver reglas de jugabilidad y conducta ▼"}
                            </button>

                            {isExpanded && (
                              <div className={`mt-2 rounded-xl p-3 text-xs leading-relaxed whitespace-pre-line ${subSurfaceClass}`}>
                                {t.rules}
                              </div>
                            )}

                            {t.challonge_url && (
                              <a
                                href={t.challonge_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:underline"
                              >
                                Ver llaves en Challonge
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectTournament(t.id)}
                            className="mt-6 w-full rounded-full bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                          >
                            Quiero participar (Paso 1)
                          </button>
                        </article>
                      </Tilt3DCard>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Formulario PASO 1: Doble Validación */}
            <section id="inscripcion-torneo">
              <div className={`rounded-3xl p-6 sm:p-10 ${surfaceClass}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
                      <Lock className="h-3.5 w-3.5" />
                      Doble Validación · Paso 1 de 2
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                      Solicitud de Participación
                    </h2>
                    <p className="mt-1 text-xs opacity-70">
                      Primero envías tu solicitud de participación. Los datos
                      privados para completar tu aporte (Paso 2) llegan a tu
                      correo.
                    </p>
                  </div>
                  {selectedTournament && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <Users className="h-4 w-4" />
                      Modo {selectedTournament.mode} ({playerCount}{" "}
                      {playerCount === 1 ? "jugador" : "jugadores"})
                    </span>
                  )}
                </div>

                {preRegDone ? (
                  <div className="mt-8 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-8 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                    <h3 className="mt-3 text-xl font-bold">
                      ¡Pre-inscripción recibida! En revisión
                    </h3>
                    <p className="mt-2 text-sm opacity-85 max-w-lg mx-auto leading-relaxed">
                      Registramos a <strong>{preRegDone.teamName}</strong> en{" "}
                      <strong>{preRegDone.tournamentTitle}</strong>. Revisaremos
                      tus datos y, cuando autoricemos tu cupo, te enviaremos a{" "}
                      <strong>{preRegDone.email}</strong> los datos privados de
                      pago y tu enlace para subir el comprobante.
                    </p>
                    <p className="mt-3 text-xs opacity-70 max-w-md mx-auto">
                      No realices ninguna transferencia antes de recibir nuestro
                      correo de autorización. Si tienes cuenta en{" "}
                      <code>/cuenta</code>, también podrás ver el avance ahí.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreRegDone(null)}
                        className="rounded-full border border-slate-400/40 px-5 py-3 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        Registrar otro equipo
                      </button>
                    </div>
                  </div>
                ) : tournaments.filter((t) => t.status === "open").length === 0 ? (
                  <div className={`mt-8 rounded-2xl p-8 text-center space-y-4 ${subSurfaceClass}`}>
                    <p className="text-base font-extrabold">
                      Inscripciones en espera de próxima convocatoria
                    </p>
                    <p className="max-w-lg mx-auto text-xs opacity-80 leading-relaxed">
                      En cuanto Nesdry, Paolo o Stiward publiquen un nuevo torneo
                      activo desde el panel oficial, este formulario de Paso 1 se
                      habilitará automáticamente. Mientras tanto, regístrate en
                      la comunidad para entrar a la Ruleta de Sorteos.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <Link
                        href="/cuenta"
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition"
                      >
                        Crear Cuenta Gamer & Sorteos
                      </Link>
                      {settings.community_whatsapp_url && (
                        <a
                          href={settings.community_whatsapp_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp Comunidad
                        </a>
                      )}
                      <a
                        href={settings.discord_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 transition"
                      >
                        Discord Oficial ↗
                      </a>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleRegistrationStep1}
                    className="mt-8 grid gap-8 lg:grid-cols-12"
                  >
                    <div className="space-y-4 lg:col-span-7">
                      <div>
                        <label className="block text-xs font-bold uppercase opacity-70">
                          Selecciona el torneo
                        </label>
                        <select
                          value={selectedTournament?.id ?? ""}
                          onChange={(e) =>
                            setSelectedTournamentId(e.target.value)
                          }
                          className={`mt-1.5 ${inputDarkLightClass}`}
                        >
                          {tournaments.map((t) => (
                            <option key={t.id} value={t.id}>
                              [{t.mode}] {t.title} — {t.format_badge}
                            </option>
                          ))}
                        </select>
                      </div>

                      {playerCount > 1 && (
                        <div>
                          <label className="block text-xs font-bold uppercase opacity-70">
                            Nombre del Equipo
                          </label>
                          <input
                            required
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            placeholder="Ej. Vipers Sur"
                            className={`mt-1.5 ${inputDarkLightClass}`}
                          />
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-bold uppercase opacity-70">
                            Correo (para datos de pago)
                          </label>
                          <input
                            required
                            type="email"
                            value={captainEmail}
                            onChange={(e) => setCaptainEmail(e.target.value)}
                            placeholder="capitan@correo.com"
                            className={`mt-1.5 ${inputDarkLightClass}`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase opacity-70">
                            Teléfono / WhatsApp
                          </label>
                          <input
                            required
                            type="tel"
                            value={captainPhone}
                            onChange={(e) => setCaptainPhone(e.target.value)}
                            placeholder="Ej. +56 9 1234 5678"
                            className={`mt-1.5 ${inputDarkLightClass}`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase opacity-70">
                            Usuario de Discord
                          </label>
                          <input
                            required
                            value={captainDiscord}
                            onChange={(e) => setCaptainDiscord(e.target.value)}
                            placeholder="Ej. viper_mid#0001"
                            className={`mt-1.5 ${inputDarkLightClass}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <label className="block text-xs font-bold uppercase text-emerald-600 dark:text-emerald-300">
                          Jugadores ({playerCount}) — Riot ID exacto
                        </label>
                        {Array.from({ length: playerCount }, (_, idx) => (
                          <div
                            key={idx}
                            className={`grid gap-2 sm:grid-cols-3 rounded-xl p-3 ${subSurfaceClass}`}
                          >
                            <input
                              required
                              value={players[idx]?.riot_id ?? ""}
                              onChange={(e) =>
                                updatePlayer(idx, "riot_id", e.target.value)
                              }
                              placeholder={`Jugador ${idx + 1}: Nick#Tag`}
                              className={`sm:col-span-2 ${inputDarkLightClass}`}
                            />
                            <select
                              value={players[idx]?.role ?? ROLES[0]}
                              onChange={(e) =>
                                updatePlayer(idx, "role", e.target.value)
                              }
                              className={inputDarkLightClass}
                            >
                              {ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}

                        {playerCount >= 2 && (
                          <div className="pt-1">
                            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                              <input
                                type="checkbox"
                                checked={hasSub}
                                onChange={(e) => setHasSub(e.target.checked)}
                                className="rounded accent-emerald-500"
                              />
                              Agregar 1 jugador suplente (opcional)
                            </label>
                            {hasSub && (
                              <div className={`mt-2 grid gap-2 sm:grid-cols-3 rounded-xl p-3 ${subSurfaceClass}`}>
                                <input
                                  value={substitute.riot_id}
                                  onChange={(e) =>
                                    setSubstitute((s) => ({
                                      ...s,
                                      riot_id: e.target.value,
                                    }))
                                  }
                                  placeholder="Suplente: Nick#Tag"
                                  className={`sm:col-span-2 ${inputDarkLightClass}`}
                                />
                                <select
                                  value={substitute.role}
                                  onChange={(e) =>
                                    setSubstitute((s) => ({
                                      ...s,
                                      role: e.target.value,
                                    }))
                                  }
                                  className={inputDarkLightClass}
                                >
                                  {ROLES.map((role) => (
                                    <option key={role} value={role}>
                                      {role}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={`space-y-4 rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between ${subSurfaceClass}`}>
                      <div className="space-y-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                          Doble Validación Privada
                        </p>
                        <ol className="space-y-2 text-xs">
                          <li className="rounded-xl bg-black/5 dark:bg-white/5 p-3">
                            <strong>1. Te pre-inscribes:</strong> envías tu
                            equipo, teléfono / WhatsApp, Discord y Riot IDs (
                            {favoriteChamp || "campeón opcional"}).
                          </li>
                          <li className="rounded-xl bg-black/5 dark:bg-white/5 p-3">
                            <strong>2. Autorizamos tu cupo:</strong> el staff
                            revisa tu solicitud y te envía al correo los datos
                            privados de pago + enlace personal.
                          </li>
                          <li className="rounded-xl bg-black/5 dark:bg-white/5 p-3">
                            <strong>3. Validación y confirmación:</strong> subes
                            tu comprobante, chequeamos la transferencia y te
                            llega tu correo oficial de inscripción confirmada.
                          </li>
                        </ol>

                        <div>
                          <p className="text-xs font-bold uppercase opacity-70 mb-2">
                            Tu región
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setPaymentMethod("chile_transfer")}
                              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                                paymentMethod === "chile_transfer"
                                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "border-slate-300 dark:border-white/10"
                              }`}
                            >
                              Chile (CLP)
                            </button>
                            <button
                              type="button"
                              onClick={() => setPaymentMethod("astropay")}
                              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                                paymentMethod === "astropay"
                                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-700 dark:text-indigo-300"
                                  : "border-slate-300 dark:border-white/10"
                              }`}
                            >
                              Internacional (USD)
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        {regError && (
                          <p className="text-xs font-medium text-rose-500">
                            {regError}
                          </p>
                        )}

                        <button
                          disabled={submittingReg}
                          type="submit"
                          className="w-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-extrabold text-slate-950 transition hover:opacity-95 disabled:opacity-60"
                        >
                          {submittingReg
                            ? "Registrando solicitud..."
                            : "Enviar solicitud de participación (Paso 1)"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ESPACIO 3: JUGADAS DE LA COMUNIDAD */}
        {activeSpace === "clips" && (
          <section className={`space-y-8 rounded-3xl p-6 sm:p-10 ${surfaceClass}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  <Flame className="h-4 w-4" />
                  Comunidad en Acción
                </span>
                <h1 className="mt-2 text-3xl font-extrabold">
                  Jugadas de la Comunidad en TikTok (@vipersnxs)
                </h1>
                <p className="mt-2 max-w-xl text-sm opacity-80">
                  Highlights reales compartidos por miembros de nuestra familia
                  Nexus Vipers en partidas y rankeds. ¡Pronto también los
                  mejores momentos de torneos!
                </p>
              </div>
              <a
                href={settings.community_tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-cyan-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition"
              >
                Seguir a @vipersnxs →
              </a>
            </div>

            {highlightCards.length > 0 ? (
              <InteractiveCarousel
                darkVariant
                autoPlay
                label="Carrusel de jugadas de la comunidad"
              >
                {highlightCards}
              </InteractiveCarousel>
            ) : (
              <div className={`rounded-2xl p-6 text-center ${surfaceClass}`}>
                <p className="text-sm font-bold">
                  Aún no hay jugadas destacadas publicadas aquí.
                </p>
                <p className="mt-1 text-xs opacity-75">
                  Mira todos nuestros clips oficiales directamente en{" "}
                  <a
                    href={settings.community_tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-cyan-600 underline dark:text-cyan-300"
                  >
                    @vipersnxs en TikTok
                  </a>{" "}
                  o comparte tu replay en Discord.
                </p>
              </div>
            )}

            <div className={`flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between ${subSurfaceClass}`}>
              <div>
                <h2 className="text-lg font-bold">
                  ¿Sacaste una jugada épica hoy?
                </h2>
                <p className="text-xs opacity-75">
                  Súbela al canal <code>#tus-jugadas</code> de nuestro Discord
                  para editarla y publicarla en @vipersnxs.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <a
                  href={settings.discord_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 transition"
                >
                  Enviar jugada en Discord ↗
                </a>
                {settings.community_whatsapp_url && (
                  <a
                    href={settings.community_whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Grupo WhatsApp ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ESPACIO 4: CAMISETAS & SPONSORS */}
        {activeSpace === "merch" && (
          <section className={`space-y-8 rounded-3xl p-6 sm:p-10 ${surfaceClass}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
                  <Shirt className="h-4 w-4" />
                  <span>Indumentaria & Patrocinadores</span>
                </div>
                <h1 className="mt-2 text-3xl font-extrabold">
                  Colección Camisetas Viper
                </h1>
                <p className="mt-2 max-w-2xl text-sm opacity-80">
                  Todas nuestras camisetas oficiales están abiertas a futuros
                  patrocinadores. Si tu marca quiere estar presente en la
                  indumentaria y torneos de The OG Nexus Vipers, conversemos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSponsorSent(false);
                  setSponsorModal(true);
                }}
                className="shrink-0 rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 transition"
              >
                Patrocinar camisetas →
              </button>
            </div>

            <InteractiveCarousel
              darkVariant
              label="Carrusel de camisetas Viper"
            >
              {merchCards}
            </InteractiveCarousel>
          </section>
        )}

        {/* ESPACIO 5: THE ORIGINALS (HISTORIA FAMILIAR + 3 RETRATOS NEXUS) */}
        {activeSpace === "originals" && (
          <div className="space-y-8">
            <section className={`grid gap-8 items-center rounded-3xl p-7 sm:p-10 md:grid-cols-12 ${surfaceClass}`}>
              <div className="md:col-span-5">
                <Tilt3DCard
                  glowColor="rgba(16, 185, 129, 0.3)"
                  className="overflow-hidden rounded-2xl border border-emerald-500/30 bg-black"
                >
                  <Image
                    src="/images/nexus/originals-crest.jpg"
                    alt="Emblema The Originals Nexus Vipers Est. MMXXIV"
                    width={720}
                    height={480}
                    sizes="(max-width: 768px) 90vw, 420px"
                    className="w-full h-auto object-cover"
                  />
                </Tilt3DCard>
              </div>
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <Heart className="h-3.5 w-3.5" />
                  Más que una comunidad, somos una familia
                </span>
                <h1 className="mt-3 text-3xl font-extrabold">
                  Por qué nació {settings.community_name}
                </h1>
                <p className="mt-3 text-sm leading-relaxed opacity-85">
                  {settings.founders_story}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={settings.discord_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
                  >
                    <Award className="h-4 w-4" />
                    Unirte a la familia en Discord
                  </a>
                  {settings.community_whatsapp_url && (
                    <a
                      href={settings.community_whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 transition"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Grupo WhatsApp Familia Viper
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSponsorSent(false);
                      setSponsorModal(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-5 py-2.5 text-sm font-bold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/20 transition"
                  >
                    <Handshake className="h-4 w-4" />
                    Alianzas & Sponsors
                  </button>
                </div>
              </div>
            </section>

            {/* Los 3 Pilares: Creadora & Líder + 2 Amigos Administradores */}
            <section>
              <h2 className="text-2xl font-extrabold mb-5">
                Liderazgo & Familia Fundadora
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    name: settings.leader_name,
                    role: "Creadora & Líder",
                    image: "/images/nexus/leader-nesdry.jpg",
                    desc: "Fundadora de The OG Nexus Vipers. Impulsa los torneos, la estética visual y el espíritu de familia y respeto.",
                    badge: "Líder Fundadora",
                    igUrl: settings.instagram_url,
                    tiktokUrl: settings.personal_tiktok_url,
                  },
                  {
                    name: settings.admin1_name,
                    role: "Co-Administrador & Estratega",
                    image: "/images/nexus/admin-amigo-1.jpg",
                    desc: "Gran amigo y pilar desde el primer día: apoyo constante en organización de salas, arbitraje y comunidad.",
                    badge: "Admin Original",
                    igUrl: settings.admin1_ig_url,
                    tiktokUrl: settings.admin1_tiktok_url,
                  },
                  {
                    name: settings.admin2_name,
                    role: "Moderador & Co-Administrador",
                    image: "/images/nexus/admin-amigo-2.jpg",
                    desc: "Amigo leal y guardián del ambiente sano en Discord: acompañamiento cercano a cada jugador nuevo.",
                    badge: "Mod Original",
                    igUrl: settings.admin2_ig_url,
                    tiktokUrl: settings.admin2_tiktok_url,
                  },
                ].map((member) => (
                  <Tilt3DCard
                    key={member.role}
                    glowColor="rgba(16, 185, 129, 0.25)"
                    className={`overflow-hidden rounded-3xl ${surfaceClass}`}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-black">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 85vw, 320px"
                        className="animate-float-slow object-cover object-top"
                      />
                    </div>
                    <div className="p-5">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                        {member.badge}
                      </span>
                      <h3 className="mt-2 text-lg font-bold">{member.name}</h3>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                        {member.role}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed opacity-75">
                        {member.desc}
                      </p>
                      {(member.igUrl || member.tiktokUrl) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {member.igUrl && (
                            <a
                              href={member.igUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                            >
                              Instagram ↗
                            </a>
                          )}
                          {member.tiktokUrl && (
                            <a
                              href={member.tiktokUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 px-2.5 py-1 text-[11px] font-bold text-cyan-700 hover:bg-cyan-500/15 dark:text-cyan-300"
                            >
                              TikTok ↗
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </Tilt3DCard>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Modal Propuesta de Patrocinio */}
      {sponsorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-indigo-400/30 bg-[#0D131D] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Patrocinar {settings.community_name}
              </h3>
              <button
                type="button"
                onClick={() => setSponsorModal(false)}
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {sponsorSent ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <p className="font-bold">¡Propuesta recibida!</p>
                <p className="text-xs text-slate-300">
                  Gracias por apoyar los esports en Chile. Te responderemos al
                  correo indicado.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSponsorSubmit} className="mt-4 space-y-3">
                <input
                  required
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Marca o nombre de contacto"
                  className="w-full rounded-xl border border-white/15 bg-[#070B10] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  value={sponsorEmail}
                  onChange={(e) => setSponsorEmail(e.target.value)}
                  placeholder="correo@marca.cl"
                  className="w-full rounded-xl border border-white/15 bg-[#070B10] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  value={sponsorMessage}
                  onChange={(e) => setSponsorMessage(e.target.value)}
                  placeholder="Cuéntanos cómo te gustaría colaborar (premios, camisetas Viper, visibilidad en torneos...)"
                  className="w-full rounded-xl border border-white/15 bg-[#070B10] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  Enviar propuesta de patrocinio
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
