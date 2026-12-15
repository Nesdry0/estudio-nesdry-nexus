import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getPublicSettings } from "@/lib/store";

export const metadata: Metadata = {
  title: "Nesdry Osorio · Estudio Creativo & The OG Nexus Vipers",
  description:
    "Servicios digitales creativos (Logotipos, UX/UI en Figma, Edición de Video y Campañas), automatización con IA, programación a medida, servicios contables y comunidad The OG Nexus Vipers (Wild Rift Chile).",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSettings();

  return (
    <html lang="es" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Navbar initialSettings={settings} />
          <main className="flex-1">{children}</main>
          <Footer initialSettings={settings} />
          <AIAssistant />
        </ThemeProvider>
      </body>
    </html>
  );
}
