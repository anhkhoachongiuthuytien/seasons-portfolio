"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { OWNER_PROFILE } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "./WeatherLink";

const HORIZON_NODES = [
  {
    href: "/",
    label: "4 Mùa",
    season: "spring-rain" as const,
    match: (p: string) => p === "/" || p === "",
  },
  {
    href: "/projects",
    label: "Hành lang · 07",
    season: "summer-clouds" as const,
    match: (p: string) => p.startsWith("/projects"),
  },
  {
    href: "/reflection",
    label: "Bình minh",
    season: "dawn-rainbow" as const,
    match: (p: string) => p.startsWith("/reflection"),
  },
];

/**
 * Signature Navigation: Bottom Horizon Weather Bar
 * (NO traditional top navbar, NO vertical side ruler).
 * Displays a live curved temperature graph + active season telemetry + USSH identity,
 * automatically adapting ink & translucent glass to dark vs daylight seasons!
 */
export function HorizonWeatherBar() {
  const pathname = usePathname() || "/";
  const activeSeason = useWeatherStore((s) => s.activeSeason);
  const theme = SEASON_THEMES[activeSeason];

  return (
    <nav
      aria-label="Đường Chân Trời Thời Tiết"
      className="fixed right-3 bottom-3 left-3 z-40 mx-auto max-w-[1060px] transition-all duration-500 sm:right-6 sm:bottom-4 sm:left-6"
    >
      <div
        className="relative flex items-center justify-between gap-3 rounded-full border px-3.5 py-2 shadow-[0_12px_36px_rgba(12,24,36,0.18)] backdrop-blur-xl transition-colors duration-500 sm:px-5 sm:py-2.5"
        style={{
          backgroundColor: theme.surfaceCss,
          borderColor: theme.borderCss,
          color: theme.inkHex,
        }}
      >
        {/* Left: Compact USSH Seal + Student Name */}
        <WeatherLink
          href="/"
          targetSeason="spring-rain"
          className="season-focus flex min-w-0 shrink items-center gap-2.5"
        >
          <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-black/15 bg-white p-[1px]">
            <Image
              src={withBasePath("/images/logo-ussh.png")}
              alt="VNU-USSH"
              fill
              sizes="32px"
              className="object-contain p-[1px]"
            />
          </span>
          <div className="hidden min-w-0 flex-col leading-tight md:flex">
            <span className="font-display truncate text-[13px] font-semibold">
              {OWNER_PROFILE.fullName}
            </span>
            <span
              className="font-telemetry text-[9px]"
              style={{ color: theme.inkMutedHex }}
            >
              {OWNER_PROFILE.studentId} · {OWNER_PROFILE.major}
            </span>
          </div>
        </WeatherLink>

        {/* Center: Curved Temperature Horizon Line connecting 3 Destinations */}
        <div className="relative flex items-center gap-2 sm:gap-5">
          {/* Subtle Sine Temperature Curve behind the 3 horizon destinations */}
          <svg
            viewBox="0 0 280 24"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-6 w-full -translate-y-1/2 opacity-35 sm:block"
          >
            <path
              d="M 8 15 C 62 3, 118 22, 178 8 C 216 0, 248 18, 272 11"
              fill="none"
              stroke={theme.accentHex}
              strokeWidth="1.25"
              strokeDasharray="3 4"
            />
          </svg>

          {HORIZON_NODES.map((node) => {
            const isActive = node.match(pathname);
            return (
              <WeatherLink
                key={node.href}
                href={node.href}
                targetSeason={node.season}
                aria-current={isActive ? "page" : undefined}
                className="season-focus relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-telemetry text-[10px] transition-all duration-300 sm:px-3.5 sm:text-[10.5px]"
                style={{
                  backgroundColor: isActive ? theme.accentSoftCss : "transparent",
                  color: isActive ? theme.accentHex : theme.inkHex,
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full transition-transform duration-300"
                  style={{
                    backgroundColor: isActive
                      ? theme.accentHex
                      : theme.inkMutedHex,
                    transform: isActive ? "scale(1.35)" : "scale(0.85)",
                  }}
                />
                <span>{node.label}</span>
              </WeatherLink>
            );
          })}
        </div>

        {/* Right: Live Weather Telemetry Readout */}
        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
          <span
            className="h-4 w-px"
            style={{ backgroundColor: theme.borderCss }}
          />
          <div className="flex flex-col items-end leading-tight">
            <span
              className="font-telemetry text-[10.5px] font-semibold"
              style={{ color: theme.accentHex }}
            >
              {theme.temperatureLabel}
            </span>
            <span
              className="font-telemetry text-[8.5px]"
              style={{ color: theme.inkMutedHex }}
            >
              {theme.labelVi}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
