import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";
import { ThemeProvider } from "@/components/ThemeProvider";
import { detectSiteHost } from "@/lib/domains";
import { getPublicSettings } from "@/lib/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const siteHost =
    h.get("x-site-host") || h.get("x-forwarded-host") || h.get("host") || "";
  const info = detectSiteHost(siteHost);

  if (info.isAdminHost) {
    return {
      title: "Consola Privada · Nesdry Osorio",
      description: "Espacio administrativo privado.",
      robots: { index: false, follow: false },
    };
  }

  if (info.isWildRiftHost) {
    return {
      title: "Torneos de Wild Rift Chile (1v1 a 5v5) | The OG Nexus Vipers",
      description:
        "Comunidad chilena de Wild Rift y torneos oficiales 1v1 a 5v5 con formato profesional Fearless Draft BO3/BO5, selector de campeón y sorteos.",
    };
  }

  return {
    title: "Nesdry Osorio · Estudio Creativo, IA, Programación & Contabilidad",
    description:
      "Servicios digitales creativos (Logotipos, UX/UI en Figma, Edición de Video y Campañas), automatización con IA, programación a medida y servicios contables.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, h] = await Promise.all([getPublicSettings(), headers()]);
  const siteHost =
    h.get("x-site-host") || h.get("x-forwarded-host") || h.get("host") || "";

  return (
    <html
      lang="es"
      className={`h-full antialiased ${cormorant.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Navbar initialSettings={settings} initialHost={siteHost} />
          <main className="flex-1">{children}</main>
          <Footer initialSettings={settings} initialHost={siteHost} />
          <AIAssistant initialHost={siteHost} initialSettings={settings} />
        </ThemeProvider>
      </body>
    </html>
  );
}
