"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Shield,
  ShieldCheck,
  Sun,
  Swords,
} from "lucide-react";
import AnimatedBackdrop from "@/components/AnimatedBackdrop";
import { useTheme } from "@/components/ThemeProvider";
import { STUDIO_HOST, detectSiteHost } from "@/lib/domains";

type AccountId = "nesdry" | "paolo" | "stiward";

const STAFF_PROFILES: Array<{
  id: AccountId;
  name: string;
  role: string;
  scope: string;
  placeholder: string;
  icon: React.ReactNode;
}> = [
  {
    id: "nesdry",
    name: "Nesdry",
    role: "Super Admin · Dueña",
    scope: "Estudio Creativo, Contabilidad, Privado & Wild Rift",
    placeholder: "Ingresa tu clave privada de Nesdry",
    icon: <Crown className="h-4 w-4" />,
  },
  {
    id: "paolo",
    name: "Paolo",
    role: "Admin Wild Rift",
    scope: "Solo The OG Nexus Vipers (sin acceso personal)",
    placeholder: "Ingresa tu clave privada de Paolo",
    icon: <Swords className="h-4 w-4" />,
  },
  {
    id: "stiward",
    name: "Stiward",
    role: "Mod & Admin Wild Rift",
    scope: "Solo The OG Nexus Vipers (sin acceso personal)",
    placeholder: "Ingresa tu clave privada de Stiward",
    icon: <Shield className="h-4 w-4" />,
  },
];

const emptySubscribe = () => () => {};

export default function AdminLoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [account, setAccount] = useState<AccountId>("nesdry");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedProfile =
    STAFF_PROFILES.find((p) => p.id === account) ?? STAFF_PROFILES[0];
  const isStaffWr = account !== "nesdry";
  const publicHomeUrl = useSyncExternalStore(
    emptySubscribe,
    () =>
      detectSiteHost(window.location.host).isAdminHost
        ? `https://${STUDIO_HOST}`
        : "/",
    () => "/"
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al iniciar sesión");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`${
        isStaffWr ? "nexus-esports-bg" : "paper-grain"
      } relative flex min-h-screen flex-col`}
    >
      <AnimatedBackdrop variant={isStaffWr ? "wild-rift" : "editorial"} />

      {/* Barra superior privada del portal */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        {publicHomeUrl.startsWith("http") ? (
          <a
            href={publicHomeUrl}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur-md transition ${
              isStaffWr
                ? "border-emerald-500/30 bg-white/85 text-slate-900 hover:bg-emerald-500/15 dark:bg-[#0D131D]/85 dark:text-slate-100"
                : "border-[#43389C]/25 bg-white/85 text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/30 dark:bg-[#110F24]/85 dark:text-indigo-200"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al sitio público
          </a>
        ) : (
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur-md transition ${
              isStaffWr
                ? "border-emerald-500/30 bg-white/85 text-slate-900 hover:bg-emerald-500/15 dark:bg-[#0D131D]/85 dark:text-slate-100"
                : "border-[#43389C]/25 bg-white/85 text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/30 dark:bg-[#110F24]/85 dark:text-indigo-200"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al sitio público
          </Link>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Cambiar modo claro u oscuro"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur-md transition ${
            isStaffWr
              ? "border-emerald-500/30 bg-white/85 text-slate-900 dark:bg-[#0D131D]/85 dark:text-slate-100"
              : "border-[#43389C]/25 bg-white/85 text-[#43389C] dark:border-indigo-400/30 dark:bg-[#110F24]/85 dark:text-indigo-200"
          }`}
        >
          {theme === "dark" ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              Claro
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              Oscuro
            </>
          )}
        </button>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-2">
        <div
          className={`w-full max-w-lg rounded-3xl border p-7 shadow-2xl backdrop-blur-md sm:p-8 ${
            isStaffWr
              ? "border-emerald-500/35 bg-white/95 text-slate-900 dark:bg-[#0D131D]/95 dark:text-slate-100"
              : "border-[#43389C]/25 bg-white/95 text-[#141224] dark:border-indigo-500/30 dark:bg-[#110F24]/95 dark:text-white"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white ${
                isStaffWr
                  ? "bg-emerald-600"
                  : "bg-[#43389C] dark:bg-indigo-500"
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-65">
                Espacio Privado de Gestión
              </span>
              <h1 className="text-xl font-bold leading-tight">
                Acceso Staff & Backoffice
              </h1>
              <p className="text-xs opacity-70">
                Elige tu perfil para abrir tu consola administrativa.
              </p>
            </div>
          </div>

          {/* Selector de Perfil */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
            {STAFF_PROFILES.map((profile) => {
              const active = account === profile.id;
              const wrProfile = profile.id !== "nesdry";
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    setAccount(profile.id);
                    setError("");
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                    active
                      ? wrProfile
                        ? "border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/35"
                        : "border-[#43389C] bg-[#EEF0FF] ring-2 ring-[#43389C]/30 dark:border-indigo-400 dark:bg-indigo-500/20"
                      : "border-black/10 bg-black/[0.02] hover:border-black/25 dark:border-white/10 dark:bg-white/[0.03]"
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                      wrProfile
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-[#43389C] dark:text-indigo-300"
                    }`}
                  >
                    {profile.icon}
                    {profile.name}
                  </span>
                  <span className="mt-1 text-[11px] font-semibold">
                    {profile.role}
                  </span>
                  <span className="mt-0.5 text-[10px] leading-snug opacity-70">
                    {profile.scope}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            {isStaffWr && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                <strong>Aislamiento activo:</strong> Los accesos de{" "}
                <strong>Paolo</strong> y <strong>Stiward</strong> solo administran{" "}
                <em>The OG Nexus Vipers (Wild Rift)</em>. No ven cotizaciones,
                portafolio, datos bancarios ni secciones personales de Nesdry.
              </div>
            )}

            <div>
              <label
                className={`block text-xs font-bold uppercase ${
                  isStaffWr
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-[#43389C] dark:text-indigo-300"
                }`}
              >
                Clave de {selectedProfile.name}
              </label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 opacity-60" />
                <input
                  required
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={selectedProfile.placeholder}
                  className="w-full rounded-xl border border-black/15 bg-white py-2.5 pl-10 pr-10 text-sm outline-none focus:border-indigo-500 dark:border-white/15 dark:bg-[#070B10] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Ocultar clave" : "Ver clave"}
                  className="absolute right-3 top-2.5 rounded-md p-0.5 opacity-60 hover:opacity-100"
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              disabled={loading}
              type="submit"
              className={`w-full rounded-full py-3 text-sm font-bold transition disabled:opacity-60 ${
                isStaffWr
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  : "bg-[#43389C] text-white hover:bg-[#352C7D] dark:bg-indigo-500 dark:hover:bg-indigo-400"
              }`}
            >
              {loading
                ? "Verificando..."
                : `Entrar como ${selectedProfile.name}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
