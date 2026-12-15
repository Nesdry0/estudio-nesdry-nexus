import { Suspense } from "react";
import type { Metadata } from "next";
import WildRiftClient from "@/components/WildRiftClient";
import {
  getBackgroundVideos,
  getChampionVotes,
  getHighlights,
  getPublicSettings,
  getTournaments,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Torneos de Wild Rift Chile (1v1 a 5v5) | The OG Nexus Vipers",
  description:
    "Participa en los torneos oficiales de Wild Rift Chile con The OG Nexus Vipers: formatos 1v1, 2v2, 3v3, 4v4 y 5v5 bajo reglas profesionales Fearless Draft BO3 y BO5, jugadas de la comunidad y familia Discord.",
  keywords: [
    "torneos de wild rift chile",
    "torneos wild rift chile",
    "comunidad wild rift chile",
    "torneos wild rift latam",
    "the og nexus vipers",
    "wild rift fearless draft chile",
  ],
  openGraph: {
    title: "Torneos de Wild Rift Chile | The OG Nexus Vipers",
    description:
      "Torneos 1v1 a 5v5 en Chile y LATAM con reglamento Fearless BO3/BO5, selector de campeón guía y comunidad en Discord.",
    type: "website",
  },
};

export default async function WildRiftPage() {
  const [settings, tournaments, highlights, backgroundVideos, championVotes] =
    await Promise.all([
      getPublicSettings(),
      getTournaments(),
      getHighlights(),
      getBackgroundVideos(),
      getChampionVotes(),
    ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: settings.community_name,
    sport: "League of Legends: Wild Rift",
    areaServed: "CL",
    description:
      "Comunidad chilena y organizadora de torneos oficiales de Wild Rift 1v1, 2v2, 3v3, 4v4 y 5v5 con formato Fearless Draft.",
    sameAs: [settings.community_tiktok_url, settings.discord_url],
    event: tournaments.map((t) => ({
      "@type": "SportsEvent",
      name: `Torneo Wild Rift Chile: ${t.title}`,
      description: `${t.mode} · ${t.format_badge}`,
      startDate: t.created_at,
      location: {
        "@type": "VirtualLocation",
        url: settings.discord_url,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={<div className="nexus-esports-bg min-h-screen" />}>
        <WildRiftClient
          settings={settings}
          initialTournaments={tournaments}
          highlights={highlights}
          backgroundVideos={backgroundVideos}
          championVotes={championVotes}
        />
      </Suspense>
    </>
  );
}
