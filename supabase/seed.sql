-- ============================================================
-- Seed inicial idempotente para Supabase (ejecutar después de schema.sql)
-- Deja 0 torneos activos para que solo publiques los reales desde /admin
-- ============================================================

-- 1. Configuración inicial (sin datos bancarios privados; ingrésalos en /admin)
insert into public.site_settings (
  id,
  site_title,
  tagline,
  coaching_enabled,
  instagram_url,
  personal_tiktok_url,
  community_name,
  community_tiktok_url,
  community_whatsapp_url,
  discord_url,
  github_url,
  linkedin_url,
  contact_email,
  chile_bank_info,
  astropay_info,
  founders_story,
  leader_name,
  admin1_name,
  admin1_ig_url,
  admin1_tiktok_url,
  admin2_name,
  admin2_ig_url,
  admin2_tiktok_url
) values (
  'main',
  'Nesdry Osorio',
  'Analista Programadora (en Práctica Profesional) · Próximamente Ingeniera en Informática · Técnica en Contabilidad',
  false,
  'https://www.instagram.com/_ndsloo_/',
  '',
  'The OG Nexus Vipers',
  'https://www.tiktok.com/@vipersnxs',
  'https://chat.whatsapp.com/F5ZFdIQ0Z96IHPCWiJm9mW',
  'https://discord.gg/ZaXkS3835',
  'https://github.com/Nesdry0',
  'https://www.linkedin.com/in/nesdry-osorio-ojeda-980374185/',
  'Nesdry12@gmail.com',
  '',
  '',
  'Creé The OG Nexus Vipers con un sueño claro: construir un espacio sano en Chile donde nadie juegue solo ni aguante toxicidad. Más que una comunidad somos una familia. Este proyecto nació junto a dos grandes amigos —nuestros administradores y moderadores— que me apoyaron desde el primer día y siguen sosteniendo esta casa con pasión y lealtad.',
  'Nesdry · Creadora & Líder',
  'Paolo',
  '',
  '',
  'Stiward',
  '',
  ''
) on conflict (id) do nothing;

-- 2. Clips iniciales de jugadas de la comunidad (@vipersnxs)
insert into public.tiktok_highlights (id, title, player_handle, tiktok_url, tournament_label, created_at) values
  ('00000000-0000-4000-8000-000000000101', 'Pentakill en ranked de la comunidad', '@vipersnxs', 'https://www.tiktok.com/@vipersnxs', 'Jugada de la Comunidad', '2026-12-09T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000102', 'Outplay 1v1 al límite en Mid', '@vipersnxs', 'https://www.tiktok.com/@vipersnxs', 'Jugada de la Comunidad', '2026-12-10T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000103', 'Robo de Barón decisivo de la familia Viper', '@vipersnxs', 'https://www.tiktok.com/@vipersnxs', 'Highlight @vipersnxs', '2026-12-11T12:00:00Z')
on conflict (id) do nothing;

-- 3. Portafolio y Programas iniciales
insert into public.portfolio_items (id, category, title, subtitle, description, image, tags, demo_url, repo_url, created_at) values
  (
    '00000000-0000-4000-8000-000000000201',
    'Programas & Sistemas',
    'BraveNest — Plataforma Anti-Acoso Escolar',
    'Web + App Móvil + Analítica (Ley 20.536)',
    'Acompañada por su mascota el lobito gris animado: recepción anónima, privacidad diferencial, API REST protegida (JWT/bcrypt), métricas en tiempo real y módulo predictivo en Python.',
    '/images/portfolio-bravenest-wolf.jpg',
    array['React 18', 'React Native', 'Node.js', 'MongoDB', 'Python'],
    null,
    'https://github.com/Nesdry0',
    '2026-12-01T12:00:00Z'
  ),
  (
    '00000000-0000-4000-8000-000000000202',
    'Programas & Sistemas',
    'GastroBalance — Gestión Financiera e Inventario',
    'Enfoque contable + programación',
    'Control de costos, punto de equilibrio semanal y distribución automatizada de utilidades conectado a PostgreSQL en Supabase.',
    '/images/hero-3d-studio.jpg',
    array['Python', 'Streamlit', 'PostgreSQL', 'Supabase'],
    null,
    'https://github.com/Nesdry0',
    '2026-12-02T12:00:00Z'
  ),
  (
    '00000000-0000-4000-8000-000000000203',
    'UX/UI & Canva',
    'Arquitectura UX/UI — Estudio Creativo & Portal Gamer',
    'Diseño de flujos en Figma & Canva',
    'Sistema camaleónico que separa audiencias con modo claro/oscuro, cotizador modular, campeón guía en Wild Rift y doble validación privada.',
    '/images/portfolio-ux-ui.jpg',
    array['Figma', 'Canva', 'UX Research', 'Design System'],
    null,
    null,
    '2026-12-03T12:00:00Z'
  ),
  (
    '00000000-0000-4000-8000-000000000204',
    'Branding & IA',
    'The OG Nexus Vipers — Identidad & Camisetas',
    'Dirección visual, Canva & IA Creativa',
    'Colección de camisetas oficiales listas para futuros sponsors más emblemas The Originals creados con dirección de arte e IA.',
    '/images/nexus/jersey-navy-clean.jpg',
    array['Canva', 'IA Creativa', 'Branding', 'Esports'],
    null,
    null,
    '2026-12-04T12:00:00Z'
  ),
  (
    '00000000-0000-4000-8000-000000000205',
    'Branding & IA',
    'Monograma Personal N-en-O · Sello de Poder',
    'Identidad en índigo y dorado champagne',
    'Isotipo geométrico que transmite seguridad, confianza y poder fusionando la N dentro de un anillo continuo, listo para Canva y Figma.',
    '/images/logo-nesdry-no.jpg',
    array['Logotipo', 'Canva', 'Figma', 'IA Creativa'],
    null,
    null,
    '2026-12-05T12:00:00Z'
  )
on conflict (id) do nothing;

-- 4. Bloques de /sobre-mi
insert into public.cv_items (id, category, title, organization, period, description, tags, sort_order) values
  ('00000000-0000-4000-8000-000000000301', 'experience', 'Práctica Profesional — Analista Programadora', 'Actualmente en curso', 'En curso', 'Aplicación práctica de desarrollo de software, APIs, bases de datos e integración de soluciones digitales reales en entorno profesional.', array['Práctica Profesional', 'Desarrollo Web', 'APIs', 'Datos'], 1),
  ('00000000-0000-4000-8000-000000000302', 'experience', 'Encargada de Conciliaciones Bancarias', 'Área Financiera / Administrativa', 'Agosto 2024 – Diciembre 2025', 'Gestión integral de conciliaciones bancarias, registro de ingresos por subvenciones y licencias médicas, control de documentación financiera y cumplimiento estricto de plazos.', array['Conciliaciones', 'Control de Flujos', 'Excel', 'Cumplimiento Normativo'], 2),
  ('00000000-0000-4000-8000-000000000303', 'experience', 'Práctica Profesional – Área Administrativa', 'Gestión Administrativa y Digitalización', 'Marzo – Mayo 2024', 'Digitación, organización de documentos, manejo de bases de datos, digitalización de registros y apoyo continuo en procesos internos.', array['Bases de Datos', 'Digitalización', 'Procesos Internos'], 3),
  ('00000000-0000-4000-8000-000000000304', 'education', 'Analista Programadora · Próximamente Ingeniera en Informática', 'Instituto Profesional INACAP', 'Egresada / En Práctica Profesional', 'Formación en desarrollo Full Stack (Web y Móvil), Bases de Datos Estructuradas y NoSQL, APIs REST, ciberseguridad y metodología ágil SCRUM. Próximo paso: Ingeniería en Informática.', array['Full Stack', 'Ingeniería en Informática', 'SCRUM', 'Ciberseguridad'], 4),
  ('00000000-0000-4000-8000-000000000305', 'education', 'Contadora Técnica de Nivel Medio', 'Liceo Juan Antonio Ríos', '2021 – 2023', 'Formación en registros contables, administración financiera, validación de datos y servicios contables para emprendimientos.', array['Contabilidad', 'Servicios Contables', 'Administración Financiera'], 5),
  ('00000000-0000-4000-8000-000000000306', 'skill', 'Desarrollo, IAs Conectadas & Datos', 'Stack Técnico', 'Activo', 'Python (3.9+), SQL, TypeScript, React 18, Next.js, React Native, Express.js, Django, PostgreSQL, Supabase, MongoDB Atlas, y bots/agentes de IA integrados a Facebook, Instagram, WhatsApp y web.', array['Python', 'React / Next.js', 'IAs Multicanal', 'Supabase', 'PostgreSQL'], 6),
  ('00000000-0000-4000-8000-000000000307', 'skill', 'Diseño Creativo, Canva, IA, UX/UI & Contabilidad', 'Enfoque Creativo + Financiero', 'Activo', 'Diseño en Canva (plantillas editables para clientes), diseño UX/UI en Figma, IA creativa/generativa, logotipos, edición de video y campañas; además de servicios contables, conciliaciones bancarias, ciberseguridad básica e inglés B1+.', array['Canva', 'Figma UX/UI', 'IA Creativa', 'Video & Campañas', 'Contabilidad'], 7)
on conflict (id) do nothing;

-- 5. Publicaciones y Sorteo inaugural para /cuenta
insert into public.community_posts (id, title, content, category, author, pinned, created_at) values
  ('00000000-0000-4000-8000-000000000401', '¡Bienvenidos al Portal Oficial de Jugadores Nexus Vipers!', 'Aquí Nesdry, Paolo y Stiward compartiremos los anuncios oficiales, cambios de horarios, sorteos de aspectos/cupos gratis y novedades de nuestra familia en Chile.', 'familia', 'Nesdry, Paolo & Stiward', true, '2026-12-15T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000402', 'Próximamente · Convocatoria Oficial Torneos Fearless BO3 y BO5', 'Pronto anunciaremos la primera fecha oficial 1v1 a 5v5. Crea tu cuenta aquí con tu Riot ID y únete al grupo de WhatsApp y Discord para recibir el aviso apenas abramos inscripciones.', 'torneo', 'Nesdry · Creadora & Líder', false, '2026-12-14T18:00:00Z')
on conflict (id) do nothing;

insert into public.community_giveaways (id, title, prize, description, ends_at, requirements, status, entries, winner, created_at) values
  (
    '00000000-0000-4000-8000-000000000501',
    'Sorteo Inaugural Familia Viper · Cupo Gratis + Aspecto',
    '1 Cupo Gratis en Copa 1v1/2v2 + 1 Aspecto Misterioso Wild Rift',
    'Para celebrar la apertura de nuestra cuenta exclusiva para jugadores de The OG Nexus Vipers, sortearemos este premio entre quienes se inscriban desde su perfil.',
    'Domingo 22:00 hrs (Chile)',
    'Tener tu Riot ID vinculado aquí y pertenecer al Discord o WhatsApp de la comunidad.',
    'open',
    '[]'::jsonb,
    null,
    '2026-12-15T12:30:00Z'
  )
on conflict (id) do nothing;

-- 6. Votos iniciales de campeones
insert into public.champion_votes (champion_name, votes) values
  ('Yasuo', 19),
  ('Jinx', 16),
  ('Akali', 15),
  ('Ahri', 14),
  ('Zed', 13),
  ('Lux', 12),
  ('LeeSin', 11),
  ('Thresh', 9)
on conflict (champion_name) do nothing;
