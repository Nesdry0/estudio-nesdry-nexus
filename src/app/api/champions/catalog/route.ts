import { NextResponse } from "next/server";
import { WILD_RIFT_CHAMPIONS } from "@/lib/default-data";
import { WildRiftChampion } from "@/lib/types";

interface DDragonChampRaw {
  id: string;
  name: string;
  title: string;
  tags: string[];
}

const TAG_TO_ROLE: Record<string, { role: string; accent: string }> = {
  Fighter: { role: "Top / Barón", accent: "#EF4444" },
  Tank: { role: "Top / Barón", accent: "#14B8A6" },
  Assassin: { role: "Jungla", accent: "#A855F7" },
  Mage: { role: "Mid", accent: "#6366F1" },
  Marksman: { role: "ADC / Dragón", accent: "#38BDF8" },
  Support: { role: "Soporte", accent: "#10B981" },
};

let cachedCatalog: {
  champions: WildRiftChampion[];
  version: string;
  expiresAt: number;
} | null = null;

export async function GET() {
  if (cachedCatalog && cachedCatalog.expiresAt > Date.now()) {
    return NextResponse.json({
      source: "riot-ddragon-cache",
      version: cachedCatalog.version,
      champions: cachedCatalog.champions,
    });
  }

  try {
    const versionsRes = await fetch(
      "https://ddragon.leagueoflegends.com/api/versions.json",
      { next: { revalidate: 3600 } }
    );
    if (!versionsRes.ok) throw new Error("versions failed");
    const versions = (await versionsRes.json()) as string[];
    const latest = versions[0] || "14.24.1";

    const champsRes = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${latest}/data/es_MX/champion.json`,
      { next: { revalidate: 3600 } }
    );
    if (!champsRes.ok) throw new Error("champions failed");
    const json = (await champsRes.json()) as {
      data: Record<string, DDragonChampRaw>;
    };

    const quoteMap = new Map(
      WILD_RIFT_CHAMPIONS.map((c) => [c.id.toLowerCase(), c.quote])
    );

    const champions: WildRiftChampion[] = Object.values(json.data)
      .map((raw) => {
        const primaryTag = raw.tags[0] || "Mage";
        const mapped = TAG_TO_ROLE[primaryTag] ?? TAG_TO_ROLE.Mage;
        return {
          id: raw.id,
          name: raw.name,
          title: raw.title,
          role: mapped.role,
          accent: mapped.accent,
          quote:
            quoteMap.get(raw.id.toLowerCase()) ||
            `Listo para dominar la Grieta con ${raw.name}.`,
          avatarUrl: `https://ddragon.leagueoflegends.com/cdn/${latest}/img/champion/${raw.id}.png`,
          splashUrl: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${raw.id}_0.jpg`,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "es"));

    cachedCatalog = {
      champions,
      version: latest,
      expiresAt: Date.now() + 60 * 60 * 1000,
    };

    return NextResponse.json({
      source: "riot-ddragon-live",
      version: latest,
      champions,
    });
  } catch {
    return NextResponse.json({
      source: "local-fallback",
      version: "fallback",
      champions: WILD_RIFT_CHAMPIONS,
    });
  }
}
