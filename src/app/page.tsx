import HomeClient from "@/components/HomeClient";
import { getPortfolioItems, getPublicSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, portfolioItems] = await Promise.all([
    getPublicSettings(),
    getPortfolioItems(),
  ]);
  return <HomeClient settings={settings} portfolioItems={portfolioItems} />;
}
