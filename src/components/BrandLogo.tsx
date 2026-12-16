"use client";

import Image from "next/image";

export default function BrandLogo({
  size = "sm",
}: {
  size?: "sm" | "lg";
}) {
  const dims = size === "lg" ? "h-24 w-24 sm:h-28 sm:w-28" : "h-10 w-10";
  const px = size === "lg" ? 112 : 40;

  return (
    <div
      className={`group relative inline-flex ${dims} shrink-0 items-center justify-center transition-transform duration-500 hover:scale-105`}
    >
      {/* Anillo orbital dorado giratorio */}
      <span
        aria-hidden="true"
        className="animate-spin-slow absolute -inset-1 rounded-full border border-dashed border-[#DFC076]/75"
      />
      {/* Halo energético sutil */}
      <span
        aria-hidden="true"
        className="hidden md:block absolute inset-0 rounded-full bg-gradient-to-tr from-[#43389C]/40 to-[#DFC076]/30 blur-sm transition-opacity group-hover:opacity-100 opacity-75"
      />
      {/* Contenedor circular del emblema N-en-O */}
      <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#DFC076]/85 bg-[#0E0B24] shadow-lg">
        <Image
          src="/images/logo-nesdry-no.jpg"
          alt="Monograma N en O - Nesdry Osorio"
          width={px}
          height={px}
          priority
          sizes={`${px}px`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Destello de luz */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-[shimmerSweep_1.1s_ease]"
        />
      </div>
    </div>
  );
}
