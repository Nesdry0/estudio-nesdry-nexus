# Estudio Creativo Nesdry Osorio + The OG Nexus Vipers (Wild Rift Chile)

Web dinámica multifaceta construida con **Next.js (App Router)**, **Tailwind CSS**, **Supabase**, **Google Gemini API (`@google/genai`)**, **Resend** y **Discord Webhooks**, diseñada para funcionar a **\$0/mes** en Vercel con dominio `.name` (y migrable a `.cl` o `.com` en minutos).

## Qué incluye
- **Estudio Creativo (`/`)**: Diseño editorial cálido en crema + morado azulado (`#43389C`), servicios de Logotipos, UX/UI en Figma, Edición de Video y Campañas, portafolio y **Cotizador Interactivo CLP/USD**.
- **The OG Nexus Vipers (`/wild-rift`)**: Estética esports oscura con logo comunitario, enlaces a Discord y `@vipersnxs`, torneos dinámicos (**1v1, 2v2, 3v3, 4v4 y 5v5**), pagos vía **Transferencia Chile** y **AstroPay**, subida de comprobantes, clips de TikTok, vitrina de **3 camisetas Viper** (incluyendo la edición Azul Marino limpia para futuros sponsors) y Salón de Fundadores *The Originals*.
- **Sobre mí & CV Editable (`/sobre-mi`)**: Historia humana + currículum dinámico editable desde `/admin` (sin número telefónico público).
- **Coaching (`/coaching`)**: Oculto por defecto (`coaching_enabled = false`) y activable en 1 clic desde `/admin`.
- **Asistente IA + Soporte**: Bot flotante contextual en Servicios, Wild Rift y Soporte.
- **Panel Admin (`/admin`)**: Gestión de torneos, aprobación de comprobantes con correo automático, clips, cotizaciones, tickets, CV y configuración.

## Cómo probar en local
```bash
npm install
npm run dev
```
Abre `http://localhost:3000`. Sin configurar Supabase funciona inmediatamente usando almacenamiento local (`.local-data.json`). Para entrar al panel en local visita `/admin` (define tus claves en `.env.local`, ver `.env.example`).

## Cómo publicar gratis en Vercel + Supabase + tu dominio `.name`
1. **Supabase:** Crea un proyecto gratis, ve al **SQL Editor** y ejecuta el contenido completo de `supabase/schema.sql`. Copia `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
2. **Gemini API:** Genera una API key gratuita en Google AI Studio (`GEMINI_API_KEY`).
3. **Resend + Discord:** Crea una clave en Resend (`RESEND_API_KEY`) para correos de confirmación y un Webhook en un canal privado de tu Discord (`DISCORD_WEBHOOK_URL`).
4. **GitHub + Vercel:** Sube este proyecto a un repositorio en tu GitHub, impórtalo en Vercel (gratis), pega las variables de `.env.example` en **Settings → Environment Variables** y agrega tu dominio `.name` en **Settings → Domains**.
