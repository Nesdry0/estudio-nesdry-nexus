-- ============================================================
-- Esquema SQL para Supabase (PostgreSQL + Storage + RLS)
-- Proyecto: Estudio Creativo Nesdry Osorio + The OG Nexus Vipers
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. Configuración global del sitio (datos bancarios privados no se exponen en API pública)
create table if not exists public.site_settings (
  id text primary key default 'main',
  site_title text not null default 'Nesdry Osorio',
  tagline text not null default 'Analista Programadora (en Práctica Profesional) · Próximamente Ingeniera en Informática · Técnica en Contabilidad',
  coaching_enabled boolean not null default false,
  instagram_url text not null default 'https://www.instagram.com/_ndsloo_/',
  personal_tiktok_url text not null default '',
  community_name text not null default 'The OG Nexus Vipers',
  community_tiktok_url text not null default 'https://www.tiktok.com/@vipersnxs',
  community_whatsapp_url text not null default 'https://chat.whatsapp.com/F5ZFdIQ0Z96IHPCWiJm9mW',
  discord_url text not null default 'https://discord.gg/ZaXkS3835',
  github_url text not null default 'https://github.com/Nesdry0',
  linkedin_url text not null default 'https://www.linkedin.com/in/nesdry-osorio-ojeda-980374185/',
  contact_email text not null default 'Nesdry12@gmail.com',
  chile_bank_info text not null default '',
  astropay_info text not null default '',
  founders_story text not null default '',
  leader_name text not null default 'Nesdry · Creadora & Líder',
  admin1_name text not null default 'Paolo',
  admin1_ig_url text not null default '',
  admin1_tiktok_url text not null default '',
  admin2_name text not null default 'Stiward',
  admin2_ig_url text not null default '',
  admin2_tiktok_url text not null default '',
  updated_at timestamptz not null default now()
);

-- 2. Torneos de Wild Rift (1v1, 2v2, 3v3, 4v4, 5v5 + reglas profesionales Fearless)
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  mode text not null check (mode in ('1v1', '2v2', '3v3', '4v4', '5v5')),
  format_badge text not null default 'BO3 · Fearless Draft',
  event_date text not null,
  max_slots integer not null default 16,
  fee_clp integer not null default 3000,
  fee_usd numeric(10, 2) not null default 4.00,
  prize_pool text not null default 'Premio por definir según inscritos',
  rules text not null,
  challonge_url text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

-- 3. Inscripciones con Doble Validación (Paso 1 pre-inscripción -> Paso 2 pago privado)
create table if not exists public.tournament_registrations (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  payment_token text unique not null,
  team_name text not null,
  captain_email text not null,
  captain_discord text not null,
  favorite_champion text,
  players jsonb not null default '[]'::jsonb,
  substitute jsonb,
  payment_method text not null check (payment_method in ('chile_transfer', 'astropay')),
  proof_url text not null default '',
  notes text,
  status text not null default 'pre_registered' check (status in ('pre_registered', 'payment_submitted', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 4. Clips de TikTok (Jugadas de la Comunidad)
create table if not exists public.tiktok_highlights (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  player_handle text not null,
  tiktok_url text not null,
  tournament_label text,
  created_at timestamptz not null default now()
);

-- 5. Videos MP4 de fondo para la arena gamer (subidos desde Panel Admin)
create table if not exists public.background_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  video_url text not null,
  created_at timestamptz not null default now()
);

-- 6. Portafolio y Programas dinámicos
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Programas & Sistemas', 'UX/UI & Canva', 'Branding & IA')),
  title text not null,
  subtitle text not null,
  description text not null,
  image text not null default '',
  tags text[] not null default '{}',
  demo_url text,
  repo_url text,
  created_at timestamptz not null default now()
);

-- 7. Cuentas de Clientes y Jugadores (/cuenta)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  riot_id text,
  discord text,
  favorite_champion text,
  created_at timestamptz not null default now()
);

-- 8. Votos de campeón favorito de la comunidad
create table if not exists public.champion_votes (
  champion_name text primary key,
  votes integer not null default 1
);

-- 9. Cotizaciones de servicios creativos y desarrollo (web + Bot IA)
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_email text not null,
  service text not null,
  scope text not null,
  urgency text not null,
  currency text not null check (currency in ('CLP', 'USD')),
  estimated_range text not null,
  details text not null,
  source text not null default 'calculator' check (source in ('calculator', 'ai_bot')),
  status text not null default 'new' check (status in ('new', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);

-- 10. Tickets de soporte (Bot IA + formularios + sponsors)
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  origin text not null check (origin in ('servicios', 'wild-rift', 'general', 'sponsor')),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- 11. Ítems editables de Sobre mí
create table if not exists public.cv_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('experience', 'education', 'project', 'skill')),
  title text not null,
  organization text not null,
  period text not null,
  description text not null,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 12. Publicaciones oficiales de la comunidad (Nesdry, Paolo, Stiward -> Jugadores)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text not null check (category in ('anuncio', 'torneo', 'actualizacion', 'familia')),
  author text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- 13. Sorteos exclusivos de la comunidad
create table if not exists public.community_giveaways (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  prize text not null,
  description text not null,
  ends_at text not null,
  requirements text not null default '',
  status text not null default 'open' check (status in ('open', 'closed')),
  entries jsonb not null default '[]'::jsonb,
  winner jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.site_settings enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_registrations enable row level security;
alter table public.tiktok_highlights enable row level security;
alter table public.background_videos enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.app_users enable row level security;
alter table public.champion_votes enable row level security;
alter table public.quotes enable row level security;
alter table public.support_tickets enable row level security;
alter table public.cv_items enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_giveaways enable row level security;

create policy "Public read tournaments" on public.tournaments for select using (true);
create policy "Public read highlights" on public.tiktok_highlights for select using (true);
create policy "Public read background videos" on public.background_videos for select using (true);
create policy "Public read portfolio" on public.portfolio_items for select using (true);
create policy "Public read champion votes" on public.champion_votes for select using (true);
create policy "Public read cv_items" on public.cv_items for select using (true);
create policy "Public read community_posts" on public.community_posts for select using (true);
create policy "Public read community_giveaways" on public.community_giveaways for select using (true);

-- Buckets de Storage (comprobantes + videos de fondo)
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('background-videos', 'background-videos', true)
on conflict (id) do nothing;

create policy "Public read payment proofs"
  on storage.objects for select
  using (bucket_id = 'payment-proofs');

create policy "Public read background videos"
  on storage.objects for select
  using (bucket_id = 'background-videos');
