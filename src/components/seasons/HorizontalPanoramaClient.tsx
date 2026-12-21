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

const RAIN_STREAK_POSITIONS = [10, 22, 36, 51, 67, 81, 92];

/**
 * `/projects` — TRUE FULL-BLEED HORIZONTAL WEATHER CINEMA PANORAMA:
 * - Every seasonal chapter (`100vw × 100vh`) immerses the entire viewport in its
 *   high-resolution seasonal landscape + live 3D weather + architectural glass mullions!
 * - Vertical mouse wheel smoothly glides horizontally Left -> Right (`horizontalVelocity`
 *   drives live wind direction in `<WeatherPanoramaCanvas />`).
 * - Top visual 7-season filmstrip + progress line for effortless jumping!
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
    el.scrollTo({
      left: clamped * el.clientWidth,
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

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 900) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
      const frac = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
      setScrollFrac(frac);

      const dx = el.scrollLeft - lastLeft;
      lastLeft = el.scrollLeft;
      const vel = Math.max(-4, Math.min(4, dx / 26));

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
    <div className="relative h-screen w-full overflow-hidden bg-[#0c141c]">
      {/* TOP CINEMA TELEMETRY & 7-STOP VISUAL SCRUBBER */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-5 pt-4 sm:px-9 sm:pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/25 bg-black/38 px-4 py-1.5 text-white backdrop-blur-md">
            <span className="font-telemetry text-[10px] font-semibold">
              {activeProj.code} / 07 · {activeTheme.labelVi}
            </span>
            <span className="hidden font-telemetry text-[9.5px] text-white/75 sm:inline">
              {activeTheme.temperatureLabel} · {activeTheme.windLabel}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/25 bg-black/38 px-2 py-1 text-white backdrop-blur-md">
            <button
              type="button"
              onClick={() => jumpToPanel(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Mùa trước"
              className="season-focus rounded-full px-2.5 py-1 font-telemetry text-[10px] transition-opacity hover:bg-white/15 disabled:opacity-30"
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
                    title={`${p.code} · ${st.labelVi}`}
                    className={`season-focus rounded-full px-2.5 py-1 font-telemetry text-[9.5px] transition-all ${
                      isCur
                        ? "bg-white font-semibold text-[#111922]"
                        : "text-white/75 hover:bg-white/15 hover:text-white"
                    }`}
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
              className="season-focus rounded-full px-2.5 py-1 font-telemetry text-[10px] transition-opacity hover:bg-white/15 disabled:opacity-30"
            >
              →
            </button>
          </div>
        </div>

        {/* Hairline Cinema Pan Progress Bar */}
        <div className="h-[2px] w-full overflow-hidden bg-white/18">
          <div
            className="h-full bg-white transition-all duration-150"
            style={{
              width: `${Math.max(14, Math.round(scrollFrac * 100))}%`,
            }}
          />
        </div>
      </div>

      {/* FULL-BLEED HORIZONTAL CINEMA SCROLLER */}
      <div
        ref={scrollerRef}
        className="panorama-scroll flex h-screen w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
      >
        {PROJECTS.map((project, idx) => {
          const theme = SEASON_THEMES[project.seasonId];
          const parallaxShift = (scrollFrac * (PROJECTS.length - 1) - idx) * 110;

          return (
            <section
              key={project.slug}
              className="relative flex h-screen w-screen shrink-0 snap-center items-end overflow-hidden px-5 pt-20 pb-20 sm:px-10 lg:items-center lg:px-16 lg:pb-24"
              style={{ backgroundColor: theme.bgHex }}
            >
              {/* FULL-BLEED SEASONAL LANDSCAPE WITH HORIZONTAL PARALLAX DEPTH */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <div
                  className="relative h-full w-full will-change-transform"
                  style={{
                    transform: `scale(1.1) translate3d(${(parallaxShift * 0.45).toFixed(1)}px, 0, 0)`,
                  }}
                >
                  <Image
                    src={theme.sceneImage}
                    alt={project.title}
                    fill
                    priority={idx <= 1}
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* ARCHITECTURAL WINDOW FRAME & SEASON-SPECIFIC GLASS EFFECTS */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-2xl border border-white/25 sm:inset-6"
              />

              {theme.fx.wetLens > 0.3 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  {RAIN_STREAK_POSITIONS.map((leftPct, rIdx) => (
                    <span
                      key={rIdx}
                      className="wet-glass-streak absolute top-0 h-28 w-[1.5px] bg-gradient-to-b from-transparent via-white/65 to-transparent"
                      style={{
                        left: `${leftPct}%`,
                        animationDelay: `${rIdx * 0.38}s`,
                        animationDuration: `${2.1 + (rIdx % 3) * 0.45}s`,
                      }}
                    />
                  ))}
                </div>
              )}

              {theme.fx.frost > 0.5 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(232,244,255,0.52)]"
                />
              )}

              {theme.fx.aurora > 0.5 && (
                <div
                  aria-hidden="true"
                  className="aurora-glass-shimmer pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,transparent_25%,rgba(70,223,181,0.24)_52%,transparent_80%)]"
                />
              )}

              {/* Cinema Gradient Scrim behind Editorial Placard */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(8,14,20,0.78)_0%,rgba(8,14,20,0.45)_46%,rgba(8,14,20,0.18)_100%)]"
              />

              {/* OVERSIZED BACKGROUND SEASON TITLE (`0.6x` parallax) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-8 bottom-14 hidden select-none lg:block will-change-transform"
                style={{
                  transform: `translate3d(${(parallaxShift * 0.65).toFixed(1)}px, 0, 0)`,
                }}
              >
                <span className="font-display block text-[clamp(4.5rem,11vw,10.5rem)] font-medium leading-none tracking-tight text-white/16">
                  {theme.shortSeasonVi}
                </span>
              </div>

              {/* FOREGROUND GALLERY PLACARD (SELF-CONTAINED HIGH-CONTRAST GLASS) */}
              <div className="relative z-10 mx-auto grid w-full max-w-[1300px] grid-cols-1 items-end gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div
                    className="rounded-2xl border p-6 shadow-[0_28px_80px_rgba(6,12,20,0.42)] backdrop-blur-xl sm:p-9"
                    style={{
                      backgroundColor: theme.isDark
                        ? "rgba(10, 18, 28, 0.78)"
                        : "rgba(252, 249, 245, 0.88)",
                      borderColor: theme.isDark
                        ? "rgba(255, 255, 255, 0.18)"
                        : "rgba(255, 255, 255, 0.78)",
                      color: theme.inkHex,
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                        className="text-[clamp(1.65rem,3vw,2.55rem)] font-medium leading-[1.2]"
                      >
                        {project.title}
                      </WindBreathHeading>
                    </WeatherLink>

                    <p
                      className="mt-3.5 text-[15.5px] leading-[1.78]"
                      style={{ color: theme.inkSecondaryHex }}
                    >
                      {project.summary}
                    </p>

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

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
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
                          Bước qua khung cửa →
                        </HandDrawnInkText>
                      </WeatherLink>
                    </div>
                  </div>
                </div>

                {/* RIGHT OPEN WINDOW PORTAL HINT (CLICKABLE FULL AREA TO ENTER DETAIL!) */}
                <div className="hidden lg:col-span-6 lg:flex lg:justify-end">
                  <WeatherLink
                    href={`/projects/${project.slug}`}
                    targetSeason={project.seasonId}
                    className="season-focus group inline-flex items-center gap-3 rounded-full border border-white/40 bg-black/35 px-5 py-2.5 text-white backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:bg-black/55"
                  >
                    <span className="font-telemetry text-[10px]">
                      Mở cửa sổ {project.code} · Xem báo cáo gốc
                    </span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </WeatherLink>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
