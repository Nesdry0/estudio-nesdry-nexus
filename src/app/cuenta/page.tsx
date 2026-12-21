"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Gift,
  LogOut,
  Megaphone,
  Pin,
  ShieldCheck,
  Sparkles,
  Swords,
  Ticket,
  User,
  Users,
} from "lucide-react";
import AnimatedBackdrop from "@/components/AnimatedBackdrop";
import {
  CommunityPost,
  SupportTicket,
  TournamentRegistration,
} from "@/lib/types";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  riot_id: string;
  discord: string;
  favorite_champion: string;
}

interface PublicGiveaway {
  id: string;
  title: string;
  prize: string;
  description: string;
  ends_at: string;
  requirements: string;
  status: "open" | "closed";
  entries_count: number;
  joined: boolean;
  participants: Array<{ user_name: string; riot_id: string }>;
  winner: { user_name: string; riot_id: string } | null;
  created_at: string;
}

export default function CuentaPage() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>(
    []
  );
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [giveaways, setGiveaways] = useState<PublicGiveaway[]>([]);

  // Auth / Perfil Gamer form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [riotId, setRiotId] = useState("");
  const [discord, setDiscord] = useState("");
  const [error, setError] = useState("");
  const [savingMsg, setSavingMsg] = useState("");
  const [giveawayMsg, setGiveawayMsg] = useState("");
  const [joiningId, setJoiningId] = useState<string | null>(null);

  async function loadAccount() {
    try {
      const [meRes, postsRes, giveawaysRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/community/posts", { cache: "no-store" }),
        fetch("/api/community/giveaways", { cache: "no-store" }),
      ]);

      if (meRes.ok) {
        const data = await meRes.json();
        setUser(data.user);
        setRegistrations(data.registrations ?? []);
        setTickets(data.tickets ?? []);
        if (data.user) {
          setName(data.user.name || "");
          setRiotId(data.user.riot_id || "");
          setDiscord(data.user.discord || "");
        }
      }
      if (postsRes.ok) {
        const pData = await postsRes.json();
        setPosts(pData.posts ?? []);
      }
      if (giveawaysRes.ok) {
        const gData = await giveawaysRes.json();
        setGiveaways(gData.giveaways ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/community/posts", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/community/giveaways", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([meData, postsData, giveawaysData]) => {
        if (!active) return;
        if (meData) {
          setUser(meData.user);
          setRegistrations(meData.registrations ?? []);
          setTickets(meData.tickets ?? []);
          if (meData.user) {
            setName(meData.user.name || "");
            setRiotId(meData.user.riot_id || "");
            setDiscord(meData.user.discord || "");
          }
        }
        if (postsData) setPosts(postsData.posts ?? []);
        if (giveawaysData) setGiveaways(giveawaysData.giveaways ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const endpoint =
      mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        mode === "login"
          ? { email, password }
          : { name, email, password, riot_id: riotId, discord }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "No se pudo autenticar.");
      return;
    }
    await loadAccount();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        riot_id: riotId,
        discord,
      }),
    });
    if (res.ok) {
      setSavingMsg("Perfil gamer actualizado");
      setTimeout(() => setSavingMsg(""), 3000);
      await loadAccount();
    }
  }

  async function handleJoinGiveaway(giveawayId: string) {
    setJoiningId(giveawayId);
    setGiveawayMsg("");
    try {
      const res = await fetch("/api/community/giveaways", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join",
          id: giveawayId,
          riot_id: riotId,
          discord,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGiveawayMsg(data.error || "No se pudo completar tu participación.");
        return;
      }
      setGiveawayMsg("¡Ya estás participando en el sorteo con tu Riot ID!");
      await loadAccount();
    } finally {
      setJoiningId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setRegistrations([]);
    setTickets([]);
  }

  const cardClass =
    "rounded-3xl border border-slate-200/90 bg-white/92 p-6 text-slate-900 shadow-lg backdrop-blur-md dark:border-emerald-500/25 dark:bg-[#0D131D]/92 dark:text-slate-100";
  const subCardClass =
    "rounded-2xl border border-slate-200 bg-slate-50/90 p-4 text-xs dark:border-white/10 dark:bg-[#070B10]/90";
  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-white/15 dark:bg-[#070B10] dark:text-white";

  return (
    <div className="nexus-esports-bg relative min-h-[85vh] overflow-hidden py-12 text-slate-900 dark:text-slate-100">
      <AnimatedBackdrop variant="wild-rift" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        {loading ? (
          <div className={`${cardClass} p-10 text-center text-sm`}>
            Cargando tu cuenta de jugador...
          </div>
        ) : !user ? (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className={`${cardClass} lg:col-span-6 p-7 sm:p-8`}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow">
                  <Swords className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="text-xl font-extrabold">
                    Cuenta de Jugadores · The OG Nexus Vipers
                  </h1>
                  <p className="text-xs opacity-75">
                    Recibe publicaciones oficiales, participa en sorteos
                    exclusivos de la comunidad y gestiona tus torneos.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 rounded-full border border-emerald-500/25 bg-slate-100 p-1 dark:bg-[#060910]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`rounded-full py-1.5 text-xs font-bold transition ${
                    mode === "login"
                      ? "bg-emerald-500 text-slate-950"
                      : "opacity-75"
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`rounded-full py-1.5 text-xs font-bold transition ${
                    mode === "register"
                      ? "bg-emerald-500 text-slate-950"
                      : "opacity-75"
                  }`}
                >
                  Crear Cuenta Gamer
                </button>
              </div>

              <form onSubmit={handleAuth} className="mt-5 space-y-3">
                {mode === "register" && (
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu apodo o nick"
                    className={inputClass}
                  />
                )}
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com (el mismo de tus torneos)"
                  className={inputClass}
                />
                <input
                  required
                  minLength={6}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña (mínimo 6 caracteres)"
                  className={inputClass}
                />
                {mode === "register" && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={riotId}
                      onChange={(e) => setRiotId(e.target.value)}
                      placeholder="Riot ID (ej. Viper#LAS)"
                      className={inputClass}
                    />
                    <input
                      value={discord}
                      onChange={(e) => setDiscord(e.target.value)}
                      placeholder="Usuario Discord"
                      className={inputClass}
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs font-medium text-red-500">{error}</p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-400"
                >
                  {mode === "login"
                    ? "Entrar a mi cuenta de jugador"
                    : "Registrarme en Nexus Vipers"}
                </button>

                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-[11px] text-emerald-800 dark:text-emerald-200">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    Contraseñas cifradas con scrypt + sal aleatoria y cookies
                    HttpOnly seguras.
                  </span>
                </div>

                <p className="pt-1 text-center text-[11px] opacity-75">
                  ¿Buscas cotizar servicios del Estudio Creativo? No necesitas
                  cuenta: ve directo al{" "}
                  <Link
                    href="/#cotizador"
                    className="font-bold text-indigo-600 underline dark:text-indigo-300"
                  >
                    Cotizador
                  </Link>
                  .
                </p>
              </form>
            </div>

            {/* Vista previa de Sorteos y Publicaciones para motivar el registro */}
            <div className="space-y-4 lg:col-span-6">
              <div className={cardClass}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  <Gift className="h-3.5 w-3.5" />
                  Sorteos Activos ({giveaways.filter((g) => g.status === "open").length})
                </span>
                <h2 className="mt-2 text-lg font-extrabold">
                  ¿Por qué crear tu cuenta de jugador?
                </h2>
                <p className="mt-1 text-xs leading-relaxed opacity-80">
                  Al iniciar sesión participas en 1 clic en los sorteos de
                  aspectos y cupos gratis, recibes los avisos oficiales de
                  Nesdry, Paolo y Stiward y revisas el estado de tus torneos.
                </p>

                {giveaways.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    {giveaways.slice(0, 2).map((g) => (
                      <div key={g.id} className={subCardClass}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm">{g.title}</span>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {g.entries_count} inscritos
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          Premio: {g.prize}
                        </p>
                        <p className="mt-1 opacity-75">
                          Cierre: {g.ends_at} · Inicia sesión para participar.
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {posts.length > 0 && (
                <div className={cardClass}>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                    <Megaphone className="h-4 w-4" />
                    Últimos avisos de la familia
                  </span>
                  <div className="mt-3 space-y-2.5">
                    {posts.slice(0, 2).map((p) => (
                      <div key={p.id} className={subCardClass}>
                        <p className="font-bold text-sm">{p.title}</p>
                        <p className="mt-1 opacity-80 line-clamp-2">
                          {p.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cabecera sesión activa */}
            <div
              className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Jugador Nexus Vipers · Sesión activa
                </span>
                <h1 className="text-2xl font-extrabold">
                  ¡Hola, {user.name}!
                </h1>
                <p className="text-xs opacity-75">
                  {user.email}
                  {user.riot_id ? ` · Riot ID: ${user.riot_id}` : ""}
                </p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Gift className="h-3.5 w-3.5" />
                  <span>
                    Boletos en Ruleta Nexus:{" "}
                    {1 +
                      registrations.filter((r) => r.status === "approved").length *
                        2 +
                      registrations.filter(
                        (r) =>
                          r.status === "pre_registered" ||
                          r.status === "payment_submitted"
                      ).length}{" "}
                    (1 base por cuenta + bonus por torneos)
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/wild-rift?espacio=torneos"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Ir a Torneos
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 px-4 py-2 text-xs font-semibold hover:bg-emerald-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Cerrar sesión
                </button>
              </div>
            </div>

            {giveawayMsg && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                {giveawayMsg}
              </div>
            )}

            {/* BLOQUE PRINCIPAL 1: Sorteos Exclusivos + Publicaciones Oficiales */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className={`${cardClass} space-y-4 lg:col-span-6`}>
                <div className="flex items-center justify-between">
                  <h2 className="inline-flex items-center gap-2 text-lg font-extrabold">
                    <Gift className="h-5 w-5 text-emerald-500" />
                    Sorteos Exclusivos ({giveaways.length})
                  </h2>
                  <span className="text-[11px] font-semibold opacity-70">
                    Solo miembros con cuenta
                  </span>
                </div>

                {giveaways.length === 0 ? (
                  <p className="text-xs opacity-75">
                    Pronto Nesdry, Paolo y Stiward anunciarán nuevos sorteos
                    aquí.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {giveaways.map((g) => (
                      <div key={g.id} className={`${subCardClass} space-y-2.5`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              g.status === "open"
                                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                : "bg-slate-500/20 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {g.status === "open" ? "Abierto" : "Finalizado"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] opacity-75">
                            <Users className="h-3.5 w-3.5" />
                            {g.entries_count} participantes
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-extrabold">{g.title}</h3>
                          <p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                            Premio: {g.prize}
                          </p>
                          <p className="mt-1 opacity-80 leading-relaxed">
                            {g.description}
                          </p>
                          <p className="mt-1 opacity-70">
                            Cierre: <strong>{g.ends_at}</strong>
                            {g.requirements ? ` · ${g.requirements}` : ""}
                          </p>
                        </div>

                        {g.winner ? (
                          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 p-2.5 font-bold text-emerald-800 dark:text-emerald-200">
                            <Crown className="h-4 w-4 shrink-0" />
                            <span>
                              Ganador: {g.winner.user_name} ({g.winner.riot_id})
                            </span>
                          </div>
                        ) : g.joined ? (
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-2 font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            ¡Ya estás participando con {user.riot_id || riotId}!
                          </div>
                        ) : g.status === "open" ? (
                          <button
                            type="button"
                            disabled={joiningId === g.id}
                            onClick={() => handleJoinGiveaway(g.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 font-extrabold text-slate-950 hover:bg-emerald-400 transition disabled:opacity-60"
                          >
                            <Gift className="h-4 w-4" />
                            {joiningId === g.id
                              ? "Registrando..."
                              : "Participar con mi Riot ID"}
                          </button>
                        ) : (
                          <span className="inline-block opacity-60">
                            Inscripciones cerradas.
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`${cardClass} space-y-4 lg:col-span-6`}>
                <div className="flex items-center justify-between">
                  <h2 className="inline-flex items-center gap-2 text-lg font-extrabold">
                    <Megaphone className="h-5 w-5 text-indigo-500" />
                    Publicaciones & Avisos ({posts.length})
                  </h2>
                  <span className="text-[11px] font-semibold opacity-70">
                    Oficial · Staff Nexus
                  </span>
                </div>

                {posts.length === 0 ? (
                  <p className="text-xs opacity-75">
                    Aún no hay publicaciones nuevas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {posts.map((p) => (
                      <article
                        key={p.id}
                        className={`${subCardClass} space-y-1.5`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                              {p.category}
                            </span>
                            {p.pinned && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                <Pin className="h-3 w-3" />
                                Fijado
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] opacity-65">
                            {p.author}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold">{p.title}</h3>
                        <p className="leading-relaxed opacity-85">
                          {p.content}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BLOQUE 2: Perfil Gamer, Torneos y Soporte */}
            <div className="grid gap-6 md:grid-cols-3">
              <form
                onSubmit={handleSaveProfile}
                className={`${cardClass} space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="inline-flex items-center gap-2 font-bold text-base">
                    <User className="h-4 w-4 text-emerald-500" />
                    Mi Perfil Gamer
                  </h2>
                  {savingMsg && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {savingMsg}
                    </span>
                  )}
                </div>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Apodo / Nick"
                  className={inputClass}
                />
                <input
                  value={riotId}
                  onChange={(e) => setRiotId(e.target.value)}
                  placeholder="Riot ID (Nick#Tag)"
                  className={inputClass}
                />
                <input
                  value={discord}
                  onChange={(e) => setDiscord(e.target.value)}
                  placeholder="Tu usuario de Discord"
                  className={inputClass}
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-emerald-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                >
                  Guardar datos de jugador
                </button>
              </form>

              <div className={`${cardClass} space-y-3`}>
                <div className="flex items-center justify-between">
                  <h2 className="inline-flex items-center gap-2 font-bold text-base">
                    <Swords className="h-4 w-4 text-emerald-500" />
                    Mis Torneos ({registrations.length})
                  </h2>
                  <Link
                    href="/wild-rift?espacio=torneos"
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Ver →
                  </Link>
                </div>
                {registrations.length === 0 ? (
                  <p className="text-xs opacity-70">
                    Sin solicitudes de torneo con {user.email}.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {registrations.map((r) => {
                      const statusLabel =
                        r.status === "approved"
                          ? "Inscrito oficial ✓"
                          : r.status === "rejected"
                            ? "Rechazado"
                            : r.status === "payment_submitted"
                              ? "Comprobante en revisión"
                              : r.payment_authorized
                                ? "Pago autorizado"
                                : "Pre-inscrito · En revisión";
                      const statusColor =
                        r.status === "approved"
                          ? "text-emerald-500"
                          : r.status === "rejected"
                            ? "text-rose-500"
                            : r.status === "payment_submitted"
                              ? "text-cyan-500"
                              : r.payment_authorized
                                ? "text-indigo-500"
                                : "text-amber-500";
                      const paymentHref =
                        typeof window !== "undefined" &&
                        window.location.hostname.includes("torneoswildrift.")
                          ? `/pago/${r.payment_token}`
                          : `/wild-rift/pago/${r.payment_token}`;
                      return (
                        <div key={r.id} className={subCardClass}>
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold">
                            <span>{r.tournament_title}</span>
                            <span className={statusColor}>{statusLabel}</span>
                          </div>
                          <p className="opacity-70 mt-0.5">
                            Equipo: {r.team_name}
                          </p>
                          {r.status === "pre_registered" &&
                            !r.payment_authorized && (
                              <p className="mt-1.5 text-[11px] opacity-75">
                                Esperando autorización del staff. Te avisaremos
                                por correo con los datos de pago.
                              </p>
                            )}
                          {r.status === "pre_registered" &&
                            r.payment_authorized && (
                              <Link
                                href={paymentHref}
                                className="mt-2 inline-block rounded-full bg-emerald-500 px-3 py-1 font-bold text-slate-950"
                              >
                                Ver datos de pago y subir comprobante →
                              </Link>
                            )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className={`${cardClass} space-y-3`}>
                <h2 className="inline-flex items-center gap-2 font-bold text-base">
                  <Ticket className="h-4 w-4 text-cyan-500" />
                  Mis Tickets ({tickets.length})
                </h2>
                {tickets.length === 0 ? (
                  <p className="text-xs opacity-70">Sin tickets abiertos.</p>
                ) : (
                  <div className="space-y-2">
                    {tickets.map((t) => (
                      <div key={t.id} className={subCardClass}>
                        <div className="flex justify-between font-bold">
                          <span>{t.subject}</span>
                          <span>{t.status}</span>
                        </div>
                        <p className="opacity-75 mt-1">{t.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
