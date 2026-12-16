"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, Moon, Sun, Swords, User, X } from "lucide-react";
import { detectSiteHost, getSiteLinks } from "@/lib/domains";
import { SiteSettings } from "@/lib/types";
import BrandLogo from "./BrandLogo";
import { useTheme } from "./ThemeProvider";

function NavbarContent({
  initialSettings,
  initialHost = "",
}: {
  initialSettings: SiteSettings;
  initialHost?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hostInfo = detectSiteHost(initialHost);
  const links = getSiteLinks(initialHost);

  const isAdmin = pathname.startsWith("/admin") || hostInfo.isAdminHost;
  const isNexus =
    pathname.startsWith("/wild-rift") ||
    pathname.startsWith("/cuenta") ||
    hostInfo.isWildRiftHost;
  const isCoaching = !isNexus && pathname.startsWith("/coaching");
  const activeWrSpace = searchParams.get("espacio") || "arena";

  const { theme, toggleTheme } = useTheme();
  const [loggedUser, setLoggedUser] = useState<{ name: string } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isNexus || isAdmin) return;
    let active = true;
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
  }, [pathname, isNexus, isAdmin]);

  if (isAdmin) {
    return null;
  }

  const wildRiftLinks = [
    { href: `${links.wildRiftSpacePrefix}arena`, key: "arena", label: "Arena" },
    { href: `${links.wildRiftSpacePrefix}torneos`, key: "torneos", label: "Torneos" },
    { href: `${links.wildRiftSpacePrefix}clips`, key: "clips", label: "Clips" },
    { href: `${links.wildRiftSpacePrefix}merch`, key: "merch", label: "Camisetas" },
    {
      href: `${links.wildRiftSpacePrefix}originals`,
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
    ...(initialSettings.coaching_enabled
      ? [{ href: "/coaching", key: "coaching", label: "Coaching" }]
      : []),
  ];

  const coachingLinks = [
    { href: "/coaching", key: "coaching-home", label: "Coaching & Paz" },
    { href: "/coaching#respiracion", key: "respiracion", label: "Respiración 4-4-6" },
    { href: "/sobre-mi", key: "sobre-mi", label: "Sobre mí" },
    { href: "/", key: "home", label: "Estudio" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
        isNexus
          ? "bg-white/92 border-emerald-500/25 text-slate-900 dark:bg-[#070B10]/92 dark:border-emerald-500/20 dark:text-slate-100"
          : isCoaching
            ? "bg-[#F4ECE1]/92 border-[#8C6239]/20 text-[#2C241B] dark:bg-[#14110D]/92 dark:border-[#C8AD8D]/20 dark:text-[#F4EDE2]"
            : "bg-[#FAF8F3]/92 border-[#43389C]/15 text-[#141224] dark:bg-[#060510]/92 dark:border-indigo-500/25 dark:text-[#EEF0FF]"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href={isNexus ? links.wildRiftHomePath : isCoaching ? "/coaching" : "/"}
          className="flex items-center gap-3 font-semibold tracking-tight"
        >
          {isNexus ? (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-600 dark:text-emerald-400">
                <Swords className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold">
                  {initialSettings.community_name}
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
                <span className="text-sm font-bold">
                  {initialSettings.site_title}
                </span>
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

        {/* Navegación escritorio 100% independiente por sitio */}
        <nav className="hidden lg:flex items-center gap-1">
          {isNexus
            ? wildRiftLinks.map((item) => {
                const active =
                  !pathname.startsWith("/cuenta") && activeWrSpace === item.key;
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
                    : item.key === "coaching-home" || item.key === "coaching"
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

      {/* Menú móvil independiente */}
      {mobileOpen && (
        <div
          className={`lg:hidden border-t px-4 py-4 space-y-1 ${
            isNexus
              ? "bg-white border-emerald-500/20 dark:bg-[#0B111A]"
              : "bg-[#FAF8F3] border-[#43389C]/15 dark:bg-[#060510] dark:border-indigo-500/25"
          }`}
        >
          {(isNexus ? wildRiftLinks : isCoaching ? coachingLinks : studioLinks).map(
            (item) => {
              const active = isNexus
                ? !pathname.startsWith("/cuenta") && activeWrSpace === item.key
                : item.key === "home"
                  ? pathname === "/"
                  : item.key === "sobre-mi" && pathname.startsWith("/sobre-mi");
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
            }
          )}
        </div>
      )}
    </header>
  );
}

export default function Navbar({
  initialSettings,
  initialHost = "",
}: {
  initialSettings: SiteSettings;
  initialHost?: string;
}) {
  return (
    <Suspense fallback={<div className="h-16" />}>
      <NavbarContent
        initialSettings={initialSettings}
        initialHost={initialHost}
      />
    </Suspense>
  );
}
