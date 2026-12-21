"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { triggerWindImpulse } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import { SeasonAtmosphericFX } from "@/components/weather/SeasonAtmosphericFX";
import {
  ScrambleTelemetry,
  SunbeamShimmerHeading,
} from "@/components/weather/WeatherTypography";

/**
 * `/projects` — Interactive 3D Perspective Card Deck (Coverflow) + 1-Click Grid Mode
 * Signature page FX:
 * - Giant hollow architectural season watermark gliding behind the 3D card fan
 * - Live meteorological ScrambleTelemetry decoding each season's data on switch
 * - Real-time 3D specular foil glare + tilt when hovering the centered card
 * - Debounced wheel/trackpad flick + Arrow keys + Touch swipe support
 */
export function HorizontalPanoramaClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const touchStartX = useRef<number | null>(null);
  const lastWheelRef = useRef(0);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeProject = PROJECTS[activeIndex];
  const activeTheme = SEASON_THEMES[activeProject.seasonId];

  useEffect(() => {
    setWeather({
      activeSeason: activeProject.seasonId,
      horizontalVelocity: 0,
      seasonProgress: activeIndex / Math.max(1, PROJECTS.length - 1),
    });
  }, [activeIndex, activeProject.seasonId, setWeather]);

  useEffect(() => {
    if (viewMode !== "deck") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        triggerWindImpulse(4.8);
        setActiveIndex((i) => (i + 1) % PROJECTS.length);
      } else if (e.key === "ArrowLeft") {
        triggerWindImpulse(-4.8);
        setActiveIndex((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode]);

  const goPrev = () => {
    triggerWindImpulse(-4.8);
    setActiveIndex((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
  };
  const goNext = () => {
    triggerWindImpulse(4.8);
    setActiveIndex((i) => (i + 1) % PROJECTS.length);
  };
  const selectIndex = (idx: number) => {
    if (idx === activeIndex) return;
    triggerWindImpulse(idx > activeIndex ? 4.4 : -4.4);
    setActiveIndex(idx);
  };

  return (
    <div
      onWheel={(e) => {
        if (viewMode !== "deck") return;
        const now = performance.now();
        if (now - lastWheelRef.current < 420) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) > 28) {
          lastWheelRef.current = now;
          if (delta > 0) goNext();
          else goPrev();
        }
      }}
      className="relative min-h-screen w-full overflow-x-clip bg-[#0e161d] text-white"
    >
      {/* Full-Bleed Cross-Fading Makoto Shinkai Seasonal Landscape Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {PROJECTS.map((proj, idx) => {
          const st = SEASON_THEMES[proj.seasonId];
          const isCur = idx === activeIndex;
          return (
            <div
              key={proj.slug}
              aria-hidden={!isCur}
              className={`absolute inset-0 transition-all duration-[1050ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isCur
                  ? "scale-100 blur-0 opacity-100"
                  : "scale-108 blur-[6px] opacity-0"
              }`}
            >
              <Image
                src={proj.projectImage}
                alt={st.labelVi}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          );
        })}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,14,20,0.68)_0%,rgba(8,14,20,0.46)_48%,rgba(8,14,20,0.82)_100%)]"
        />

        {/* Dedicated Rich Per-Season Atmospheric FX Layer (Sakura, God-rays, Storm Lightning, Maple Leaves, Mist, Snow, Aurora) */}
        <SeasonAtmosphericFX
          seasonId={activeProject.seasonId}
          className="!absolute !inset-0 !z-10"
        />

        {/* Giant Outlined Architectural Watermark gliding behind the 3D Card Fan */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center overflow-hidden select-none"
        >
          <span
            key={activeProject.slug}
            className="font-arch text-outline-ghost whitespace-nowrap text-[clamp(5rem,15vw,14rem)] font-bold uppercase tracking-tight opacity-60 transition-all duration-700"
          >
            {activeTheme.labelVi}
          </span>
        </div>
      </div>

      {/* Foreground Interactive Stage */}
      <div className="relative z-30 mx-auto flex min-h-screen w-full max-w-[1380px] flex-col justify-between px-4 pt-20 pb-12 sm:px-10 sm:pt-24">
        {/* Top Architectural Header + View Mode Toggle */}
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/32 px-3.5 py-1 backdrop-blur-md">
              <span
                className="h-2 w-2 rounded-full transition-colors duration-500"
                style={{ backgroundColor: activeTheme.accentHex }}
              />
              <ScrambleTelemetry
                text={`${activeProject.code} · ${activeTheme.labelVi} · ${activeTheme.temperatureLabel} · ${activeTheme.windLabel}`}
                className="text-[9.5px] text-white/95"
              />
            </div>

            <SunbeamShimmerHeading
              as="h1"
              className="mt-3 text-[clamp(1.9rem,3.6vw,3rem)] font-bold drop-shadow-[0_6px_24px_rgba(0,0,0,0.4)]"
            >
              Hành trình 07 Dự Án qua Bốn Mùa
            </SunbeamShimmerHeading>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/35 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setViewMode("deck")}
              className={`season-focus rounded-full px-4 py-1.5 font-telemetry text-[10px] transition-all ${
                viewMode === "deck"
                  ? "bg-white font-semibold text-[#111922]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Sân khấu Thẻ 3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`season-focus rounded-full px-4 py-1.5 font-telemetry text-[10px] transition-all ${
                viewMode === "grid"
                  ? "bg-white font-semibold text-[#111922]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              Lưới 07 Dự án
            </button>
          </div>
        </header>

        {viewMode === "deck" ? (
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = endX - touchStartX.current;
              touchStartX.current = null;
              if (diff < -42) goNext();
              else if (diff > 42) goPrev();
            }}
            className="my-auto flex flex-col items-center py-6"
          >
            {/* 3D Fanned Card Stage with Specular Hover Tilt on Centered Card */}
            <div className="relative flex h-[450px] w-full items-center justify-center sm:h-[500px]">
              {PROJECTS.map((proj, idx) => {
                let offset = idx - activeIndex;
                if (offset > Math.floor(PROJECTS.length / 2))
                  offset -= PROJECTS.length;
                if (offset < -Math.floor(PROJECTS.length / 2))
                  offset += PROJECTS.length;

                const absOff = Math.abs(offset);
                const isCenter = offset === 0;
                const st = SEASON_THEMES[proj.seasonId];
                const visible = absOff <= 2;

                const translateX = offset * 285;
                const translateZ = -absOff * 130;
                const rotateY = offset * -22 + (isCenter ? cardTilt.ry : 0);
                const rotateX = isCenter ? cardTilt.rx : 0;
                const scale = isCenter ? 1 : absOff === 1 ? 0.84 : 0.68;
                const opacity = isCenter
                  ? 1
                  : absOff === 1
                  ? 0.82
                  : absOff === 2
                  ? 0.42
                  : 0;

                return (
                  <div
                    key={proj.slug}
                    onClick={() => !isCenter && selectIndex(idx)}
                    onMouseMove={(e) => {
                      if (!isCenter) return;
                      const r = e.currentTarget.getBoundingClientRect();
                      const px = (e.clientX - r.left) / Math.max(1, r.width);
                      const py = (e.clientY - r.top) / Math.max(1, r.height);
                      setCardTilt({
                        rx: (0.5 - py) * 9,
                        ry: (px - 0.5) * 10,
                        gx: px * 100,
                        gy: py * 100,
                        active: true,
                      });
                    }}
                    onMouseLeave={() => {
                      if (isCenter) {
                        setCardTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
                      }
                    }}
                    className={`absolute w-[88vw] max-w-[465px] transition-all ${
                      isCenter && cardTilt.active ? "duration-150" : "duration-700"
                    } ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCenter
                        ? "z-30"
                        : absOff === 1
                        ? "z-20 cursor-pointer"
                        : "z-10 cursor-pointer"
                    } ${visible ? "pointer-events-auto" : "pointer-events-none"}`}
                    style={{
                      transform: `perspective(1200px) translate3d(${translateX}px, ${absOff * 10}px, ${translateZ}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${scale})`,
                      opacity,
                    }}
                  >
                    <article
                      className="relative flex h-[430px] flex-col justify-between overflow-hidden rounded-[26px] border p-6 text-white shadow-[0_32px_88px_rgba(0,0,0,0.52)] sm:h-[476px] sm:p-8"
                      style={{
                        borderColor: isCenter
                          ? "rgba(255,255,255,0.68)"
                          : "rgba(255,255,255,0.22)",
                      }}
                    >
                      <Image
                        src={proj.projectImage}
                        alt={proj.title}
                        fill
                        sizes="480px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070d14]/94 via-[#070d14]/45 to-[#070d14]/30"
                      />

                      {/* Specular Glass Glare Following Cursor on Centered Card */}
                      {isCenter && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            opacity: cardTilt.active ? 0.85 : 0,
                            background: `radial-gradient(360px circle at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(255,255,255,0.22), transparent 60%)`,
                          }}
                        />
                      )}

                      {isCenter && st.fx.wetLens > 0.35 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
                        >
                          <div className="wet-glass-streak absolute top-0 left-[22%] h-20 w-[1.5px] rounded-full bg-white/70" />
                          <div
                            className="wet-glass-streak absolute top-0 left-[74%] h-24 w-[1.5px] rounded-full bg-white/60"
                            style={{ animationDelay: "1.1s" }}
                          />
                        </div>
                      )}
                      {isCenter && st.fx.frost > 0.4 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[26px] shadow-[inset_0_0_42px_rgba(220,238,255,0.42)]"
                        />
                      )}

                      {/* Top Card Telemetry */}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className="font-telemetry rounded-full border border-white/25 px-3 py-1 text-[9.5px] font-semibold text-white backdrop-blur-md"
                          style={{ backgroundColor: `${st.accentHex}cc` }}
                        >
                          {proj.code} · {st.labelVi}
                        </span>
                        <span className="font-telemetry rounded-full bg-black/45 px-3 py-1 text-[9.5px] text-white/95 backdrop-blur-md">
                          {st.temperatureLabel}
                        </span>
                      </div>

                      {/* Bottom Story + Direct Action */}
                      <div className="relative z-10">
                        <div className="mb-3 flex flex-wrap gap-1.5">
                          {proj.keywords.slice(0, 3).map((kw) => (
                            <span
                              key={kw}
                              className="rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 font-telemetry text-[8.5px] text-white/90 backdrop-blur-sm"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>

                        <h2 className="font-display text-[22px] font-medium leading-snug text-white sm:text-[26px]">
                          {proj.title}
                        </h2>

                        <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.7] text-white/84">
                          {proj.summary}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/20 pt-4">
                          <span className="font-telemetry text-[9.5px] text-white/75">
                            {proj.metrics[0]?.value}
                          </span>
                          {isCenter ? (
                            <WeatherLink
                              href={`/projects/${proj.slug}`}
                              targetSeason={proj.seasonId}
                              className="season-focus inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-telemetry text-[10px] font-semibold text-[#111922] shadow-lg transition-transform duration-200 hover:scale-105"
                            >
                              <span>Mở Hồ Sơ Chi Tiết →</span>
                            </WeatherLink>
                          ) : (
                            <span className="font-telemetry text-[9.5px] text-white/75">
                              Bấm để chọn →
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {/* Bottom Controls */}
            <div className="mt-6 flex w-full flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Dự án trước"
                  className="season-focus inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#111922]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Dự án tiếp theo"
                  className="season-focus inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#111922]"
                >
                  →
                </button>
                <span className="font-telemetry ml-2 hidden text-[9.5px] text-white/70 sm:inline">
                  Lăn chuột · Phím ← / → · Hoặc bấm thẻ hai bên
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {PROJECTS.map((p, idx) => {
                  const st = SEASON_THEMES[p.seasonId];
                  const isCur = idx === activeIndex;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      className="season-focus rounded-full border px-3 py-1.5 font-telemetry text-[9.5px] font-semibold transition-all"
                      style={{
                        backgroundColor: isCur
                          ? st.accentHex
                          : "rgba(0,0,0,0.34)",
                        borderColor: isCur
                          ? "#ffffff"
                          : "rgba(255,255,255,0.25)",
                        color: "#ffffff",
                        transform: isCur ? "scale(1.06)" : "scale(1)",
                      }}
                    >
                      0{p.order} · {st.shortSeasonVi}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECTS.map((proj) => {
              const st = SEASON_THEMES[proj.seasonId];
              return (
                <WeatherLink
                  key={proj.slug}
                  href={`/projects/${proj.slug}`}
                  targetSeason={proj.seasonId}
                  onMouseEnter={() => setActiveIndex(proj.order - 1)}
                  className="codrops-plate season-focus group relative flex h-64 flex-col justify-between overflow-hidden rounded-2xl border border-white/25 p-6 text-white shadow-[0_18px_48px_rgba(0,0,0,0.4)]"
                >
                  <div className="codrops-plate-img absolute inset-0">
                    <Image
                      src={proj.projectImage}
                      alt={proj.title}
                      fill
                      sizes="(max-width: 768px) 92vw, 420px"
                      className="object-cover"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/42 to-black/26" />

                  <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px]">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-white"
                      style={{ backgroundColor: `${st.accentHex}cc` }}
                    >
                      {proj.code} · {st.labelVi}
                    </span>
                    <span className="text-white/90">{st.temperatureLabel}</span>
                  </div>

                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-medium leading-snug text-white">
                      {proj.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-white/80">
                      {proj.summary}
                    </p>
                    <span className="font-telemetry mt-3 inline-block text-[9.5px] text-white/90 transition-transform duration-200 group-hover:translate-x-1">
                      Mở hồ sơ chi tiết →
                    </span>
                  </div>
                </WeatherLink>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
