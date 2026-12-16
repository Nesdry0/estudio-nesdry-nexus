"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Compass,
  Leaf,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Swords,
  User,
  X,
} from "lucide-react";
import { SiteSettings } from "@/lib/types";
import BrandLogo from "./BrandLogo";
import { useTheme } from "./ThemeProvider";

function NavbarContent({ initialSettings }: { initialSettings: SiteSettings }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAdmin = pathname.startsWith("/admin");
  const isNexus = pathname.startsWith("/wild-rift") || pathname.startsWith("/cuenta");
  const isCoaching = pathname.startsWith("/coaching");
  const activeWrSpace = searchParams.get("espacio") || "arena";

  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [loggedUser, setLoggedUser] = useState<{ name: string } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [spacesOpen, setSpacesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.settings) {
          setSettings(data.settings);
        }
      })
      .catch(() => {});

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) {
          setLoggedUser(data?.user ? { name: data.user.name } : null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setSpacesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (isAdmin) {
    return null;
  }

  const wildRiftLinks = [
    { href: "/wild-rift?espacio=arena", key: "arena", label: "Arena" },
    { href: "/wild-rift?espacio=torneos", key: "torneos", label: "Torneos" },
    { href: "/wild-rift?espacio=clips", key: "clips", label: "Clips" },
    { href: "/wild-rift?espacio=merch", key: "merch", label: "Camisetas" },
    {
      href: "/wild-rift?espacio=originals",
      key: "originals",
      label: "The Originals",
    },
  ];

  const studioLinks = [
    { href: "/", key: "home", label: "Inicio" },
    { href: "/#servicios", key: "servicios", label: "Servicios" },
    { href: "/#portafolio", key: "portafolio", label: "Portafolio" },
    { href: "/#cotizador", key: "cotizador", label: "Cotizador" },
    { href: "/sobre-mi", key: "sobre-mi", label: "Sobre mí" },
  ];

  const coachingLinks = [
    { href: "/coaching", key: "coaching-home", label: "Coaching & Paz" },
    { href: "/coaching#respiracion", key: "respiracion", label: "Respiración 4-4-6" },
    { href: "/sobre-mi", key: "sobre-mi", label: "Sobre mí" },
  ];

  const worldSpaces = [
    {
      href: "/",
      label: "Estudio Creativo",
      desc: "Servicios, IA, Portafolio & Cotizador",
      active: pathname === "/",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      href: "/wild-rift?espacio=arena",
      label: `${settings.community_name} · Wild Rift`,
      desc: "Torneos 1v1–5v5, Campeones, Clips & Merch",
      active: isNexus,
      icon: <Swords className="h-4 w-4 text-emerald-400" />,
    },
    {
      href: "/sobre-mi",
      label: "Sobre mí",
      desc: "Historia, Programación & Contabilidad",
      active: pathname.startsWith("/sobre-mi"),
      icon: <User className="h-4 w-4" />,
    },
    ...(isNexus
      ? [
          {
            href: "/cuenta",
            label: loggedUser
              ? `Mi Cuenta (${loggedUser.name})`
              : "Cuenta Jugadores · Sorteos",
            desc: "Publicaciones, sorteos exclusivos y mis torneos",
            active: pathname.startsWith("/cuenta"),
            icon: <User className="h-4 w-4 text-emerald-400" />,
          },
        ]
      : []),
    ...(settings.coaching_enabled
      ? [
          {
            href: "/coaching",
            label: "Coaching · Concentración & Paz",
            desc: "Respiración 4-4-6, claridad mental y acompañamiento",
            active: pathname.startsWith("/coaching"),
            icon: <Leaf className="h-4 w-4 text-[#5F6F52] dark:text-[#A3B899]" />,
          },
        ]
      : []),
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
        isNexus
          ? "bg-white/90 border-emerald-500/25 text-slate-900 dark:bg-[#070B10]/92 dark:border-emerald-500/20 dark:text-slate-100"
          : isCoaching
            ? "bg-[#F4ECE1]/92 border-[#8C6239]/20 text-[#2C241B] dark:bg-[#14110D]/92 dark:border-[#C8AD8D]/20 dark:text-[#F4EDE2]"
            : "bg-[#FAF8F3]/92 border-[#43389C]/15 text-[#141224] dark:bg-[#060510]/92 dark:border-indigo-500/25 dark:text-[#EEF0FF]"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href={isNexus ? "/wild-rift?espacio=arena" : isCoaching ? "/coaching" : "/"}
          className="flex items-center gap-3 font-semibold tracking-tight"
        >
          {isNexus ? (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-600 dark:text-emerald-400">
                <Swords className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold">
                  {settings.community_name}
                </span>
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  Wild Rift Chile
                </span>
              </span>
            </>
          ) : (
            <>
              <BrandLogo size="sm" />
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold">{settings.site_title}</span>
                <span
                  className={`text-[11px] font-medium ${
                    isCoaching
                      ? "text-[#5F6F52] dark:text-[#A3B899]"
                      : "text-[#43389C] dark:text-indigo-300"
                  }`}
                >
                  {isCoaching ? "Coaching & Claridad" : "Estudio Creativo"}
                </span>
              </span>
            </>
          )}
        </Link>

        {/* Navegación escritorio */}
        <nav className="hidden lg:flex items-center gap-1">
          {isNexus
            ? wildRiftLinks.map((item) => {
                const active = activeWrSpace === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? "bg-emerald-500 text-slate-950 shadow-sm"
                        : "opacity-80 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })
            : (isCoaching ? coachingLinks : studioLinks).map((item) => {
                const active =
                  item.key === "home"
                    ? pathname === "/"
                    : item.key === "coaching-home"
                      ? pathname === "/coaching"
                      : item.key === "sobre-mi" &&
                        pathname.startsWith("/sobre-mi");
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                      active
                        ? isCoaching
                          ? "bg-[#5F6F52] text-[#FBF7F0] shadow-sm dark:bg-[#6E8260]"
                          : "bg-[#43389C] text-white shadow-sm dark:bg-indigo-500"
                        : isCoaching
                          ? "text-[#2C241B]/80 hover:bg-[#5F6F52]/12 hover:text-[#4A5840] dark:text-[#F4EDE2]/80 dark:hover:bg-white/5 dark:hover:text-[#A3B899]"
                          : "text-[#141224]/80 hover:text-[#43389C] hover:bg-[#43389C]/10 dark:text-[#EEF0FF]/80 dark:hover:text-indigo-300 dark:hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

          {isNexus && (
            <Link
              href="/cuenta"
              className={`ml-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                pathname.startsWith("/cuenta")
                  ? "bg-emerald-500 text-slate-950 border-emerald-400"
                  : "border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              {loggedUser ? loggedUser.name.split(" ")[0] : "Ingresar"}
            </Link>
          )}

          {/* Selector explícito para cambiar de mundo */}
          <div ref={dropdownRef} className="relative ml-1">
            <button
              type="button"
              onClick={() => setSpacesOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                isNexus
                  ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/25"
                  : isCoaching
                    ? "border-[#5F6F52]/35 bg-[#FBF7F0] text-[#4A5840] hover:bg-[#E7ECE2] dark:border-[#8FA882]/30 dark:bg-[#1C1712] dark:text-[#B8CCA9]"
                    : "border-[#43389C]/30 bg-white text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:bg-[#110F24] dark:text-indigo-300"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Espacios</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  spacesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {spacesOpen && (
              <div
                className={`absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border p-2 shadow-2xl ${
                  isNexus
                    ? "border-emerald-500/25 bg-white text-slate-900 dark:bg-[#0D131D] dark:text-slate-100"
                    : isCoaching
                      ? "border-[#8C6239]/25 bg-[#FBF7F0] text-[#2C241B] dark:border-[#C8AD8D]/25 dark:bg-[#1C1712] dark:text-[#F4EDE2]"
                      : "border-[#43389C]/25 bg-white text-[#141224] dark:border-indigo-500/30 dark:bg-[#110F24] dark:text-[#EEF0FF]"
                }`}
              >
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider opacity-60">
                  Cambiar de espacio
                </p>
                {worldSpaces.map((space) => (
                  <Link
                    key={space.href}
                    href={space.href}
                    onClick={() => setSpacesOpen(false)}
                    className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition ${
                      space.active
                        ? isNexus
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : isCoaching
                            ? "bg-[#E7ECE2] text-[#4A5840] dark:bg-[#2A3325] dark:text-[#B8CCA9]"
                            : "bg-[#EEF0FF] text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">{space.icon}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold">
                        {space.label}
                      </span>
                      <span className="block text-[11px] opacity-70">
                        {space.desc}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Cambiar modo claro u oscuro"
            title={
              theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
            }
            className={`ml-1 rounded-full border p-2 transition ${
              isNexus
                ? "border-slate-300 bg-white text-indigo-600 dark:border-white/15 dark:bg-white/5 dark:text-indigo-300"
                : isCoaching
                  ? "border-[#8C6239]/30 bg-[#FBF7F0] text-[#6F4C2B] hover:bg-[#EFE4D4] dark:border-[#C8AD8D]/30 dark:bg-[#1C1712] dark:text-[#D4A97E]"
                  : "border-[#43389C]/25 bg-white text-[#43389C] hover:bg-[#EEF0FF] dark:border-indigo-400/35 dark:bg-[#110F24] dark:text-indigo-300"
            }`}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </nav>

        {/* Controles móvil / tablet */}
        <div className="flex items-center gap-2 lg:hidden">
          {isNexus && (
            <Link
              href="/cuenta"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-bold ${
                pathname.startsWith("/cuenta")
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              {loggedUser ? loggedUser.name.split(" ")[0] : "Ingresar"}
            </Link>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Cambiar modo claro u oscuro"
            className={`rounded-full border p-2 ${
              isNexus
                ? "border-slate-300 text-indigo-600 dark:border-white/15 dark:text-indigo-300"
                : "border-[#43389C]/25 text-[#43389C] dark:border-indigo-400/35 dark:text-indigo-300"
            }`}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Abrir menú de navegación"
            className="rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileOpen && (
        <div
          className={`lg:hidden border-t px-4 py-4 space-y-4 ${
            isNexus
              ? "bg-white border-emerald-500/20 dark:bg-[#0B111A]"
              : "bg-[#FAF8F3] border-[#43389C]/15 dark:bg-[#060510] dark:border-indigo-500/25"
          }`}
        >
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider opacity-60">
              {isNexus ? "Dentro de Wild Rift Chile" : "Dentro del Estudio"}
            </p>
            {(isNexus ? wildRiftLinks : studioLinks).map((item) => {
              const active = isNexus
                ? activeWrSpace === item.key
                : item.key === "home"
                  ? pathname === "/"
                  : false;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-2 text-sm font-medium ${
                    isNexus
                      ? active
                        ? "bg-emerald-500 text-slate-950 font-bold"
                        : "hover:bg-black/5 dark:hover:bg-white/5"
                      : active
                        ? "bg-[#43389C] text-white dark:bg-indigo-500"
                        : "hover:bg-[#43389C]/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-black/10 dark:border-white/10 pt-3 space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider opacity-60">
              Cambiar de espacio
            </p>
            {worldSpaces.map((space) => (
              <Link
                key={space.href}
                href={space.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${
                  space.active
                    ? isNexus
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-[#EEF0FF] text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-200"
                    : "opacity-85 hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                {space.icon}
                <span>{space.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export default function Navbar({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  return (
    <Suspense fallback={<div className="h-16" />}>
      <NavbarContent initialSettings={initialSettings} />
    </Suspense>
  );
}
