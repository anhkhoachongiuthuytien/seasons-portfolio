"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type ProjectEntry } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { WeatherLink } from "./WeatherLink";

interface HoverImageRevealListProps {
  projects: ProjectEntry[];
}

/**
 * Faithful React + GSAP port of `codrops/ImageRevealHover` (HoverImgFx1)
 * Clean frameless typographic index rows — hovering any row triggers an
 * opposite-direction shutter-wipe (`inner: -100% -> 0%`, `img: +100% -> 0%`)
 * inside a velocity-tilted floating artwork plate that follows the cursor!
 */
export function HoverImageRevealList({ projects }: HoverImageRevealListProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);

  const posRef = useRef({
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    rot: 0,
    lastX: 0,
  });

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const p = posRef.current;
      const vx = p.tx - p.x;
      p.x += vx * 0.14;
      p.y += (p.ty - p.y) * 0.14;
      const targetRot = Math.max(-9, Math.min(9, vx * 0.12));
      p.rot += (targetRot - p.rot) * 0.14;

      if (floatRef.current) {
        floatRef.current.style.transform = `translate3d(${(p.x + 26).toFixed(1)}px, ${(p.y - 110).toFixed(1)}px, 0) rotate(${p.rot.toFixed(2)}deg)`;
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleEnter = (idx: number, e: React.MouseEvent) => {
    setHoveredIdx(idx);
    posRef.current.tx = e.clientX;
    posRef.current.ty = e.clientY;
    if (posRef.current.x === 0 && posRef.current.y === 0) {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!innerRef.current || !imgWrapRef.current) return;

    gsap.killTweensOf([innerRef.current, imgWrapRef.current]);
    gsap
      .timeline()
      .fromTo(
        innerRef.current,
        { xPercent: -102 },
        { xPercent: 0, duration: 0.42, ease: "power3.out" },
        0
      )
      .fromTo(
        imgWrapRef.current,
        { xPercent: 102, scale: 1.16 },
        { xPercent: 0, scale: 1, duration: 0.42, ease: "power3.out" },
        0
      );
  };

  const handleMove = (e: React.MouseEvent) => {
    posRef.current.tx = e.clientX;
    posRef.current.ty = e.clientY;
  };

  const handleLeaveList = () => {
    setHoveredIdx(null);
  };

  const hoveredProject =
    hoveredIdx !== null ? projects[hoveredIdx] ?? null : null;
  const hoveredTheme = hoveredProject
    ? SEASON_THEMES[hoveredProject.seasonId]
    : null;

  return (
    <div
      onMouseLeave={handleLeaveList}
      className="relative w-full"
    >
      {/* Floating Cursor-Following Shutter-Wipe Artwork Preview (Desktop) */}
      <div
        ref={floatRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden h-[220px] w-[320px] overflow-hidden rounded-xl shadow-[0_28px_72px_rgba(0,0,0,0.68)] transition-opacity duration-300 lg:block ${
          hoveredProject ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          ref={innerRef}
          className="relative h-full w-full overflow-hidden rounded-xl border border-white/25 bg-[#0A101A]"
        >
          <div ref={imgWrapRef} className="relative h-full w-full">
            {hoveredProject && (
              <Image
                src={hoveredProject.projectImage}
                alt={hoveredProject.title}
                fill
                sizes="340px"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
            {hoveredProject && hoveredTheme && (
              <div className="absolute right-3.5 bottom-3 left-3.5 flex items-center justify-between font-telemetry text-[9px] text-white/95">
                <span style={{ color: hoveredTheme.accentHex }}>
                  {hoveredProject.code} · {hoveredTheme.labelVi}
                </span>
                <span>{hoveredTheme.temperatureLabel}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Minimalist Frameless Typographic Index Rows */}
      <div className="divide-y divide-white/12 border-t border-b border-white/12">
        {projects.map((proj, idx) => {
          const st = SEASON_THEMES[proj.seasonId];
          const isActive = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isActive;

          return (
            <WeatherLink
              key={proj.slug}
              href={`/projects/${proj.slug}`}
              targetSeason={proj.seasonId}
              onMouseEnter={(e) => handleEnter(idx, e)}
              onMouseMove={handleMove}
              className={`season-focus group grid grid-cols-1 items-baseline gap-3 py-6 transition-all duration-400 md:grid-cols-12 md:gap-6 md:py-7 ${
                isDimmed ? "opacity-40" : "opacity-100"
              }`}
            >
              {/* Col 1: Code & Season */}
              <div className="flex items-center gap-3 md:col-span-3">
                <span
                  className="h-2 w-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
                  style={{ backgroundColor: st.accentHex }}
                />
                <span className="font-telemetry text-[10px] text-white/75">
                  {proj.code} · {st.labelVi}
                </span>
              </div>

              {/* Col 2: Project Title */}
              <div className="md:col-span-4">
                <h3 className="font-poetic text-[clamp(1.35rem,2vw,1.75rem)] font-medium italic leading-snug text-white transition-transform duration-400 group-hover:translate-x-2">
                  {proj.title}
                </h3>
              </div>

              {/* Col 3: Distilled Lesson */}
              <div className="md:col-span-4">
                <p className="text-[13.5px] leading-relaxed text-white/68 transition-colors duration-300 group-hover:text-white/92">
                  “{proj.lesson}”
                </p>
              </div>

              {/* Col 4: Arrow */}
              <div className="hidden text-right font-telemetry text-[10px] text-white/60 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white md:col-span-1 md:block">
                Mở →
              </div>
            </WeatherLink>
          );
        })}
      </div>
    </div>
  );
}
