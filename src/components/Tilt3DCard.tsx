"use client";

import { useState } from "react";

export default function Tilt3DCard({
  children,
  className = "",
  glowColor = "rgba(67, 56, 156, 0.18)",
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const [style, setStyle] = useState({
    transform: "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
    spotX: 50,
    spotY: 50,
    active: false,
  });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (
      typeof window !== "undefined" &&
      (window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches)
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 10;
    const rotateX = (0.5 - y) * 10;

    setStyle({
      transform: `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`,
      spotX: Math.round(x * 100),
      spotY: Math.round(y * 100),
      active: true,
    });
  }

  function handleLeave() {
    if (!style.active) return;
    setStyle({
      transform: "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
      spotX: 50,
      spotY: 50,
      active: false,
    });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform: style.transform }}
      className={`relative transition-transform duration-200 ease-out md:will-change-transform ${className}`}
    >
      {/* Brillo especular 3D siguiendo al cursor (solo desktop) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: style.active ? 1 : 0,
          background: `radial-gradient(circle at ${style.spotX}% ${style.spotY}%, ${glowColor}, transparent 60%)`,
        }}
      />
      {children}
    </div>
  );
}
