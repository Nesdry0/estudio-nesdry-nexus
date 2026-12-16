import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { STUDIO_HOST, detectSiteHost } from "@/lib/domains";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const h = await headers();
  const rawHost = h.get("x-site-host") || h.get("x-forwarded-host") || h.get("host") || "";
  const info = detectSiteHost(rawHost);

  if (info.isAdminHost) {
    return [];
  }

  const base = info.host
    ? `https://${info.host}`
    : process.env.NEXT_PUBLIC_SITE_URL?.trim() || `https://${STUDIO_HOST}`;
  const now = new Date();

  if (info.isWildRiftHost) {
    return [
      {
        url: `${base}/`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 1,
      },
      {
        url: `${base}/cuenta`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      },
    ];
  }

  return [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/sobre-mi`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...(info.isLocalOrPreview
      ? [
          {
            url: `${base}/wild-rift`,
            lastModified: now,
            changeFrequency: "daily" as const,
            priority: 0.9,
          },
        ]
      : []),
  ];
}
