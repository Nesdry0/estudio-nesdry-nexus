export const STUDIO_HOST =
  process.env.NEXT_PUBLIC_STUDIO_HOST?.trim() || "nesdryosorio.dev";
export const WILDRIFT_HOST =
  process.env.NEXT_PUBLIC_WILDRIFT_HOST?.trim() || "torneoswildrift.nesdryosorio.dev";
export const ADMIN_HOST =
  process.env.NEXT_PUBLIC_ADMIN_HOST?.trim() || "admin.nesdryosorio.dev";

export interface SiteHostInfo {
  host: string;
  isLocalOrPreview: boolean;
  isAdminHost: boolean;
  isWildRiftHost: boolean;
  isStudioHost: boolean;
}

export function normalizeHost(rawHost?: string | null): string {
  return String(rawHost || "")
    .trim()
    .toLowerCase()
    .split(",")[0]
    .trim()
    .replace(/:\d+$/, "");
}

export function detectSiteHost(rawHost?: string | null): SiteHostInfo {
  const host = normalizeHost(rawHost);
  const isLocalOrPreview =
    !host ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.startsWith("192.168.") ||
    host.endsWith(".vercel.app");

  const isAdminHost = host.startsWith("admin.");
  const isWildRiftHost =
    host.startsWith("wildrift.") ||
    host.startsWith("torneoswildrift.") ||
    host.startsWith("vipers.") ||
    host.includes("torneoswildrift.");

  const isStudioHost = !isLocalOrPreview && !isAdminHost && !isWildRiftHost;

  return {
    host,
    isLocalOrPreview,
    isAdminHost,
    isWildRiftHost,
    isStudioHost,
  };
}

export function getSiteLinks(rawHost?: string | null) {
  const info = detectSiteHost(rawHost);
  if (info.isLocalOrPreview) {
    return {
      studioUrl: "/",
      wildRiftUrl: "/wild-rift?espacio=arena",
      adminUrl: "/admin",
      wildRiftHomePath: "/wild-rift?espacio=arena",
      wildRiftSpacePrefix: "/wild-rift?espacio=",
      isExternalCrossSite: false,
    };
  }

  return {
    studioUrl: `https://${STUDIO_HOST}`,
    wildRiftUrl: `https://${WILDRIFT_HOST}`,
    adminUrl: `https://${ADMIN_HOST}`,
    wildRiftHomePath: "/?espacio=arena",
    wildRiftSpacePrefix: "/?espacio=",
    isExternalCrossSite: true,
  };
}
