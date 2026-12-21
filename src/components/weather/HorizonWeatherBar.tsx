"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { OWNER_PROFILE } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { scrollMotion } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "./WeatherLink";

const HORIZON_NODES = [
  {
    href: "/",
    label: "4 Mùa",
    season: "spring-rain" as const,
    match: (p: string) =>
      p === "/" ||
      p === "" ||
      p === "/seasons-portfolio" ||
      p === "/seasons-portfolio/",
  },
  {
    href: "/projects",
    label: "Hành lang · 07",
    season: "summer-clouds" as const,
    match: (p: string) =>
      p.startsWith("/projects") || p.startsWith("/seasons-portfolio/projects"),
  },
  {
    href: "/reflection",
    label: "Bình minh",
    season: "dawn-rainbow" as const,
    match: (p: string) =>
      p.startsWith("/reflection") ||
      p.startsWith("/seasons-portfolio/reflection"),
  },
];

/**
 * Top Horizon Weather Bar with live 60fps integrated scroll progress hairline
 */
export function HorizonWeatherBar() {
  const pathname = usePathname() || "/";
  const activeSeason = useWeatherStore((s) => s.activeSeason);
  const seasonProgress = useWeatherStore((s) => s.seasonProgress);
  const theme = SEASON_THEMES[activeSeason];
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const isProjectsDeck =
      pathname === "/projects" ||
      pathname === "/projects/" ||
      pathname === "/seasons-portfolio/projects" ||
      pathname === "/seasons-portfolio/projects/";

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!progressBarRef.current) return;
      if (isProjectsDeck) {
        const pct = Math.max(0, Math.min(1, useWeatherStore.getState().seasonProgress));
        progressBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
        return;
      }
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const nativeRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const ratio = scrollMotion.lenis ? scrollMotion.progress : nativeRatio;
      progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio)).toFixed(4)})`;
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, seasonProgress]);

  return (
    <nav
      aria-label="Đường Chân Trời Thời Tiết"
      className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4"
    >
      <div
        className="pointer-events-auto relative flex items-center gap-2 overflow-hidden rounded-full border px-2.5 py-1.5 shadow-[0_14px_40px_rgba(8,16,26,0.28)] backdrop-blur-xl transition-colors duration-500 sm:gap-4 sm:px-4"
        style={{
          backgroundColor: theme.isDark
            ? "rgba(10, 18, 28, 0.80)"
            : "rgba(255, 252, 248, 0.84)",
          borderColor: theme.isDark
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(24, 34, 44, 0.14)",
          color: theme.inkHex,
        }}
      >
        {/* Compact USSH Seal */}
        <WeatherLink
          href="/"
          targetSeason="spring-rain"
          title={`${OWNER_PROFILE.fullName} · ${OWNER_PROFILE.university}`}
          className="season-focus flex shrink-0 items-center gap-2 pr-1"
        >
          <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full border border-black/15 bg-white p-[1px]">
            <Image
              src={withBasePath("/images/logo-ussh.png")}
              alt="VNU-USSH"
              fill
              sizes="28px"
              className="object-contain p-[0.5px]"
            />
          </span>
          <span className="font-display hidden text-[12.5px] font-medium md:inline">
            {OWNER_PROFILE.fullName}
          </span>
        </WeatherLink>

        <span
          aria-hidden="true"
          className="h-3.5 w-px opacity-25"
          style={{ backgroundColor: theme.inkHex }}
        />

        {/* 3 Horizon Stops */}
        <div className="relative flex items-center gap-1 sm:gap-2">
          {HORIZON_NODES.map((node) => {
            const isActive = node.match(pathname);
            return (
              <WeatherLink
                key={node.href}
                href={node.href}
                targetSeason={node.season}
                aria-current={isActive ? "page" : undefined}
                className="season-focus relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-telemetry text-[9.5px] transition-all duration-300 sm:px-3 sm:text-[10px]"
                style={{
                  backgroundColor: isActive ? theme.accentSoftCss : "transparent",
                  color: isActive ? theme.accentHex : theme.inkHex,
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: isActive
                      ? theme.accentHex
                      : theme.inkMutedHex,
                  }}
                />
                <span>{node.label}</span>
              </WeatherLink>
            );
          })}
        </div>

        <span
          aria-hidden="true"
          className="hidden h-3.5 w-px opacity-25 sm:block"
          style={{ backgroundColor: theme.inkHex }}
        />

        {/* Live Compact Temperature & Season */}
        <div className="hidden items-center gap-1.5 pr-1 font-telemetry text-[9.5px] sm:flex">
          <span style={{ color: theme.accentHex }} className="font-semibold">
            {theme.temperatureLabel}
          </span>
          <span style={{ color: theme.inkMutedHex }}>· {theme.labelVi}</span>
        </div>

        {/* Live 60fps Bottom Hairline Scroll Progress Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] overflow-hidden rounded-full bg-current/10"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform"
            style={{
              transform: "scaleX(0)",
              backgroundColor: theme.accentHex,
            }}
          />
        </div>
      </div>
    </nav>
  );
}
