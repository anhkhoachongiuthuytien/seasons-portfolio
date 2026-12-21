"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE } from "@/data/portfolio";
import {
  FOUR_CURTAIN_SEASONS,
  SEASON_THEMES,
  type SeasonId,
} from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import { SeasonAtmosphericFX } from "@/components/weather/SeasonAtmosphericFX";
import {
  FrostCrystalHeading,
  HandDrawnInkText,
  KineticMaskHeading,
  PoeticInkHeading,
  ScrambleTelemetry,
  SunbeamShimmerHeading,
} from "@/components/weather/WeatherTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SEASON_STAGES: SeasonId[] = [
  "spring-rain",
  "summer-clouds",
  "autumn-gold",
  "winter-snow",
];

const TRANSITION_VEIL_COLORS = [
  "rgba(248, 196, 212, 0.22)", // Xuân -> Hạ
  "rgba(255, 224, 152, 0.22)", // Hạ -> Thu
  "rgba(246, 174, 120, 0.22)", // Thu -> Đông
  "rgba(196, 228, 255, 0.22)", // Đông
];

interface PondRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * `/` — Seamless Pure 4-Season Scroll Cinema (Xuân → Hạ → Thu → Đông)
 * - Continuous 60fps scroll-scrubbed cross-dissolve, Ken Burns zoom & cursor parallax (zero React frame jank)
 * - Interactive canvas cursor breeze + click burst per season (sakura bloom, sun sparks, maple flurry, ice crystals)
 * - Choreographed Spring opening stagger, rotating portrait halo, scroll-scrubbed depth parallax per chapter
 * - Cleanly flows from Winter directly into `/projects` (07 3D Cards) and `/reflection` (4 Seasons at Dawn)
 */
export function FourSeasonsHomeClient() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [ripples, setRipples] = useState<PondRipple[]>([]);

  const journeyRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ghostTextRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const transitionVeilRef = useRef<HTMLDivElement | null>(null);
  const summerFlareRef = useRef<HTMLDivElement | null>(null);
  const autumnGlowRef = useRef<HTMLDivElement | null>(null);
  const winterFrostRef = useRef<HTMLDivElement | null>(null);

  const activeStageRef = useRef(0);
  const lastRippleRef = useRef(0);
  const rippleIdRef = useRef(0);
  const targetPointerRef = useRef({ nx: 0, ny: 0, px: 50, py: 45 });
  const smoothPointerRef = useRef({ nx: 0, ny: 0, px: 50, py: 45 });
  const targetScrollFloatRef = useRef(0);
  const smoothScrollFloatRef = useRef(0);

  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeSeasonId = SEASON_STAGES[activeStageIdx] ?? "spring-rain";
  const activeTheme = SEASON_THEMES[activeSeasonId];
  const activeMeta =
    FOUR_CURTAIN_SEASONS[activeStageIdx] ?? FOUR_CURTAIN_SEASONS[0];

  useEffect(() => {
    activeStageRef.current = activeStageIdx;
    setWeather({
      activeSeason: activeSeasonId,
      horizontalVelocity: 0,
      seasonProgress: activeStageIdx / 3,
    });
  }, [activeStageIdx, activeSeasonId, setWeather]);

  // 60fps smooth scroll-scrubbed cross-dissolve, Ken Burns motion & cursor parallax
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const computeScrollFloat = () => {
      const journey = journeyRef.current;
      if (!journey) return 0;
      const jr = journey.getBoundingClientRect();
      const total = Math.max(1, jr.height - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, -jr.top / total));
      return ratio * (SEASON_STAGES.length - 1);
    };

    const onScroll = () => {
      targetScrollFloatRef.current = computeScrollFloat();
    };

    onScroll();
    smoothScrollFloatRef.current = targetScrollFloatRef.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const lerpFactor = reduced ? 1 : 0.11;
      smoothScrollFloatRef.current +=
        (targetScrollFloatRef.current - smoothScrollFloatRef.current) *
        lerpFactor;

      const ptrLerp = reduced ? 1 : 0.085;
      const tp = targetPointerRef.current;
      const sp = smoothPointerRef.current;
      sp.nx += (tp.nx - sp.nx) * ptrLerp;
      sp.ny += (tp.ny - sp.ny) * ptrLerp;
      sp.px += (tp.px - sp.px) * ptrLerp;
      sp.py += (tp.py - sp.py) * ptrLerp;

      const progress = smoothScrollFloatRef.current; // 0.0 .. 3.0
      const nearestIdx = Math.max(
        0,
        Math.min(SEASON_STAGES.length - 1, Math.round(progress))
      );
      if (nearestIdx !== activeStageRef.current) {
        activeStageRef.current = nearestIdx;
        setActiveStageIdx(nearestIdx);
      }

      // Smoothly cross-dissolve & apply subtle Ken Burns zoom + mouse parallax to each season backdrop
      for (let i = 0; i < SEASON_STAGES.length; i++) {
        const layer = bgLayerRefs.current[i];
        if (!layer) continue;
        const dist = progress - i; // -1..0..+1
        const absDist = Math.abs(dist);
        const opacity = Math.max(0, Math.min(1, 1 - absDist * 1.04));
        const kenBurnsScale = reduced
          ? 1.03
          : 1.03 + Math.min(0.11, absDist * 0.075) + (dist > 0 ? dist * 0.035 : 0);
        const dollyY = reduced ? 0 : dist * -22;
        const mx = reduced ? 0 : sp.nx * -22;
        const my = reduced ? 0 : sp.ny * -14;

        layer.style.opacity = opacity.toFixed(3);
        layer.style.transform = `translate3d(${mx.toFixed(1)}px, ${(my + dollyY).toFixed(1)}px, 0) scale(${kenBurnsScale.toFixed(4)})`;
      }

      // Luminous atmospheric veil gently pulsing across seasonal boundaries (subtle, never harsh)
      const veil = transitionVeilRef.current;
      if (veil) {
        const frac = progress - Math.floor(progress);
        const boundaryPulse = Math.sin(frac * Math.PI); // peaks at 0.5 between seasons
        const veilIdx = Math.min(
          TRANSITION_VEIL_COLORS.length - 1,
          Math.floor(progress)
        );
        veil.style.opacity = (boundaryPulse * 0.28).toFixed(3);
        veil.style.background = `radial-gradient(ellipse 90% 60% at 50% 42%, ${TRANSITION_VEIL_COLORS[veilIdx]}, transparent 74%)`;
      }

      // Parallax ghost typography
      const ghost = ghostTextRef.current;
      if (ghost) {
        const gx = reduced ? 0 : sp.nx * 44;
        const gy = reduced ? 0 : sp.ny * 22 + (progress - nearestIdx) * -32;
        ghost.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      }

      // Right-edge continuous progress hairline fill
      const fill = railFillRef.current;
      if (fill) {
        const pct = Math.max(0, Math.min(100, (progress / 3) * 100));
        fill.style.height = `${pct.toFixed(1)}%`;
      }

      // Season-specific dynamic light overlays driven directly without React re-renders
      if (summerFlareRef.current) {
        summerFlareRef.current.style.background = `radial-gradient(560px circle at ${sp.px.toFixed(1)}% ${sp.py.toFixed(1)}%, rgba(255,232,168,0.30), rgba(140,210,255,0.12) 44%, transparent 72%)`;
      }
      if (autumnGlowRef.current) {
        autumnGlowRef.current.style.background = `radial-gradient(640px circle at ${(100 - sp.px * 0.45).toFixed(1)}% ${(28 + sp.py * 0.25).toFixed(1)}%, rgba(235,125,52,0.26), transparent 68%)`;
      }
      if (winterFrostRef.current) {
        winterFrostRef.current.style.background = `radial-gradient(380px circle at ${sp.px.toFixed(1)}% ${sp.py.toFixed(1)}%, rgba(255,255,255,0.16), transparent 65%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    // Choreographed GSAP entrance + scroll-scrubbed chapter reveals & depth parallax
    let ctx: gsap.Context | undefined;
    if (journeyRef.current && !reduced) {
      ctx = gsap.context(() => {
        // Opening Spring Hero Choreographed Sequence
        const heroEls = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-hero-enter]"
        );
        if (heroEls && heroEls.length > 0) {
          gsap.fromTo(
            heroEls,
            { opacity: 0, y: 24, filter: "blur(4px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.85,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity,filter",
            }
          );
        }

        const heroVerticalRule = journeyRef.current?.querySelector<HTMLElement>(
          "[data-hero-vrule]"
        );
        if (heroVerticalRule) {
          gsap.fromTo(
            heroVerticalRule,
            { scaleY: 0, transformOrigin: "top center" },
            {
              scaleY: 1,
              duration: 1.05,
              delay: 0.35,
              ease: "power3.out",
              clearProps: "transform",
            }
          );
        }

        // Chapter Staggered Reveals & Animated Rules
        const panels = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-chapter-reveal]"
        );
        panels?.forEach((panel) => {
          const items = panel.querySelectorAll<HTMLElement>(
            "[data-chapter-item]"
          );
          const line = panel.querySelector<HTMLElement>("[data-chapter-rule]");

          if (items.length > 0) {
            gsap.fromTo(
              items,
              { opacity: 0, y: 30, filter: "blur(4px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.82,
                stagger: 0.085,
                ease: "power3.out",
                clearProps: "transform,opacity,filter",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }

          if (line) {
            gsap.fromTo(
              line,
              { scaleX: 0, transformOrigin: "left center" },
              {
                scaleX: 1,
                duration: 1.0,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 78%",
                  once: true,
                },
              }
            );
          }
        });

        // Subtle continuous scroll-scrubbed depth parallax on accent numerals & editorial columns
        const floaters = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-parallax-float]"
        );
        floaters?.forEach((el) => {
          const speed = Number(el.dataset.parallaxFloat || "32");
          gsap.fromTo(
            el,
            { y: speed },
            {
              y: -speed,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") || el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            }
          );
        });
      }, journeyRef);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
    };
  }, []);

  const spawnRipple = (clientX: number, clientY: number, force = false) => {
    if (activeStageRef.current !== 0) return;
    const now = performance.now();
    if (!force && now - lastRippleRef.current < 320) return;
    lastRippleRef.current = now;
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-6), { id, x: clientX, y: clientY }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1850);
  };

  const jumpToStage = (idx: number) => {
    const el = stageRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [springEntry, summerEntry, autumnEntry, winterEntry] =
    OWNER_PROFILE.journalEntries;

  return (
    <div className="relative w-full">
      {/* ================================================================= */}
      {/* PURE 4-SEASON SCROLL CINEMA (XUÂN → HẠ → THU → ĐÔNG)              */}
      {/* ================================================================= */}
      <div
        ref={journeyRef}
        onMouseMove={(e) => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          targetPointerRef.current = {
            nx: e.clientX / w - 0.5,
            ny: e.clientY / h - 0.5,
            px: (e.clientX / w) * 100,
            py: (e.clientY / h) * 100,
          };
          spawnRipple(e.clientX, e.clientY, false);
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("a, button")) {
            spawnRipple(e.clientX, e.clientY, true);
          }
        }}
        className="relative w-full bg-[#0e161d] text-white"
      >
        {/* Sticky 100vh Full-Bleed Continuous Cross-Dissolving Makoto Shinkai Backdrop */}
        <div className="sticky top-0 z-0 h-screen w-full overflow-hidden">
          {SEASON_STAGES.map((seasonId, idx) => {
            const st = SEASON_THEMES[seasonId];
            return (
              <div
                key={seasonId}
                ref={(el) => {
                  bgLayerRefs.current[idx] = el;
                }}
                aria-hidden={idx !== activeStageIdx}
                className="pointer-events-none absolute -inset-6 will-change-transform"
                style={{
                  opacity: idx === 0 ? 1 : 0,
                  transform: "translate3d(0px, 0px, 0) scale(1.03)",
                }}
              >
                <Image
                  src={st.sceneImage}
                  alt={st.labelVi}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover brightness-[0.82] contrast-[1.04]"
                />
              </div>
            );
          })}

          {/* Calibrated Deeper Cinema Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(7,12,18,0.86)_0%,rgba(7,12,18,0.56)_54%,rgba(7,12,18,0.72)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C12]/88 via-transparent to-[#070C12]/55"
          />

          {/* Seamless Seasonal Crossing Atmospheric Veil */}
          <div
            ref={transitionVeilRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0 mix-blend-screen"
          />

          {/* Interactive 60fps Signature Per-Season Canvas Atmosphere */}
          <SeasonAtmosphericFX
            seasonId={activeSeasonId}
            interactive
            className="!absolute !inset-0 !z-10"
          />

          {/* SEASON-SPECIFIC INTERACTIVE ATMOSPHERE OVERLAYS */}
          {/* 1. Spring Interactive Double-Concentric Pond Ripples */}
          {activeStageIdx === 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
            >
              {ripples.map((rp) => (
                <div key={rp.id}>
                  <span
                    className="pond-ripple-ring absolute h-20 w-20 rounded-full border border-[#F8C4D4]/75"
                    style={{ left: rp.x, top: rp.y }}
                  />
                  <span
                    className="pond-ripple-ring-echo absolute h-14 w-14 rounded-full border border-white/50"
                    style={{ left: rp.x, top: rp.y }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 2. Summer Mouse-Tracking Volumetric Sunbeam Flare */}
          <div
            ref={summerFlareRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 1 ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* 3. Autumn Warm Amber Sunset Glow */}
          <div
            ref={autumnGlowRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 2 ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* 4. Winter Interactive Frost-Melt Glass Vignette */}
          <div
            ref={winterFrostRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 3 ? "opacity-100" : "opacity-0"
            }`}
            style={{
              boxShadow: "inset 0 0 120px rgba(210, 232, 255, 0.36)",
            }}
          />

          {/* Giant Parallax Hollow Ghost Season Watermark behind content */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              ref={ghostTextRef}
              className="font-poetic text-outline-ghost whitespace-nowrap text-[clamp(8rem,22vw,20rem)] font-semibold italic tracking-tight opacity-55 will-change-transform"
            >
              {activeMeta.nameVi}
            </span>
          </div>

          {/* Top-Right Live Scramble Season Telemetry */}
          <div className="pointer-events-none absolute top-20 right-5 z-20 hidden items-center gap-3 rounded-full border border-white/25 bg-black/32 px-4 py-1.5 backdrop-blur-md sm:right-10 sm:flex">
            <span
              className="season-ambient-breath h-2 w-2 rounded-full transition-colors duration-500"
              style={{
                backgroundColor: activeTheme.accentHex,
                boxShadow: `0 0 10px ${activeTheme.accentHex}`,
              }}
            />
            <ScrambleTelemetry
              text={`${activeMeta.roman} / IV · ${activeTheme.labelVi} · ${activeTheme.temperatureLabel}`}
              className="text-[10px] text-white/95"
            />
          </div>

          {/* Right-Edge Continuous Glowing Scroll Rail + 4 Season Milestones */}
          <aside
            aria-label="Tiến độ 4 mùa"
            className="pointer-events-auto absolute top-1/2 right-5 z-30 hidden -translate-y-1/2 items-center gap-4 sm:right-8 lg:flex"
          >
            <div className="flex flex-col items-end gap-5">
              {FOUR_CURTAIN_SEASONS.map((s, idx) => {
                const isCur = idx === activeStageIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    className="season-focus group flex items-center gap-3 text-right transition-all duration-300"
                  >
                    <span
                      className={`font-telemetry text-[9.5px] transition-all duration-300 ${
                        isCur
                          ? "translate-x-0 text-white opacity-100"
                          : "translate-x-1 text-white/55 opacity-0 group-hover:translate-x-0 group-hover:opacity-90"
                      }`}
                    >
                      {s.roman} · {s.nameVi}
                    </span>
                    <span
                      className={`block rounded-full transition-all duration-500 ${
                        isCur
                          ? "h-2.5 w-2.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]"
                          : "h-1.5 w-1.5 bg-white/40 group-hover:scale-125 group-hover:bg-white/85"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Live Continuous Vertical Progress Hairline */}
            <div
              aria-hidden="true"
              className="relative h-44 w-[2px] overflow-hidden rounded-full bg-white/20"
            >
              <div
                ref={railFillRef}
                className="w-full rounded-full transition-colors duration-500"
                style={{
                  height: "0%",
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `0 0 12px ${activeTheme.accentHex}`,
                }}
              />
            </div>
          </aside>
        </div>

        {/* =============================================================== */}
        {/* FOREGROUND 4-SEASON CHAPTERS (EACH WITH UNIQUE TYPOGRAPHY!)     */}
        {/* =============================================================== */}
        <div className="relative z-30 -mt-[100vh]">
          {/* STAGE I · XUÂN — Choreographed Entrance + Rotating Portrait Halo + Pond Ripples */}
          <section
            id={springEntry.id}
            ref={(el) => {
              stageRefs.current[0] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-20 pb-10 sm:px-10 sm:pt-24"
          >
            <header data-hero-enter className="flex items-center gap-3">
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/55 bg-white p-[1px] shadow-md">
                <Image
                  src={withBasePath("/images/logo-ussh.png")}
                  alt="Logo VNU-USSH"
                  fill
                  sizes="40px"
                  className="object-contain p-[1px]"
                />
              </span>
              <div className="leading-tight">
                <span className="font-telemetry block text-[10px] text-white/95">
                  {OWNER_PROFILE.university}
                </span>
                <span className="font-telemetry mt-0.5 block text-[9px] text-white/70">
                  NHẬP MÔN CÔNG NGHỆ SỐ & AI · {OWNER_PROFILE.className}
                </span>
              </div>
            </header>

            <div className="my-auto grid grid-cols-1 items-end gap-8 py-6 lg:grid-cols-12 lg:items-center lg:pr-24">
              <div className="lg:col-span-7">
                <div data-hero-enter className="mb-5 flex items-center gap-5">
                  {/* Portrait with delicate rotating Sakura-Gold Halo */}
                  <div className="group/avt relative h-28 w-28 shrink-0 sm:h-36 sm:w-36">
                    <svg
                      viewBox="0 0 160 160"
                      aria-hidden="true"
                      className="avatar-orbit-ring pointer-events-none absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)]"
                    >
                      <circle
                        cx="80"
                        cy="80"
                        r="76"
                        fill="none"
                        stroke="rgba(248, 196, 212, 0.55)"
                        strokeWidth="1"
                        strokeDasharray="6 8 28 10"
                      />
                      <circle cx="80" cy="4" r="3" fill="#FAD1E0" />
                      <circle cx="156" cy="80" r="2" fill="#FFFFFF" opacity="0.85" />
                    </svg>
                    <div className="relative h-full w-full overflow-hidden rounded-full border-[2.5px] border-white/90 shadow-[0_18px_46px_rgba(0,0,0,0.52)] ring-4 ring-white/15 transition-transform duration-700 ease-out group-hover/avt:scale-[1.04]">
                      <Image
                        src={OWNER_PROFILE.avatarImage}
                        alt={OWNER_PROFILE.fullName}
                        fill
                        priority
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="border-l border-white/30 pl-5">
                    <span className="font-telemetry block text-[10px] text-[#F8C4D4]">
                      MÙA I · XUÂN KHỞI NGUYÊN · 18°C
                    </span>
                    <span className="font-poetic mt-1 block text-2xl italic text-white/95 sm:text-[28px]">
                      {OWNER_PROFILE.major} · MSSV {OWNER_PROFILE.studentId}
                    </span>
                  </div>
                </div>

                <KineticMaskHeading
                  as="h1"
                  text={OWNER_PROFILE.fullName}
                  scrollTriggered={false}
                  className="font-display text-[clamp(2.5rem,5.2vw,4.6rem)] font-medium leading-[1.06] tracking-tight text-white drop-shadow-[0_8px_36px_rgba(0,0,0,0.4)]"
                />

                <p
                  data-hero-enter
                  className="font-poetic mt-4 max-w-[34ch] text-[clamp(1.35rem,2.2vw,1.85rem)] italic leading-[1.38] text-[#FFE8F0]"
                >
                  {OWNER_PROFILE.quote}
                </p>

                <p
                  data-hero-enter
                  className="mt-3.5 max-w-xl text-[15px] leading-[1.78] text-white/86"
                >
                  {springEntry.body}
                </p>

                <div
                  data-hero-enter
                  className="mt-6 flex flex-wrap items-center gap-5"
                >
                  <button
                    type="button"
                    onClick={() => jumpToStage(1)}
                    className="cta-sheen-btn season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.04]"
                  >
                    <span>Cuộn qua Hạ · Thu · Đông ↓</span>
                  </button>

                  <WeatherLink
                    href="/projects"
                    targetSeason="spring-rain"
                    className="season-focus font-telemetry text-[10.5px] text-white/90 transition-colors hover:text-white"
                  >
                    <HandDrawnInkText accentColor="#ffffff">
                      Mở Sân khấu Thẻ 3D (07 Dự án) →
                    </HandDrawnInkText>
                  </WeatherLink>
                </div>
              </div>

              {/* Right Spring Editorial Stamp with Animated Vertical Draw Line */}
              <div
                data-hero-enter
                className="hidden lg:col-span-5 lg:flex lg:justify-end"
              >
                <div className="relative max-w-xs pl-6 text-left">
                  <span
                    data-hero-vrule
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-[1.5px] bg-gradient-to-b from-[#F8C4D4] via-[#F8C4D4]/55 to-transparent"
                  />
                  <span className="font-telemetry block text-[9.5px] text-[#F8C4D4]">
                    {springEntry.stampCode}
                  </span>
                  <h2 className="font-poetic mt-2 text-3xl font-medium italic leading-snug text-white">
                    {springEntry.heading}
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-white/78">
                    Chạm bất kỳ đâu để bung cánh hoa đào & gợn sóng xuân — rồi cuộn xuống đón nắng Hạ.
                  </p>
                  <span className="font-telemetry mt-5 block text-[9px] text-white/60">
                    {springEntry.coordinates} · {springEntry.temperature}
                  </span>
                </div>
              </div>
            </div>

            {/* Poetic Bottom Bar with Animated Falling Raindrop Scroll Cue */}
            <div
              data-hero-enter
              className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/68"
            >
              <span>01 / 04 · MÙA XUÂN · CHẠM BUNG HOA ĐÀO</span>
              <button
                type="button"
                onClick={() => jumpToStage(1)}
                className="season-focus inline-flex items-center gap-3 text-white/80 transition-colors hover:text-white"
              >
                <span>CUỘN XUỐNG ĐỂ SANG MÙA HẠ</span>
                <span className="relative h-6 w-[1.5px] overflow-hidden rounded-full bg-white/25">
                  <span className="scroll-cue-drop absolute inset-x-0 top-0 h-3 rounded-full bg-[#F8C4D4]" />
                </span>
              </button>
            </div>
          </section>

          {/* STAGE II · HẠ — Architectural Space Grotesk Sunbeam Shimmer + Scrubbed Parallax Numeral 02 */}
          <section
            id={summerEntry.id}
            ref={(el) => {
              stageRefs.current[1] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div data-chapter-reveal className="max-w-2xl lg:ml-auto">
              <div
                data-chapter-item
                className="flex items-end justify-between gap-4"
              >
                <div>
                  <span className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em] text-[#FFE5A3]">
                    MÙA II · HẠ RỰC RỠ · 31°C
                  </span>
                  <span className="font-telemetry mt-1 block text-[9.5px] text-white/70">
                    {summerEntry.topic} · {SEASON_THEMES["summer-clouds"].windLabel}
                  </span>
                </div>
                <span
                  data-parallax-float="26"
                  className="font-arch text-outline-ghost text-[clamp(3.8rem,7vw,6.4rem)] font-bold leading-none will-change-transform"
                >
                  02
                </span>
              </div>

              <div
                data-chapter-rule
                className="my-5 h-[2px] w-full bg-gradient-to-r from-[#FFE5A3] via-white/45 to-transparent"
              />

              <div data-chapter-item>
                <SunbeamShimmerHeading
                  as="h2"
                  className="text-[clamp(2.1rem,4.2vw,3.5rem)] font-bold leading-[1.12]"
                >
                  {summerEntry.heading}
                </SunbeamShimmerHeading>
              </div>

              <p
                data-chapter-item
                className="font-poetic mt-4 text-[clamp(1.3rem,2vw,1.65rem)] italic text-[#FFF1C9]"
              >
                “{SEASON_THEMES["summer-clouds"].poeticLine}”
              </p>

              <p
                data-chapter-item
                className="mt-6 rounded-r-2xl border border-white/12 border-l-2 border-l-[#FFE5A3]/85 bg-black/30 py-5 pr-6 pl-6 text-[16px] leading-[1.88] text-white/94 shadow-[0_18px_48px_rgba(0,0,0,0.28)] backdrop-blur-md transition-colors duration-500 hover:border-white/25 hover:bg-black/38"
              >
                {summerEntry.body}
              </p>

              <div
                data-chapter-item
                className="mt-6 flex flex-wrap items-center justify-between gap-4 font-telemetry text-[9.5px] text-white/80"
              >
                <span>
                  {summerEntry.coordinates} · {summerEntry.temperature}
                </span>
                <button
                  type="button"
                  onClick={() => jumpToStage(2)}
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-[#FFE5A3]/55 bg-black/30 px-4 py-2 text-white backdrop-blur-sm transition-all duration-300 hover:scale-[1.03] hover:bg-white/20"
                >
                  <span>Tiếp tục sang Mùa THU ↓</span>
                </button>
              </div>
            </div>
          </section>

          {/* STAGE III · THU — Counter-Parallax Magazine Spread + Cormorant Garamond Letterpress */}
          <section
            id={autumnEntry.id}
            ref={(el) => {
              stageRefs.current[2] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div
              data-chapter-reveal
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
            >
              <div data-parallax-float="22" className="lg:col-span-7 will-change-transform">
                <span
                  data-chapter-item
                  className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em] text-[#F6B483]"
                >
                  03 · MÙA THU HOÀNG HÔN · 19°C
                </span>

                <div data-chapter-item>
                  <PoeticInkHeading
                    as="h2"
                    className="mt-3 text-[clamp(2.4rem,4.8vw,4.1rem)] font-medium leading-[1.08] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.4)]"
                  >
                    {autumnEntry.heading}
                  </PoeticInkHeading>
                </div>

                <div
                  data-chapter-rule
                  className="my-6 h-[1.5px] w-48 bg-gradient-to-r from-[#F6B483] to-transparent"
                />

                <p
                  data-chapter-item
                  className="font-display text-[17px] italic text-[#F8CFB0]"
                >
                  “{SEASON_THEMES["autumn-gold"].poeticLine}”
                </p>
              </div>

              <div
                data-chapter-item
                data-parallax-float="-28"
                className="lg:col-span-5 will-change-transform"
              >
                <div className="rounded-2xl border border-[#F6B483]/35 bg-[#1B100B]/62 p-7 shadow-[0_24px_60px_rgba(0,0,0,0.42)] backdrop-blur-md transition-all duration-500 hover:border-[#F6B483]/65">
                  <span className="font-telemetry block text-[9.5px] text-[#F6B483]">
                    {autumnEntry.topic} · {autumnEntry.temperature}
                  </span>
                  <p className="mt-4 text-[15.5px] leading-[1.9] text-[#FAF0E6]">
                    {autumnEntry.body}
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="font-telemetry text-[9px] text-white/65">
                      {autumnEntry.coordinates}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToStage(3)}
                      className="season-focus font-telemetry text-[9.5px] text-[#F6B483] transition-colors hover:text-white"
                    >
                      <HandDrawnInkText accentColor="#F6B483">
                        Bước vào Mùa ĐÔNG ↓
                      </HandDrawnInkText>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE IV · ĐÔNG — Crystalline Finale Gateway into /projects & /reflection */}
          <section
            id={winterEntry.id}
            ref={(el) => {
              stageRefs.current[3] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-24 pb-10 sm:px-10 lg:pr-28"
          >
            <div />

            <div data-chapter-reveal className="mx-auto my-auto max-w-3xl text-center">
              {/* Rotating 6-Pointed Crystalline Snowflake Emblem */}
              <div
                data-chapter-item
                className="mb-4 flex justify-center"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 48 48"
                  className="winter-crystal-spin h-9 w-9 text-[#CBE4FF]"
                >
                  <g
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                  >
                    <line x1="24" y1="4" x2="24" y2="44" />
                    <line x1="6.7" y1="14" x2="41.3" y2="34" />
                    <line x1="6.7" y1="34" x2="41.3" y2="14" />
                    <circle cx="24" cy="24" r="4.5" opacity="0.65" />
                  </g>
                </svg>
              </div>

              <span
                data-chapter-item
                className="font-telemetry inline-flex items-center gap-2 rounded-full border border-[#BFE0FF]/40 bg-[#0D1A2B]/50 px-4 py-1 text-[10px] text-[#D4ECFF] backdrop-blur-md"
              >
                04 / 04 · MÙA ĐÔNG TĨNH TẠI · -2°C
              </span>

              <div data-chapter-item>
                <FrostCrystalHeading
                  as="h2"
                  className="mt-5 text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1.12]"
                >
                  {winterEntry.heading}
                </FrostCrystalHeading>
              </div>

              <p
                data-chapter-item
                className="font-poetic mt-4 text-[clamp(1.25rem,2.1vw,1.7rem)] italic text-[#DCEEFF]"
              >
                “{SEASON_THEMES["winter-snow"].poeticLine}”
              </p>

              <div
                data-chapter-rule
                className="mx-auto my-6 h-[1px] w-44 bg-gradient-to-r from-transparent via-[#CBE4FF] to-transparent"
              />

              <p
                data-chapter-item
                className="mx-auto max-w-2xl rounded-2xl border border-[#CBE4FF]/28 bg-[#0B1624]/50 p-7 text-left text-[16px] leading-[1.9] text-[#EDF5FC] shadow-[0_22px_60px_rgba(4,12,24,0.48)] backdrop-blur-md sm:text-center"
              >
                {winterEntry.body}
              </p>

              <div
                data-chapter-item
                className="mt-8 flex flex-wrap items-center justify-center gap-4"
              >
                <WeatherLink
                  href="/projects"
                  targetSeason="spring-rain"
                  className="cta-sheen-btn season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_14px_38px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-[1.04]"
                >
                  <span>Bước vào Hành lang 07 Dự án (Thẻ 3D) →</span>
                </WeatherLink>
                <WeatherLink
                  href="/reflection"
                  targetSeason="dawn-rainbow"
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-[#F8D8A8]/55 bg-[#0D1A2B]/55 px-6 py-3.5 font-telemetry text-[10.5px] text-[#FFE8C8] backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:bg-white/15"
                >
                  <span>Đón Bình minh 4 Mùa →</span>
                </WeatherLink>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/65">
              <span>04 / 04 · HẾT VÒNG BỐN MÙA GIỚI THIỆU</span>
              <button
                type="button"
                onClick={() => jumpToStage(0)}
                className="season-focus text-white/80 transition-colors hover:text-white"
              >
                ↑ TRỞ LẠI MÙA XUÂN
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
