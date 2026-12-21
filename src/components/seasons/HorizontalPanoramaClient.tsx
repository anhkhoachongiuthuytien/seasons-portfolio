"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import {
  HandDrawnInkText,
  WindBreathHeading,
} from "@/components/weather/WeatherTypography";

const RAIN_STREAK_POSITIONS = [12, 26, 41, 57, 71, 86];

/**
 * `/projects` — Horizontal Cinema Panorama Track (Scroll-to-Horizontal Pan):
 * - Vertical mouse wheel smoothly pans horizontally Left -> Right through all 7 self-contained seasons!
 * - Drives live `horizontalVelocity` into `<WeatherPanoramaCanvas />` so petals, rain, leaves & snow
 *   physically slant right-to-left in reaction to your scroll speed!
 * - Each season panel carries its OWN self-contained daylight/night background & ink tokens
 *   (`WCAG >= 7:1` guaranteed everywhere!).
 */
export function HorizontalPanoramaClient() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollFrac, setScrollFrac] = useState(0);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const jumpToPanel = useCallback((idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(PROJECTS.length - 1, idx));
    const panelW = el.clientWidth;
    el.scrollTo({
      left: clamped * panelW,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    setWeather({
      activeSeason: PROJECTS[0].seasonId,
      seasonProgress: 0,
      horizontalVelocity: 0,
    });

    const el = scrollerRef.current;
    if (!el) return;

    let lastLeft = el.scrollLeft;
    let decayTimer = 0;

    // Convert vertical wheel into silky horizontal cinema pan on desktop (>= 900px)
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 900) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.18;
      }
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
      const frac = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
      setScrollFrac(frac);

      const dx = el.scrollLeft - lastLeft;
      lastLeft = el.scrollLeft;
      const vel = Math.max(-4, Math.min(4, dx / 28));

      const idx = Math.min(
        PROJECTS.length - 1,
        Math.max(0, Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
      );
      activeIndexRef.current = idx;
      setActiveIndex(idx);

      setWeather({
        activeSeason: PROJECTS[idx].seasonId,
        seasonProgress: frac,
        horizontalVelocity: vel,
      });

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        setWeather({ horizontalVelocity: 0 });
      }, 140);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        jumpToPanel(activeIndexRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jumpToPanel(activeIndexRef.current - 1);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(decayTimer);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      setWeather({ horizontalVelocity: 0 });
    };
  }, [jumpToPanel, setWeather]);

  const activeProj = PROJECTS[activeIndex];
  const activeTheme = SEASON_THEMES[activeProj.seasonId];

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Floating Top Season Telemetry & Quick 7-Stop Scrubber */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-5 pt-4 pb-3 transition-colors duration-500 sm:px-9"
        style={{ color: activeTheme.inkHex }}
      >
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border px-4 py-1.5 backdrop-blur-md"
          style={{
            backgroundColor: activeTheme.surfaceCss,
            borderColor: activeTheme.borderCss,
          }}
        >
          <span
            className="font-telemetry text-[10px] font-semibold"
            style={{ color: activeTheme.accentHex }}
          >
            {activeProj.code} / 07 · {activeTheme.labelVi}
          </span>
          <span
            className="hidden font-telemetry text-[9.5px] sm:inline"
            style={{ color: activeTheme.inkMutedHex }}
          >
            {activeTheme.temperatureLabel} · {activeTheme.windLabel}
          </span>
        </div>

        {/* Clickable 7-Season Pills + Prev/Next Buttons */}
        <div
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border px-2 py-1 backdrop-blur-md"
          style={{
            backgroundColor: activeTheme.surfaceCss,
            borderColor: activeTheme.borderCss,
          }}
        >
          <button
            type="button"
            onClick={() => jumpToPanel(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Mùa trước"
            className="season-focus rounded-full px-2.5 py-1 font-telemetry text-[10px] disabled:opacity-35"
          >
            ←
          </button>

          <div className="hidden items-center gap-1 md:flex">
            {PROJECTS.map((p, idx) => {
              const st = SEASON_THEMES[p.seasonId];
              const isCur = idx === activeIndex;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => jumpToPanel(idx)}
                  className="season-focus rounded-full px-2.5 py-1 font-telemetry text-[9.5px] transition-all"
                  style={{
                    backgroundColor: isCur ? st.accentSoftCss : "transparent",
                    color: isCur ? st.accentHex : activeTheme.inkMutedHex,
                    fontWeight: isCur ? 600 : 400,
                  }}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => jumpToPanel(activeIndex + 1)}
            disabled={activeIndex === PROJECTS.length - 1}
            aria-label="Mùa sau"
            className="season-focus rounded-full px-2.5 py-1 font-telemetry text-[10px] disabled:opacity-35"
          >
            →
          </button>
        </div>
      </div>

      {/* HORIZONTAL CINEMA PANORAMA SCROLLER (`snap-x` + mouse wheel horizontal pan) */}
      <div
        ref={scrollerRef}
        className="panorama-scroll flex h-screen w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
      >
        {PROJECTS.map((project, idx) => {
          const theme = SEASON_THEMES[project.seasonId];
          const parallaxShift = (scrollFrac * (PROJECTS.length - 1) - idx) * 90;

          return (
            <section
              key={project.slug}
              className="relative flex h-screen w-screen shrink-0 snap-center items-center justify-center overflow-hidden px-5 pt-16 pb-24 sm:px-10 lg:px-16"
              style={{
                backgroundColor: theme.bgHex,
                color: theme.inkHex,
              }}
            >
              {/* Soft Seasonal Horizon Glow Wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 72% 58% at 50% 42%, ${theme.accentSoftCss} 0%, transparent 72%)`,
                }}
              />

              {/* OVERSIZED HORIZONTAL PARALLAX SEASON TITLE (`0.6x` speed behind window!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center will-change-transform"
                style={{
                  transform: `translate3d(${parallaxShift.toFixed(1)}px, -50%, 0)`,
                }}
              >
                <span
                  className="font-display block whitespace-nowrap text-[clamp(5.5rem,17vw,15rem)] font-semibold tracking-tight opacity-[0.075]"
                  style={{ color: theme.inkHex }}
                >
                  {theme.shortSeasonVi}
                </span>
              </div>

              {/* MAIN ARCHITECTURAL WINDOW + EDITORIAL PANEL */}
              <div className="relative z-10 grid w-full max-w-[1260px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                {/* CLICKABLE ARCHITECTURAL GLASS WINDOW FRAME (NO generic "Xem chi tiết" button!) */}
                <div className="lg:col-span-7">
                  <WeatherLink
                    href={`/projects/${project.slug}`}
                    targetSeason={project.seasonId}
                    aria-label={`Mở cửa sổ dự án ${project.title}`}
                    className="season-focus group relative block overflow-hidden rounded-t-[28px] rounded-b-[14px] border-2 shadow-[0_28px_72px_rgba(12,22,34,0.22)] transition-transform duration-500 hover:scale-[1.012]"
                    style={{ borderColor: theme.borderCss }}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={theme.sceneImage}
                        alt={project.title}
                        fill
                        priority={idx <= 1}
                        sizes="(max-width: 1024px) 92vw, 56vw"
                        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                      />

                      {/* ARCHITECTURAL WINDOW MULLION HAIRLINES */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-3 rounded-t-[20px] rounded-b-[8px] border border-white/35"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 bottom-3 left-1/2 w-px -translate-x-1/2 bg-white/20"
                      />

                      {/* SEASON-SPECIFIC GLASS EFFECTS! */}
                      {/* 1. Wet Lens Rain Streaks for Spring Rain & Summer Storm */}
                      {theme.fx.wetLens > 0.3 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                        >
                          {RAIN_STREAK_POSITIONS.map((leftPct, rIdx) => (
                            <span
                              key={rIdx}
                              className="wet-glass-streak absolute top-0 h-20 w-[1.5px] bg-gradient-to-b from-transparent via-white/75 to-transparent"
                              style={{
                                left: `${leftPct}%`,
                                animationDelay: `${rIdx * 0.42}s`,
                                animationDuration: `${2.2 + (rIdx % 3) * 0.5}s`,
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {/* 2. Drifting Cloud Shadows for Summer Clouds */}
                      {theme.fx.clouds > 0.8 && (
                        <div
                          aria-hidden="true"
                          className="cloud-shadow-veil pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_40%,rgba(255,255,255,0.28),transparent_70%)]"
                        />
                      )}

                      {/* 3. Subtle Frosted Glass Corners for Winter Snow & Aurora */}
                      {theme.fx.frost > 0.5 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_64px_rgba(232,244,255,0.58)]"
                        />
                      )}

                      {/* 4. Flowing Aurora Ribbon Reflection for Aurora Night */}
                      {theme.fx.aurora > 0.5 && (
                        <div
                          aria-hidden="true"
                          className="aurora-glass-shimmer pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,transparent_20%,rgba(70,223,181,0.34)_48%,rgba(110,196,245,0.26)_65%,transparent_88%)]"
                        />
                      )}

                      {/* Bottom Window Caption Ribbon */}
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/72 via-black/35 to-transparent px-5 pt-10 pb-4 text-white">
                        <span className="font-telemetry text-[10px] text-white/90">
                          {project.code} · {theme.labelVi} · {theme.temperatureLabel}
                        </span>
                        <span className="font-telemetry text-[10px] text-white transition-transform duration-300 group-hover:translate-x-1">
                          Bước qua khung cửa →
                        </span>
                      </div>
                    </div>
                  </WeatherLink>
                </div>

                {/* EDITORIAL INFO COLUMN (STRICT SELF-CONTAINED CONTRAST >= 7:1) */}
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="font-telemetry border px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        borderColor: theme.accentHex,
                        color: theme.accentHex,
                        backgroundColor: theme.accentSoftCss,
                      }}
                    >
                      {project.code} · {theme.labelVi}
                    </span>
                    <span
                      className="font-telemetry text-[10px]"
                      style={{ color: theme.inkMutedHex }}
                    >
                      {theme.temperatureLabel} · {theme.humidityLabel}
                    </span>
                  </div>

                  <WeatherLink
                    href={`/projects/${project.slug}`}
                    targetSeason={project.seasonId}
                    className="season-focus mt-4 block"
                  >
                    <WindBreathHeading
                      as="h1"
                      className="text-[clamp(1.65rem,3vw,2.6rem)] font-medium leading-[1.22]"
                    >
                      {project.title}
                    </WindBreathHeading>
                  </WeatherLink>

                  <p
                    className="mt-4 text-[15.5px] leading-[1.78]"
                    style={{ color: theme.inkSecondaryHex }}
                  >
                    {project.summary}
                  </p>

                  {/* Weather & Project Metrics */}
                  <div
                    className="mt-5 grid grid-cols-2 gap-3 border-y py-3.5"
                    style={{ borderColor: theme.borderCss }}
                  >
                    {project.metrics.map((m) => (
                      <div key={m.label}>
                        <span
                          className="font-telemetry block text-[9px]"
                          style={{ color: theme.inkMutedHex }}
                        >
                          {m.label}
                        </span>
                        <span className="mt-0.5 block text-[13.5px] font-medium">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Keywords & Hand-Drawn Ink Link */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {project.keywords.slice(0, 3).map((kw) => (
                        <span
                          key={kw}
                          className="font-telemetry text-[9.5px]"
                          style={{ color: theme.inkMutedHex }}
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>

                    <WeatherLink
                      href={`/projects/${project.slug}`}
                      targetSeason={project.seasonId}
                      className="season-focus font-telemetry text-[10.5px] font-semibold"
                      style={{ color: theme.accentHex }}
                    >
                      <HandDrawnInkText accentColor={theme.accentHex}>
                        Mở hồ sơ {project.code} →
                      </HandDrawnInkText>
                    </WeatherLink>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
