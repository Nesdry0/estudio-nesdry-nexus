export type TournamentMode = "1v1" | "2v2" | "3v3" | "4v4" | "5v5";

export type PaymentMethod = "chile_transfer" | "astropay";

export type RegistrationStatus =
  | "pre_registered"
  | "payment_submitted"
  | "approved"
  | "rejected";

export interface SiteSettings {
  id: string;
  site_title: string;
  tagline: string;
  coaching_enabled: boolean;
  instagram_url: string;
  personal_tiktok_url: string;
  community_name: string;
  community_tiktok_url: string;
  community_whatsapp_url: string;
  business_whatsapp_url?: string;
  discord_url: string;
  github_url: string;
  linkedin_url: string;
  contact_email: string;
  chile_bank_info: string;
  astropay_info: string;
  founders_story: string;
  leader_name: string;
  admin1_name: string;
  admin1_ig_url: string;
  admin1_tiktok_url: string;
  admin2_name: string;
  admin2_ig_url: string;
  admin2_tiktok_url: string;
}

export interface Tournament {
  id: string;
  title: string;
  mode: TournamentMode;
  format_badge: string;
  event_date: string;
  max_slots: number;
  fee_clp: number;
  fee_usd: number;
  prize_pool: string;
  rules: string;
  challonge_url: string;
  status: "open" | "in_progress" | "closed";
  approved_count?: number;
  pending_count?: number;
  created_at: string;
}

export interface TournamentPlayer {
  riot_id: string;
  role: string;
  rank?: string;
}

export interface TournamentRegistration {
  id: string;
  tournament_id: string;
  tournament_title?: string;
  payment_token: string;
  team_name: string;
  captain_email: string;
  captain_discord: string;
  captain_phone?: string;
  favorite_champion?: string;
  players: TournamentPlayer[];
  substitute?: TournamentPlayer | null;
  payment_method: PaymentMethod;
  proof_url: string;
  notes?: string;
  payment_authorized?: boolean;
  payment_authorized_at?: string;
  status: RegistrationStatus;
  created_at: string;
}

export interface TikTokHighlight {
  id: string;
  title: string;
  player_handle: string;
  tiktok_url: string;
  tournament_label: string;
  created_at: string;
}

export interface BackgroundVideo {
  id: string;
  title: string;
  video_url: string;
  created_at: string;
}

export type PortfolioCategory =
  | "Programas & Sistemas"
  | "UX/UI & Canva"
  | "Branding & IA";

export interface PortfolioProject {
  id: string;
  category: PortfolioCategory;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string[];
  demo_url?: string;
  repo_url?: string;
  created_at: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  riot_id?: string;
  discord?: string;
  favorite_champion?: string;
  created_at: string;
}

export interface PlayerRosterItem {
  id: string;
  name: string;
  email?: string;
  riot_id: string;
  discord: string;
  favorite_champion: string;
  created_at: string;
}

export type CommunityPostCategory =
  | "anuncio"
  | "torneo"
  | "actualizacion"
  | "familia";

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  category: CommunityPostCategory;
  author: string;
  pinned: boolean;
  created_at: string;
}

export interface GiveawayEntry {
  user_id: string;
  user_name: string;
  riot_id: string;
  discord: string;
  joined_at: string;
}

export interface CommunityGiveaway {
  id: string;
  title: string;
  prize: string;
  description: string;
  ends_at: string;
  requirements: string;
  status: "open" | "closed";
  entries: GiveawayEntry[];
  winner?: GiveawayEntry | null;
  created_at: string;
}

export interface RouletteCandidate {
  id: string;
  name: string;
  riot_id: string;
  discord: string;
  tournaments_count: number;
  approved_tournaments: number;
  tickets_weight: number;
  tier: "activo" | "nuevo";
}

export interface QuoteRequest {
  id: string;
  client_name: string;
  client_email: string;
  service: string;
  scope: string;
  urgency: string;
  currency: "CLP" | "USD";
  estimated_range: string;
  details: string;
  source: "calculator" | "ai_bot";
  status: "new" | "contacted" | "archived";
  created_at: string;
}

export interface SupportTicket {
  id: string;
  origin: "servicios" | "wild-rift" | "general" | "sponsor";
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  created_at: string;
}

export type CvCategory = "experience" | "education" | "project" | "skill";

export interface CvItem {
  id: string;
  category: CvCategory;
  title: string;
  organization: string;
  period: string;
  description: string;
  tags: string[];
  sort_order: number;
}

export interface WildRiftChampion {
  id: string;
  name: string;
  role: string;
  title: string;
  accent: string;
  quote: string;
  avatarUrl: string;
  splashUrl: string;
}

export interface StoreDatabase {
  settings: SiteSettings;
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  highlights: TikTokHighlight[];
  background_videos: BackgroundVideo[];
  portfolio_items: PortfolioProject[];
  users: AppUser[];
  community_posts: CommunityPost[];
  community_giveaways: CommunityGiveaway[];
  champion_votes: Record<string, number>;
  quotes: QuoteRequest[];
  tickets: SupportTicket[];
  cv_items: CvItem[];
}
