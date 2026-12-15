import type { Metadata } from "next";
import CoachingClient from "@/components/CoachingClient";
import { getPublicSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Coaching, Concentración & Paz Interior | Nesdry Osorio",
  description:
    "Espacio de acompañamiento, claridad mental, respiración consciente y propósito en tonos tierra.",
};

export default async function CoachingPage() {
  const settings = await getPublicSettings();
  return <CoachingClient settings={settings} />;
}
