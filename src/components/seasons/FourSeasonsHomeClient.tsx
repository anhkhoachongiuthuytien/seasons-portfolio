"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS } from "@/data/portfolio";
import {
  FOUR_CURTAIN_SEASONS,
  SEASON_THEMES,
  type SeasonId,
} from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { smoothScrollTo } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import { SeasonAtmosphericFX } from "@/components/weather/SeasonAtmosphericFX";
import { FrostWipeWindow } from "@/components/weather/FrostWipeWindow";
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
  "rgba(248, 196, 212, 0.16)",
  "rgba(255, 224, 152, 0.16)",
  "rgba(246, 174, 120, 0.16)",
  "rgba(196, 228, 255, 0.16)",
];

interface PondRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * `/` — Editorial 4-Season Scroll Cinema (Zero AI Glass Text Boxes!)
 * Each season has its own unmistakable photographic architecture inspired by Codrops:
 * - Xuân: Tall Architectural Arched Window (`proj-1-spring.jpg`) + wet-glass rain streaks + rotating avatar halo
 * - Hạ:   3-Slice Vertical Staggered Parallax Gallery (`ScrollBasedLayoutAnimations` `#gallery-slices`)
 * - Thu:  Overlapping Asymmetric Lookbook Diptych (`proj-4-autumn.jpg` + `proj-5-mist.jpg`) in counter-parallax
 * - Đông: Interactive Wipe-to-Melt Frosted Glass Window (`FrostWipeWindow` canvas over `proj-6-winter.jpg`)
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

      const progress = smoothScrollFloatRef.current;
      const nearestIdx = Math.max(
        0,
        Math.min(SEASON_STAGES.length - 1, Math.round(progress))
      );
      if (nearestIdx !== activeStageRef.current) {
        activeStageRef.current = nearestIdx;
        setActiveStageIdx(nearestIdx);
      }

      for (let i = 0; i < SEASON_STAGES.length; i++) {
        const layer = bgLayerRefs.current[i];
        if (!layer) continue;
        const dist = progress - i;
        const absDist = Math.abs(dist);
        // Smooth S-curve optical cross-dissolve + subtle focus-pull blur on crossing
        const linear = Math.max(0, Math.min(1, 1 - absDist * 1.04));
        const opacity = linear * linear * (3 - 2 * linear);
        const kenBurnsScale = reduced
          ? 1.03
          : 1.025 + Math.min(0.11, absDist * 0.08) + (dist > 0 ? dist * 0.03 : 0);
        const dollyY = reduced ? 0 : dist * -24;
        const mx = reduced ? 0 : sp.nx * -20;
        const my = reduced ? 0 : sp.ny * -13;
        const focusBlur = reduced ? 0 : Math.min(5, absDist * 4.2);

        layer.style.opacity = opacity.toFixed(3);
        layer.style.filter = focusBlur > 0.15 ? `blur(${focusBlur.toFixed(1)}px)` : "none";
        layer.style.transform = `translate3d(${mx.toFixed(1)}px, ${(my + dollyY).toFixed(1)}px, 0) scale(${kenBurnsScale.toFixed(4)})`;
      }

      const veil = transitionVeilRef.current;
      if (veil) {
        const frac = progress - Math.floor(progress);
        const boundaryPulse = Math.sin(frac * Math.PI);
        const veilIdx = Math.min(
          TRANSITION_VEIL_COLORS.length - 1,
          Math.floor(progress)
        );
        veil.style.opacity = (boundaryPulse * 0.24).toFixed(3);
        veil.style.background = `radial-gradient(ellipse 90% 60% at 50% 42%, ${TRANSITION_VEIL_COLORS[veilIdx]}, transparent 74%)`;
      }

      const ghost = ghostTextRef.current;
      if (ghost) {
        const gx = reduced ? 0 : sp.nx * 40;
        const gy = reduced ? 0 : sp.ny * 20 + (progress - nearestIdx) * -30;
        ghost.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      }

      const fill = railFillRef.current;
      if (fill) {
        const pct = Math.max(0, Math.min(100, (progress / 3) * 100));
        fill.style.height = `${pct.toFixed(1)}%`;
      }

      if (summerFlareRef.current) {
        summerFlareRef.current.style.background = `radial-gradient(560px circle at ${sp.px.toFixed(1)}% ${sp.py.toFixed(1)}%, rgba(255,232,168,0.24), rgba(140,210,255,0.10) 44%, transparent 72%)`;
      }
      if (autumnGlowRef.current) {
        autumnGlowRef.current.style.background = `radial-gradient(640px circle at ${(100 - sp.px * 0.45).toFixed(1)}% ${(28 + sp.py * 0.25).toFixed(1)}%, rgba(235,125,52,0.22), transparent 68%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    // Codrops-inspired GSAP entrance, clip-path reveals, inner counter-scale & parallax slices
    let ctx: gsap.Context | undefined;
    if (journeyRef.current && !reduced) {
      ctx = gsap.context(() => {
        const heroEls = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-hero-enter]"
        );
        if (heroEls && heroEls.length > 0) {
          gsap.fromTo(
            heroEls,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        }

        // Architectural Image Aperture Clip-Path + Counter-Scale Reveals (`ScrollBasedLayoutAnimations`)
        const apertures = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-aperture-reveal]"
        );
        apertures?.forEach((ap) => {
          const innerImg = ap.querySelector<HTMLElement>("[data-aperture-img]");
          gsap.fromTo(
            ap,
            { clipPath: "inset(14% 0% 14% 0%)", opacity: 0.35 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 1.05,
              ease: "expo.out",
              clearProps: "clipPath,opacity",
              scrollTrigger: {
                trigger: ap,
                start: "top 84%",
                once: true,
              },
            }
          );
          if (innerImg) {
            gsap.fromTo(
              innerImg,
              { scale: 1.24 },
              {
                scale: 1.0,
                ease: "none",
                scrollTrigger: {
                  trigger: ap,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              }
            );
          }
        });

        // Chapter Staggered Editorial Text & Animated Rules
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
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.78,
                stagger: 0.075,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 82%",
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
                duration: 0.95,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }
        });

        // Continuous Scroll-Scrubbed Parallax for Slices & Diptych Plates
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
    if (el) smoothScrollTo(el, { duration: 1.45 });
  };

  const [springEntry, summerEntry, autumnEntry, winterEntry] =
    OWNER_PROFILE.journalEntries;

  return (
    <div className="relative w-full">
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
          if (!(e.target as HTMLElement).closest("a, button, canvas")) {
            spawnRipple(e.clientX, e.clientY, true);
          }
        }}
        className="relative w-full bg-[#0c131b] text-white"
      >
        {/* Sticky 100vh Full-Bleed Continuous Cross-Dissolving Backdrop */}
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
                  className="object-cover"
                />
              </div>
            );
          })}

          {/* Calibrated Editorial Scrim — deep enough for frameless typography without needing text boxes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(7,12,18,0.84)_0%,rgba(7,12,18,0.52)_52%,rgba(7,12,18,0.72)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C12]/86 via-transparent to-[#070C12]/48"
          />

          <div
            ref={transitionVeilRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0 mix-blend-screen"
          />

          <SeasonAtmosphericFX
            seasonId={activeSeasonId}
            interactive
            className="!absolute !inset-0 !z-10"
          />

          {/* Spring Interactive Double-Concentric Pond Ripples */}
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

          <div
            ref={summerFlareRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 1 ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            ref={autumnGlowRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 2 ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Giant Parallax Hollow Ghost Season Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              ref={ghostTextRef}
              className="font-poetic text-outline-ghost whitespace-nowrap text-[clamp(8rem,22vw,20rem)] font-semibold italic tracking-tight opacity-45 will-change-transform"
            >
              {activeMeta.nameVi}
            </span>
          </div>

          {/* Top-Right Live Telemetry */}
          <div className="pointer-events-none absolute top-20 right-5 z-20 hidden items-center gap-3 rounded-full border border-white/22 bg-black/38 px-4 py-1.5 backdrop-blur-md sm:right-10 sm:flex">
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

          {/* Right-Edge Continuous Progress Rail */}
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
        {/* 4 BESPOKE PHOTOGRAPHIC EDITORIAL CHAPTERS (ZERO AI GLASS BOXES) */}
        {/* =============================================================== */}
        <div className="relative z-30 -mt-[100vh]">
          {/* STAGE I · XUÂN — Pure Typographic Hero + Tall Arched Sakura Aperture Window */}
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

            <div className="my-auto grid grid-cols-1 items-center gap-10 py-6 lg:grid-cols-12 lg:pr-20">
              {/* Left 7 Cols: Frameless Portrait + Editorial Typography */}
              <div className="lg:col-span-7">
                <div data-hero-enter className="mb-5 flex items-center gap-5">
                  <div className="group/avt relative h-28 w-28 shrink-0 sm:h-34 sm:w-34">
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
                  className="font-display text-[clamp(2.5rem,5.1vw,4.5rem)] font-medium leading-[1.06] tracking-tight text-white drop-shadow-[0_8px_36px_rgba(0,0,0,0.45)]"
                />

                <p
                  data-hero-enter
                  className="font-poetic mt-4 max-w-[34ch] text-[clamp(1.32rem,2.1vw,1.8rem)] italic leading-[1.38] text-[#FFE8F0]"
                >
                  {OWNER_PROFILE.quote}
                </p>

                <p
                  data-hero-enter
                  className="mt-3.5 max-w-xl text-[15px] leading-[1.8] text-white/86"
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
                    className="cta-sheen-btn season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_12px_32px_rgba(0,0,0,0.3)] transition-transform duration-300 hover:scale-[1.04]"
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

              {/* Right 5 Cols: SIGNATURE ARCHED SAKURA WINDOW APERTURE */}
              <div
                data-hero-enter
                className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end"
              >
                <WeatherLink
                  href="/projects/du-an-1"
                  targetSeason="spring-rain"
                  className="season-focus group block w-full max-w-[360px]"
                >
                  <div className="codrops-plate relative aspect-[3/4] w-full overflow-hidden rounded-t-[190px] rounded-b-[14px] border border-white/35 shadow-[0_32px_84px_rgba(0,0,0,0.58)]">
                    <div className="codrops-plate-img relative h-full w-full">
                      <Image
                        src={PROJECTS[0].projectImage}
                        alt="Cây hoa anh đào nở rộ mùa xuân"
                        fill
                        priority
                        sizes="380px"
                        className="object-cover"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09121a]/75 via-transparent to-transparent" />
                    {/* Subtle wet-glass rain streaks sliding across the arched window */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden opacity-55"
                    >
                      <span className="wet-glass-streak absolute top-0 left-[28%] h-20 w-[1.5px] rounded-full bg-white/70" />
                      <span
                        className="wet-glass-streak absolute top-0 left-[68%] h-24 w-[1.5px] rounded-full bg-white/60"
                        style={{ animationDelay: "1.2s" }}
                      />
                    </div>
                    <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between text-white">
                      <div>
                        <span className="font-telemetry block text-[9px] text-[#F8C4D4]">
                          {springEntry.stampCode} · WS-01
                        </span>
                        <span className="font-poetic text-xl italic">
                          {springEntry.heading}
                        </span>
                      </div>
                      <span className="font-telemetry shrink-0 whitespace-nowrap text-[9px] text-white/85 transition-transform duration-300 group-hover:translate-x-1">
                        Xem →
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between font-telemetry text-[9px] text-white/65">
                    <span>{springEntry.coordinates}</span>
                    <span>CHẠM HỒ ĐỂ BUNG HOA ĐÀO</span>
                  </div>
                </WeatherLink>
              </div>
            </div>

            <div
              data-hero-enter
              className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/68"
            >
              <span>01 / 04 · MÙA XUÂN · KHUNG VÒM HOA ĐÀO</span>
              <button
                type="button"
                onClick={() => jumpToStage(1)}
                className="season-focus inline-flex items-center gap-3 text-white/82 transition-colors hover:text-white"
              >
                <span>CUỘN XUỐNG ĐỂ SANG MÙA HẠ</span>
                <span className="relative h-6 w-[1.5px] overflow-hidden rounded-full bg-white/25">
                  <span className="scroll-cue-drop absolute inset-x-0 top-0 h-3 rounded-full bg-[#F8C4D4]" />
                </span>
              </button>
            </div>
          </section>

          {/* STAGE II · HẠ — Codrops 3-Slice Vertical Staggered Parallax Gallery + Frameless Typography */}
          <section
            id={summerEntry.id}
            ref={(el) => {
              stageRefs.current[1] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 pt-32 pb-20 sm:px-10 lg:pr-28"
          >
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left 6 Cols: 3-SLICE STAGGERED VERTICAL CINEMA GALLERY (Codrops #gallery-slices) */}
              <div className="grid grid-cols-3 items-center gap-3 sm:gap-4 lg:col-span-6">
                {[
                  {
                    src: PROJECTS[1].projectImage,
                    alt: "Biển xanh bến gỗ nắng hạ",
                    code: "WS-02",
                    href: "/projects/du-an-2",
                    season: "summer-clouds" as const,
                    parallax: 36,
                    heightCls: "h-[280px] sm:h-[360px] mt-10",
                  },
                  {
                    src: SEASON_THEMES["summer-clouds"].sceneImage,
                    alt: "Mây trắng trời xanh mùa hạ",
                    code: "31°C",
                    href: "/projects",
                    season: "summer-clouds" as const,
                    parallax: -28,
                    heightCls: "h-[330px] sm:h-[430px]",
                  },
                  {
                    src: PROJECTS[2].projectImage,
                    alt: "Mưa giông chiều hạ",
                    code: "WS-03",
                    href: "/projects/du-an-3",
                    season: "summer-storm" as const,
                    parallax: 44,
                    heightCls: "h-[270px] sm:h-[350px] -mt-6",
                  },
                ].map((slice) => (
                  <WeatherLink
                    key={slice.code}
                    href={slice.href}
                    targetSeason={slice.season}
                    data-parallax-float={slice.parallax}
                    data-aperture-reveal
                    className={`codrops-plate season-focus relative block overflow-hidden rounded-[14px] border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.45)] will-change-transform ${slice.heightCls}`}
                  >
                    <div
                      data-aperture-img
                      className="codrops-plate-img relative h-full w-full"
                    >
                      <Image
                        src={slice.src}
                        alt={slice.alt}
                        fill
                        sizes="(max-width: 768px) 30vw, 210px"
                        className="object-cover"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-transparent to-transparent" />
                    <span className="font-telemetry absolute bottom-3 left-3 text-[9px] text-[#FFE5A3]">
                      {slice.code}
                    </span>
                  </WeatherLink>
                ))}
              </div>

              {/* Right 6 Cols: Frameless Architectural Typography (ZERO glass card box!) */}
              <div data-chapter-reveal className="lg:col-span-6 lg:pl-6">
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
                  <span className="font-arch text-outline-ghost text-[clamp(3.6rem,6.6vw,5.8rem)] font-bold leading-none">
                    02
                  </span>
                </div>

                <div
                  data-chapter-rule
                  className="my-5 h-[1.5px] w-full bg-gradient-to-r from-[#FFE5A3] via-white/40 to-transparent"
                />

                <div data-chapter-item>
                  <SunbeamShimmerHeading
                    as="h2"
                    className="text-[clamp(2.1rem,4vw,3.35rem)] font-bold leading-[1.12]"
                  >
                    {summerEntry.heading}
                  </SunbeamShimmerHeading>
                </div>

                <p
                  data-chapter-item
                  className="font-poetic mt-4 text-[clamp(1.28rem,2vw,1.65rem)] italic text-[#FFF1C9]"
                >
                  “{SEASON_THEMES["summer-clouds"].poeticLine}”
                </p>

                <p
                  data-chapter-item
                  className="mt-5 max-w-xl text-[15.5px] leading-[1.9] text-white/88 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]"
                >
                  {summerEntry.body}
                </p>

                <div
                  data-chapter-item
                  className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/18 pt-5 font-telemetry text-[9.5px] text-white/80"
                >
                  <span>
                    {summerEntry.coordinates} · WS-02 & WS-03
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToStage(2)}
                    className="season-focus text-[#FFE5A3] transition-colors hover:text-white"
                  >
                    <HandDrawnInkText accentColor="#FFE5A3">
                      Tiếp tục sang Mùa THU ↓
                    </HandDrawnInkText>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE III · THU — Frameless Editorial Left + Overlapping Asymmetric Lookbook Diptych Right */}
          <section
            id={autumnEntry.id}
            ref={(el) => {
              stageRefs.current[2] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left 5 Cols: Clean Frameless Magazine Editorial */}
              <div data-chapter-reveal className="lg:col-span-5">
                <span
                  data-chapter-item
                  className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em] text-[#F6B483]"
                >
                  03 · MÙA THU HOÀNG HÔN · 19°C
                </span>

                <div data-chapter-item>
                  <PoeticInkHeading
                    as="h2"
                    className="mt-3 text-[clamp(2.35rem,4.4vw,3.85rem)] font-medium leading-[1.08] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.5)]"
                  >
                    {autumnEntry.heading}
                  </PoeticInkHeading>
                </div>

                <div
                  data-chapter-rule
                  className="my-6 h-[1.5px] w-44 bg-gradient-to-r from-[#F6B483] to-transparent"
                />

                <p
                  data-chapter-item
                  className="font-poetic text-[clamp(1.3rem,2vw,1.65rem)] italic text-[#F8CFB0]"
                >
                  “{SEASON_THEMES["autumn-gold"].poeticLine}”
                </p>

                <p
                  data-chapter-item
                  className="mt-5 text-[15.5px] leading-[1.9] text-[#FAF0E6]/90 drop-shadow-[0_2px_14px_rgba(0,0,0,0.7)]"
                >
                  {autumnEntry.body}
                </p>

                <div
                  data-chapter-item
                  className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/18 pt-5 font-telemetry text-[9.5px]"
                >
                  <span className="text-white/68">
                    {autumnEntry.coordinates} · {autumnEntry.temperature}
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToStage(3)}
                    className="season-focus text-[#F6B483] transition-colors hover:text-white"
                  >
                    <HandDrawnInkText accentColor="#F6B483">
                      Bước vào Mùa ĐÔNG ↓
                    </HandDrawnInkText>
                  </button>
                </div>
              </div>

              {/* Right 7 Cols: OVERLAPPING ASYMMETRIC LOOKBOOK DIPTYCH */}
              <div className="relative min-h-[400px] sm:min-h-[480px] lg:col-span-7">
                {/* Back Main Portrait Plate (WS-04 Crimson Maple) */}
                <WeatherLink
                  href="/projects/du-an-4"
                  targetSeason="autumn-gold"
                  data-parallax-float="-24"
                  data-aperture-reveal
                  className="codrops-plate season-focus relative ml-auto block aspect-[4/5] w-[78%] overflow-hidden rounded-[18px] border border-[#F6B483]/35 shadow-[0_32px_90px_rgba(0,0,0,0.58)] will-change-transform sm:w-[68%]"
                >
                  <div
                    data-aperture-img
                    className="codrops-plate-img relative h-full w-full"
                  >
                    <Image
                      src={PROJECTS[3].projectImage}
                      alt="Lá phong đỏ mùa thu"
                      fill
                      sizes="(max-width: 768px) 75vw, 480px"
                      className="object-cover"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/68 via-transparent to-black/25" />
                  <div className="absolute top-4 right-5 left-5 flex items-center justify-between font-telemetry text-[9.5px] text-white/95">
                    <span className="text-[#F6B483]">WS-04 · THU VÀNG</span>
                    <span>19°C</span>
                  </div>
                </WeatherLink>

                {/* Front Overlapping Counter-Parallax Plate (WS-05 Morning Valley Mist) */}
                <WeatherLink
                  href="/projects/du-an-5"
                  targetSeason="autumn-mist"
                  data-parallax-float="42"
                  data-aperture-reveal
                  className="codrops-plate season-focus absolute bottom-2 left-0 z-20 block aspect-[16/11] w-[58%] overflow-hidden rounded-[16px] border border-white/40 shadow-[0_28px_72px_rgba(0,0,0,0.68)] will-change-transform sm:bottom-6 sm:w-[52%]"
                >
                  <div
                    data-aperture-img
                    className="codrops-plate-img relative h-full w-full"
                  >
                    <Image
                      src={PROJECTS[4].projectImage}
                      alt="Thung lũng sương sớm mùa thu"
                      fill
                      sizes="(max-width: 768px) 55vw, 360px"
                      className="object-cover"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/76 via-transparent to-transparent" />
                  <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between font-telemetry text-[9px] text-white/95">
                    <span>WS-05 · SƯƠNG SỚM</span>
                    <span>13°C</span>
                  </div>
                </WeatherLink>
              </div>
            </div>
          </section>

          {/* STAGE IV · ĐÔNG — Frameless Crystalline Editorial + Interactive Frost-Wipe Window Canvas */}
          <section
            id={winterEntry.id}
            ref={(el) => {
              stageRefs.current[3] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-24 pb-10 sm:px-10 lg:pr-28"
          >
            <div />

            <div className="my-auto grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left 5 Cols: Pure Frameless Winter Editorial */}
              <div data-chapter-reveal className="lg:col-span-5">
                <div
                  data-chapter-item
                  className="inline-flex items-center gap-2.5 font-telemetry text-[10px] text-[#D4ECFF]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="winter-crystal-spin h-4 w-4 text-[#CBE4FF]"
                    aria-hidden="true"
                  >
                    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none">
                      <line x1="12" y1="2" x2="12" y2="22" />
                      <line x1="3.3" y1="7" x2="20.7" y2="17" />
                      <line x1="3.3" y1="17" x2="20.7" y2="7" />
                    </g>
                  </svg>
                  <span>04 / 04 · MÙA ĐÔNG TĨNH TẠI · -2°C</span>
                </div>

                <div data-chapter-item>
                  <FrostCrystalHeading
                    as="h2"
                    className="mt-4 text-[clamp(2.2rem,4.2vw,3.6rem)] font-medium leading-[1.1]"
                  >
                    {winterEntry.heading}
                  </FrostCrystalHeading>
                </div>

                <div
                  data-chapter-rule
                  className="my-5 h-[1px] w-44 bg-gradient-to-r from-[#CBE4FF] to-transparent"
                />

                <p
                  data-chapter-item
                  className="font-poetic text-[clamp(1.25rem,2vw,1.65rem)] italic text-[#DCEEFF]"
                >
                  “{SEASON_THEMES["winter-snow"].poeticLine}”
                </p>

                <p
                  data-chapter-item
                  className="mt-5 text-[15.5px] leading-[1.9] text-[#EDF5FC]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.68)]"
                >
                  {winterEntry.body}
                </p>

                <div
                  data-chapter-item
                  className="mt-7 flex flex-wrap items-center gap-4"
                >
                  <WeatherLink
                    href="/projects"
                    targetSeason="spring-rain"
                    className="cta-sheen-btn season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10px] font-semibold text-[#111922] shadow-[0_14px_38px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-[1.04]"
                  >
                    <span>Sân khấu 07 Dự án 3D →</span>
                  </WeatherLink>
                  <WeatherLink
                    href="/reflection"
                    targetSeason="dawn-rainbow"
                    className="season-focus font-telemetry text-[10px] text-[#FFE8C8] hover:text-white"
                  >
                    <HandDrawnInkText accentColor="#FFE8C8">
                      Sang Trang Tổng kết Tinh Mơ →
                    </HandDrawnInkText>
                  </WeatherLink>
                </div>
              </div>

              {/* Right 7 Cols: INTERACTIVE WIPE-TO-MELT FROSTED GLASS WINDOW */}
              <div className="lg:col-span-7">
                <FrostWipeWindow
                  imageSrc={PROJECTS[5].projectImage}
                  alt="Khung cửa tuyết đông tương tác lau băng"
                  code="WS-06 · WS-07"
                  label="TUYẾT ĐÔNG & CỰC QUANG (-2°C → -12°C)"
                  href="/projects/du-an-6"
                  seasonId="winter-snow"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/65">
              <span>04 / 04 · CỬA KÍNH BĂNG TƯƠNG TÁC</span>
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
