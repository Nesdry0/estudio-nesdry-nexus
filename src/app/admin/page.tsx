import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboardClient from "@/components/AdminDashboardClient";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getBackgroundVideos,
  getChampionVotes,
  getCommunityGiveaways,
  getCommunityPosts,
  getCvItems,
  getHighlights,
  getPortfolioItems,
  getPublicSettings,
  getQuotes,
  getRegisteredPlayers,
  getRegistrations,
  getSettings,
  getTickets,
  getTournaments,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [session, h] = await Promise.all([getAdminSession(), headers()]);
  const siteHost =
    h.get("x-site-host") || h.get("x-forwarded-host") || h.get("host") || "";
  if (!session) {
    redirect("/admin/login");
  }

  const isOwner = session.role === "owner";

  if (isOwner) {
    const [
      settings,
      tournaments,
      registrations,
      highlights,
      backgroundVideos,
      portfolioItems,
      quotes,
      tickets,
      cvItems,
      posts,
      giveaways,
      players,
      championVotes,
    ] = await Promise.all([
      getSettings(),
      getTournaments(),
      getRegistrations(),
      getHighlights(),
      getBackgroundVideos(),
      getPortfolioItems(),
      getQuotes(),
      getTickets(),
      getCvItems(),
      getCommunityPosts(),
      getCommunityGiveaways(),
      getRegisteredPlayers(true),
      getChampionVotes(),
    ]);

    return (
      <AdminDashboardClient
        adminSession={session}
        initialSettings={settings}
        initialTournaments={tournaments}
        initialRegistrations={registrations}
        initialHighlights={highlights}
        initialBackgroundVideos={backgroundVideos}
        initialPortfolioItems={portfolioItems}
        initialQuotes={quotes}
        initialTickets={tickets}
        initialCvItems={cvItems}
        initialPosts={posts}
        initialGiveaways={giveaways}
        initialPlayers={players}
        initialChampionVotes={championVotes}
        initialHost={siteHost}
      />
    );
  }

  const [
    publicSettings,
    tournaments,
    registrations,
    highlights,
    backgroundVideos,
    allTickets,
    posts,
    giveaways,
    players,
    championVotes,
  ] = await Promise.all([
    getPublicSettings(),
    getTournaments(),
    getRegistrations(),
    getHighlights(),
    getBackgroundVideos(),
    getTickets(),
    getCommunityPosts(),
    getCommunityGiveaways(),
    getRegisteredPlayers(false),
    getChampionVotes(),
  ]);

  const sanitizedSettings = {
    ...publicSettings,
    contact_email: "",
    instagram_url: "",
    personal_tiktok_url: "",
    github_url: "",
    linkedin_url: "",
  };

  const communityTickets = allTickets.filter(
    (t) => t.origin === "wild-rift" || t.origin === "sponsor"
  );

  return (
    <AdminDashboardClient
      adminSession={session}
      initialSettings={sanitizedSettings}
      initialTournaments={tournaments}
      initialRegistrations={registrations}
      initialHighlights={highlights}
      initialBackgroundVideos={backgroundVideos}
      initialPortfolioItems={[]}
      initialQuotes={[]}
      initialTickets={communityTickets}
      initialCvItems={[]}
      initialPosts={posts}
      initialGiveaways={giveaways}
      initialPlayers={players}
      initialChampionVotes={championVotes}
      initialHost={siteHost}
    />
  );
}
