import {
  Briefcase,
  Code2,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  Mail,
  Sparkles,
} from "lucide-react";
import AnimatedBackdrop from "@/components/AnimatedBackdrop";
import BrandLogo from "@/components/BrandLogo";
import Tilt3DCard from "@/components/Tilt3DCard";
import { getCvItems, getPublicSettings } from "@/lib/store";
import { CvCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const SECTION_META: Array<{
  category: CvCategory;
  title: string;
  icon: React.ReactNode;
}> = [
  {
    category: "experience",
    title: "Experiencia & Práctica Profesional",
    icon: <Briefcase className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />,
  },
  {
    category: "education",
    title: "Formación Académica",
    icon: (
      <GraduationCap className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />
    ),
  },
  {
    category: "project",
    title: "Proyectos Adicionales",
    icon: <Code2 className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />,
  },
  {
    category: "skill",
    title: "Habilidades Técnicas, Creativas y Contables",
    icon: <Sparkles className="h-5 w-5 text-[#43389C] dark:text-indigo-400" />,
  },
];

export default async function SobreMiPage() {
  const [settings, cvItems] = await Promise.all([
    getPublicSettings(),
    getCvItems(),
  ]);

  return (
    <div className="paper-grain relative min-h-screen overflow-hidden py-12 sm:py-16">
      <AnimatedBackdrop variant="editorial" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-12">
        <section className="rounded-[2rem] border border-[#43389C]/25 bg-white/90 p-7 shadow-sm backdrop-blur-sm dark:border-indigo-500/25 dark:bg-[#110F24]/95 sm:p-12">
          <div className="flex flex-wrap items-center gap-5">
            <BrandLogo size="lg" />
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF0FF] px-3.5 py-1 text-xs font-bold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-300">
                <HeartHandshake className="h-4 w-4" />
                Sobre mí
              </div>
              <h1 className="font-editorial mt-3 text-4xl font-bold text-[#141224] dark:text-white sm:text-5xl">
                Nesdry Osorio Ojeda
              </h1>
              <p className="mt-1 text-sm font-semibold text-[#43389C] dark:text-indigo-300">
                Analista Programadora (en Práctica Profesional) · Próximamente
                Ingeniera en Informática · Técnica en Contabilidad
              </p>
            </div>
          </div>

          <p className="mt-6 text-base leading-relaxed text-[#141224]/80 dark:text-slate-300">
            Creo profundamente que la tecnología y el diseño solo cobran sentido
            cuando están al servicio de las personas. Actualmente realizo mi{" "}
            <strong>Práctica Profesional</strong> como Analista Programadora y
            me preparo para ser <strong>Ingeniera en Informática</strong>:
            desarrollo programas a medida y conecto inteligencias artificiales
            con Facebook, Instagram, WhatsApp y páginas web para potenciar
            ventas y compras. Como <strong>Técnica en Contabilidad</strong>{" "}
            también ofrezco servicios contables (conciliaciones, control de
            ingresos y orden financiero), sumando mi lado creativo con{" "}
            <strong>Canva, Figma e IA generativa</strong> y mi camino de
            transformación personal.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`mailto:${settings.contact_email}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#43389C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#352C7D] transition dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Mail className="h-4 w-4" />
              {settings.contact_email}
            </a>
            <a
              href={settings.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#43389C]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#43389C] hover:bg-[#EEF0FF] transition dark:border-indigo-400/35 dark:bg-[#1B173D] dark:text-indigo-300"
            >
              LinkedIn
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141224]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#141224] hover:border-[#43389C] transition dark:border-white/20 dark:bg-[#0A0918] dark:text-white"
            >
              GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 text-xs text-[#141224]/55 dark:text-slate-400">
            Santiago, Chile · Para proteger mi privacidad, el contacto inicial es
            por correo o redes oficiales (sin número telefónico público).
          </p>
        </section>

        <div className="space-y-10">
          {SECTION_META.map((section) => {
            const items = cvItems.filter((c) => c.category === section.category);
            if (items.length === 0) return null;
            return (
              <section key={section.category}>
                <div className="flex items-center gap-2.5 border-b border-[#43389C]/20 pb-3 dark:border-indigo-500/25">
                  {section.icon}
                  <h2 className="font-editorial text-2xl font-bold text-[#141224] dark:text-white sm:text-3xl">
                    {section.title}
                  </h2>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {items.map((item) => (
                    <Tilt3DCard
                      key={item.id}
                      glowColor="rgba(99, 102, 241, 0.22)"
                      className="rounded-2xl border border-[#43389C]/15 bg-white/90 p-5 shadow-sm dark:border-indigo-500/25 dark:bg-[#110F24]"
                    >
                      <article>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-[#141224] dark:text-white">
                              {item.title}
                            </h3>
                            <p className="text-xs font-semibold text-[#43389C] dark:text-indigo-300">
                              {item.organization}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#43389C] dark:bg-indigo-500/20 dark:text-indigo-200">
                            {item.period}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-[#141224]/75 dark:text-slate-300">
                          {item.description}
                        </p>
                        {item.tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-[#43389C]/20 bg-[#FAF8F3] px-2.5 py-0.5 text-[11px] font-medium text-[#141224]/80 dark:border-white/15 dark:bg-[#0A0918] dark:text-slate-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    </Tilt3DCard>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
