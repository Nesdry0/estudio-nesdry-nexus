import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { STUDIO_HOST, detectSiteHost } from "@/lib/domains";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers();
  const rawHost = h.get("x-site-host") || h.get("x-forwarded-host") || h.get("host") || "";
  const info = detectSiteHost(rawHost);

  if (info.isAdminHost) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const base = info.host
    ? `https://${info.host}`
    : process.env.NEXT_PUBLIC_SITE_URL?.trim() || `https://${STUDIO_HOST}`;

  if (info.isWildRiftHost) {
    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/"],
          disallow: ["/admin", "/pago/", "/wild-rift/pago/", "/api/"],
        },
      ],
      sitemap: `${base}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: info.isLocalOrPreview ? ["/", "/sobre-mi", "/wild-rift"] : ["/", "/sobre-mi"],
        disallow: ["/admin", "/wild-rift/pago/", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
