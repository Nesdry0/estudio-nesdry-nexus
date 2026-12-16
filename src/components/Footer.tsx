"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Mail, MessageCircle, Swords } from "lucide-react";
import { detectSiteHost, getSiteLinks } from "@/lib/domains";
import { SiteSettings } from "@/lib/types";
import BrandLogo from "./BrandLogo";

export default function Footer({
  initialSettings,
  initialHost = "",
}: {
  initialSettings: SiteSettings;
  initialHost?: string;
}) {
  const pathname = usePathname();
  const hostInfo = detectSiteHost(initialHost);
  const links = getSiteLinks(initialHost);

  const isAdmin = pathname.startsWith("/admin") || hostInfo.isAdminHost;
  const isNexus =
    pathname.startsWith("/wild-rift") ||
    pathname.startsWith("/cuenta") ||
    hostInfo.isWildRiftHost;
  const isCoaching = !isNexus && pathname.startsWith("/coaching");

  if (isAdmin) {
    return null;
  }

  if (isNexus) {
    return (
      <footer className="relative z-10 border-t border-emerald-500/20 bg-white/90 text-slate-700 backdrop-blur-md dark:bg-[#05080C] dark:text-slate-300">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white">
                <Swords className="h-5 w-5 text-emerald-500" />
                <span>{initialSettings.community_name}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md">
                Torneos de Wild Rift Chile (1v1 a 5v5) · Más que una comunidad,
                somos una familia. Espacio abierto para patrocinadores.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={initialSettings.community_tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition"
              >
                TikTok Comunidad (@vipersnxs)
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {initialSettings.community_whatsapp_url && (
                <a
                  href={initialSettings.community_whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Comunidad
                </a>
              )}
              <a
                href={initialSettings.discord_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
              >
                Unirse al Discord
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-slate-300/60 dark:border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {initialSettings.community_name} ·
              Organizado con ♥ en Chile.
            </p>
            {links.isExternalCrossSite ? (
              <a
                href={links.studioUrl}
                className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline transition"
              >
                Estudio Creativo: {initialSettings.site_title} →
              </a>
            ) : (
              <Link
                href={links.studioUrl}
                className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline transition"
              >
                Estudio Creativo: {initialSettings.site_title} →
              </Link>
            )}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      className={`relative z-10 border-t backdrop-blur-md ${
        isCoaching
          ? "border-[#8C6239]/20 bg-[#EAE0D0]/92 text-[#2C241B] dark:border-[#C8AD8D]/20 dark:bg-[#16120E]/92 dark:text-[#F4EDE2]"
          : "border-[#43389C]/15 bg-[#EFECE3]/92 text-[#141224] dark:border-indigo-500/20 dark:bg-[#0B0A1A]/92 dark:text-[#EEF0FF]"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 font-bold text-lg">
              <BrandLogo size="sm" />
              <span>{initialSettings.site_title}</span>
            </div>
            <p className="mt-2 text-sm text-[#141224]/75 dark:text-[#EEF0FF]/70 max-w-md">
              {initialSettings.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {initialSettings.instagram_url && (
              <a
                href={initialSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#43389C]/25 bg-white/80 px-4 py-2 text-sm font-medium text-[#43389C] hover:bg-[#43389C] hover:text-white transition dark:border-indigo-400/30 dark:bg-[#141229] dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
              >
                Instagram @_ndsloo_
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {initialSettings.personal_tiktok_url && (
              <a
                href={initialSettings.personal_tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#43389C]/25 bg-white/80 px-4 py-2 text-sm font-medium text-[#43389C] hover:bg-[#43389C] hover:text-white transition dark:border-indigo-400/30 dark:bg-[#141229] dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
              >
                TikTok Personal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={initialSettings.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141224]/20 px-3.5 py-2 text-sm font-medium hover:border-[#43389C] hover:text-[#43389C] transition dark:border-white/20 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
            >
              LinkedIn
            </a>
            <a
              href={initialSettings.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141224]/20 px-3.5 py-2 text-sm font-medium hover:border-[#43389C] hover:text-[#43389C] transition dark:border-white/20 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
            >
              GitHub
            </a>
            <a
              href={`mailto:${initialSettings.contact_email}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#43389C] px-4 py-2 text-sm font-medium text-[#FAF8F3] hover:bg-[#362C80] transition dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400"
            >
              <Mail className="h-3.5 w-3.5" />
              Correo
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[#43389C]/15 pt-6 text-xs text-[#141224]/65 dark:border-white/10 dark:text-[#EEF0FF]/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {initialSettings.site_title} ·
            Santiago, Chile · Contacto privado sin exposición de teléfono
            personal.
          </p>
          {links.isExternalCrossSite ? (
            <a
              href={links.wildRiftUrl}
              className="font-medium text-[#43389C] hover:underline dark:text-indigo-300"
            >
              Comunidad Wild Rift: {initialSettings.community_name} →
            </a>
          ) : (
            <Link
              href={links.wildRiftUrl}
              className="font-medium text-[#43389C] hover:underline dark:text-indigo-300"
            >
              Comunidad Wild Rift: {initialSettings.community_name} →
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
