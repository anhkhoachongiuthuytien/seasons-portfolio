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
  WindBreathHeading,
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

interface PondRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * `/` — Seamless Pure-Spring Opening -> Continuous Scroll Cinema (Xuân → Hạ → Thu → Đông)
 * Every season now carries its own signature interactive atmosphere + distinct typographic identity:
 * - Xuân: Interactive Pond Raindrop Ripples + Fraunces Silk Mask Reveal + Ghost Watermark
 * - Hạ:   Mouse-Tracking Golden Sunbeam Lens-Flare + Space Grotesk Sunbeam Shimmer + Outline Numeral
 * - Thu:  Asymmetric Editorial Magazine Pull-Quote + Cormorant Garamond Italic Letterpress
 * - Đông: Interactive Frost-Melt Cursor Clearing + Glacial Frost Crystal Shimmer
 */
export function FourSeasonsHomeClient() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [pointer, setPointer] = useState({ nx: 0, ny: 0, px: 50, py: 45 });
  const [ripples, setRipples] = useState<PondRipple[]>([]);

  const journeyRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const lastRippleRef = useRef(0);
  const rippleIdRef = useRef(0);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeSeasonId = SEASON_STAGES[activeStageIdx] ?? "spring-rain";
  const activeTheme = SEASON_THEMES[activeSeasonId];
  const activeMeta = FOUR_CURTAIN_SEASONS[activeStageIdx] ?? FOUR_CURTAIN_SEASONS[0];

  useEffect(() => {
    setWeather({
      activeSeason: activeSeasonId,
      horizontalVelocity: 0,
      seasonProgress: stageProgress,
    });
  }, [activeSeasonId, stageProgress, setWeather]);

  useEffect(() => {
    const onScroll = () => {
      const vhMid = window.innerHeight * 0.48;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;

      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= vhMid && r.bottom >= vhMid) {
          bestIdx = idx;
          bestDist = -1;
          return;
        }
        if (bestDist < 0) return;
        const dist = Math.abs(r.top + r.height * 0.5 - vhMid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveStageIdx(bestIdx);

      const journey = journeyRef.current;
      if (journey) {
        const jr = journey.getBoundingClientRect();
        const total = Math.max(1, jr.height - window.innerHeight);
        setStageProgress(Math.max(0, Math.min(1, -jr.top / total)));
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let ctx: gsap.Context | undefined;
    if (
      journeyRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ctx = gsap.context(() => {
        const panels = journeyRef.current?.querySelectorAll<HTMLElement>(
          "[data-chapter-reveal]"
        );
        panels?.forEach((panel) => {
          const line = panel.querySelector<HTMLElement>("[data-chapter-rule]");
          gsap.fromTo(
            panel,
            { opacity: 0.25, y: 36 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: panel,
                start: "top 82%",
                once: true,
              },
            }
          );
          if (line) {
            gsap.fromTo(
              line,
              { scaleX: 0, transformOrigin: "left center" },
              {
                scaleX: 1,
                duration: 0.9,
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
      }, journeyRef);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
    };
  }, []);

  const spawnRipple = (clientX: number, clientY: number, force = false) => {
    if (activeStageIdx !== 0) return;
    const now = performance.now();
    if (!force && now - lastRippleRef.current < 340) return;
    lastRippleRef.current = now;
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-6), { id, x: clientX, y: clientY }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1700);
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
      {/* CONTINUOUS 4-SEASON SCROLL CINEMA (XUÂN → HẠ → THU → ĐÔNG)        */}
      {/* ================================================================= */}
      <div
        ref={journeyRef}
        onMouseMove={(e) => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          setPointer({
            nx: e.clientX / w - 0.5,
            ny: e.clientY / h - 0.5,
            px: (e.clientX / w) * 100,
            py: (e.clientY / h) * 100,
          });
          spawnRipple(e.clientX, e.clientY, false);
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("a, button")) {
            spawnRipple(e.clientX, e.clientY, true);
          }
        }}
        className="relative w-full bg-[#0e161d] text-white"
      >
        {/* Sticky 100vh Full-Bleed Cross-Fading Makoto Shinkai Backdrop */}
        <div className="sticky top-0 z-0 h-screen w-full overflow-hidden">
          {SEASON_STAGES.map((seasonId, idx) => {
            const st = SEASON_THEMES[seasonId];
            const isCur = idx === activeStageIdx;
            return (
              <div
                key={seasonId}
                aria-hidden={!isCur}
                className={`pointer-events-none absolute -inset-4 transition-opacity duration-[1050ms] ease-out ${
                  isCur ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  transform: `translate3d(${(pointer.nx * -16).toFixed(1)}px, ${(pointer.ny * -12).toFixed(1)}px, 0) scale(${isCur ? 1.03 : 1.09})`,
                  transition: "transform 550ms ease-out, opacity 1050ms ease-out",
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

          {/* Calibrated Cinema Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(8,14,20,0.80)_0%,rgba(8,14,20,0.46)_54%,rgba(8,14,20,0.62)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080e14]/82 via-transparent to-[#080e14]/45"
          />

          {/* Rich 60fps Signature Per-Season Canvas Atmosphere (Petals, God-rays, Maple Leaves, Bokeh Snow) */}
          <SeasonAtmosphericFX
            seasonId={activeSeasonId}
            className="!absolute !inset-0 !z-10"
          />

          {/* SEASON-SPECIFIC INTERACTIVE ATMOSPHERE OVERLAYS */}
          {/* 1. Spring Interactive Pond Raindrop Ripples */}
          {activeStageIdx === 0 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {ripples.map((rp) => (
                <span
                  key={rp.id}
                  className="pond-ripple-ring absolute h-20 w-20 rounded-full border border-[#F8C4D4]/65"
                  style={{ left: rp.x, top: rp.y }}
                />
              ))}
            </div>
          )}

          {/* 2. Summer Mouse-Tracking Volumetric Sunbeam Flare */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 1 ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background: `radial-gradient(520px circle at ${pointer.px.toFixed(1)}% ${pointer.py.toFixed(1)}%, rgba(255,232,168,0.28), rgba(140,210,255,0.10) 45%, transparent 72%)`,
            }}
          />

          {/* 3. Autumn Warm Amber Sunset Glow */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 2 ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background: `radial-gradient(600px circle at ${(100 - pointer.px * 0.5).toFixed(1)}% 32%, rgba(235,125,52,0.24), transparent 68%)`,
            }}
          />

          {/* 4. Winter Interactive Frost-Melt Glass Vignette (Cursor gently melts edge frost!) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-1000 ${
              activeStageIdx === 3 ? "opacity-100" : "opacity-0"
            }`}
            style={{
              boxShadow: "inset 0 0 110px rgba(210, 232, 255, 0.34)",
              background: `radial-gradient(360px circle at ${pointer.px.toFixed(1)}% ${pointer.py.toFixed(1)}%, rgba(255,255,255,0.14), transparent 65%)`,
            }}
          />

          {/* Giant Parallax Hollow Ghost Season Watermark behind content */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              className="font-poetic text-outline-ghost whitespace-nowrap text-[clamp(8rem,22vw,20rem)] font-semibold italic tracking-tight opacity-55 transition-all duration-700"
              style={{
                transform: `translate3d(${(pointer.nx * 36).toFixed(1)}px, ${(pointer.ny * 18).toFixed(1)}px, 0)`,
              }}
            >
              {activeMeta.nameVi}
            </span>
          </div>

          {/* Top-Right Live Scramble Season Telemetry (tucked neatly below top Horizon bar) */}
          <div className="pointer-events-none absolute top-20 right-5 z-20 hidden items-center gap-3 rounded-full border border-white/25 bg-black/32 px-4 py-1.5 backdrop-blur-md sm:right-10 sm:flex">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-500"
              style={{ backgroundColor: activeTheme.accentHex }}
            />
            <ScrambleTelemetry
              text={`${activeMeta.roman} / IV · ${activeTheme.labelVi} · ${activeTheme.temperatureLabel}`}
              className="text-[10px] text-white/95"
            />
          </div>

          {/* Right-Edge Minimal Hairline Scroll Rail */}
          <aside
            aria-label="Tiến độ 4 mùa"
            className="pointer-events-auto absolute top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-5 sm:right-8 lg:flex"
          >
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
                        ? "h-8 w-[3px] bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]"
                        : "h-2.5 w-[2px] bg-white/40 group-hover:bg-white/80"
                    }`}
                  />
                </button>
              );
            })}
          </aside>
        </div>

        {/* =============================================================== */}
        {/* FOREGROUND 4-SEASON CHAPTERS (EACH WITH UNIQUE TYPOGRAPHY!)     */}
        {/* =============================================================== */}
        <div className="relative z-30 -mt-[100vh]">
          {/* STAGE I · XUÂN — Fraunces Silk Mask + Cormorant Poetic Quote + Pond Ripples */}
          <section
            id={springEntry.id}
            ref={(el) => {
              stageRefs.current[0] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-20 pb-12 sm:px-10 sm:pt-24"
          >
            <header className="flex items-center gap-3">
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

            <div className="my-auto grid grid-cols-1 items-end gap-8 py-6 lg:grid-cols-12 lg:items-center lg:pr-20">
              <div className="lg:col-span-7">
                <div className="mb-5 flex items-center gap-5">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-[2.5px] border-white/90 shadow-[0_16px_42px_rgba(0,0,0,0.5)] ring-4 ring-white/15 sm:h-36 sm:w-36">
                    <Image
                      src={OWNER_PROFILE.avatarImage}
                      alt={OWNER_PROFILE.fullName}
                      fill
                      priority
                      sizes="160px"
                      className="object-cover"
                    />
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

                <p className="font-poetic mt-4 max-w-[34ch] text-[clamp(1.35rem,2.2vw,1.85rem)] italic leading-[1.38] text-[#FFE8F0]">
                  {OWNER_PROFILE.quote}
                </p>

                <p className="mt-3.5 max-w-xl text-[15px] leading-[1.78] text-white/86">
                  {springEntry.body}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => jumpToStage(1)}
                    className="season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.03]"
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

              {/* Right Spring Editorial Stamp */}
              <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                <div className="max-w-xs border-l border-[#F8C4D4]/45 pl-6 text-left">
                  <span className="font-telemetry block text-[9.5px] text-[#F8C4D4]">
                    {springEntry.stampCode}
                  </span>
                  <h2 className="font-poetic mt-2 text-3xl font-medium italic leading-snug text-white">
                    {springEntry.heading}
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-white/76">
                    Rê hoặc bấm nhẹ lên mặt hồ mưa để gợn sóng xuân — rồi cuộn xuống đón nắng Hạ.
                  </p>
                  <span className="font-telemetry mt-5 block text-[9px] text-white/60">
                    {springEntry.coordinates} · {springEntry.temperature}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/65">
              <span>01 / 04 · MÙA XUÂN · CHẠM HỒ ĐỂ TẠO GỢN SÓNG</span>
              <span>CUỘN XUỐNG ĐỂ SANG MÙA HẠ ↓</span>
            </div>
          </section>

          {/* STAGE II · HẠ — Architectural Space Grotesk Sunbeam Shimmer + Hollow Numeral 02 */}
          <section
            id={summerEntry.id}
            ref={(el) => {
              stageRefs.current[1] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-24"
          >
            <div data-chapter-reveal className="max-w-2xl lg:ml-auto">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em] text-[#FFE5A3]">
                    MÙA II · HẠ RỰC RỠ · 31°C
                  </span>
                  <span className="font-telemetry mt-1 block text-[9.5px] text-white/70">
                    {summerEntry.topic} · {SEASON_THEMES["summer-clouds"].windLabel}
                  </span>
                </div>
                <span className="font-arch text-outline-ghost text-[clamp(3.8rem,7vw,6.4rem)] font-bold leading-none">
                  02
                </span>
              </div>

              <div
                data-chapter-rule
                className="my-5 h-[2px] w-full bg-gradient-to-r from-[#FFE5A3] via-white/40 to-transparent"
              />

              <SunbeamShimmerHeading
                as="h2"
                className="text-[clamp(2.1rem,4.2vw,3.5rem)] font-bold leading-[1.12]"
              >
                {summerEntry.heading}
              </SunbeamShimmerHeading>

              <p className="font-poetic mt-4 text-[clamp(1.3rem,2vw,1.65rem)] italic text-[#FFF1C9]">
                “{SEASON_THEMES["summer-clouds"].poeticLine}”
              </p>

              <p className="mt-6 border-l-2 border-[#FFE5A3]/75 bg-black/28 py-5 pr-6 pl-6 text-[16px] leading-[1.88] text-white/94 backdrop-blur-md">
                {summerEntry.body}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-telemetry text-[9.5px] text-white/80">
                <span>
                  {summerEntry.coordinates} · {summerEntry.temperature}
                </span>
                <button
                  type="button"
                  onClick={() => jumpToStage(2)}
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-[#FFE5A3]/50 bg-black/28 px-4 py-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <span>Tiếp tục sang Mùa THU ↓</span>
                </button>
              </div>
            </div>
          </section>

          {/* STAGE III · THU — Asymmetric Magazine Pull-Quote + Cormorant Garamond Italic Letterpress */}
          <section
            id={autumnEntry.id}
            ref={(el) => {
              stageRefs.current[2] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-24"
          >
            <div
              data-chapter-reveal
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <span className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em] text-[#F6B483]">
                  03 · MÙA THU HOÀNG HÔN · 19°C
                </span>

                <PoeticInkHeading
                  as="h2"
                  className="mt-3 text-[clamp(2.4rem,4.8vw,4.1rem)] font-medium leading-[1.08] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.4)]"
                >
                  {autumnEntry.heading}
                </PoeticInkHeading>

                <div
                  data-chapter-rule
                  className="my-6 h-[1.5px] w-48 bg-gradient-to-r from-[#F6B483] to-transparent"
                />

                <p className="font-display text-[17px] italic text-[#F8CFB0]">
                  “{SEASON_THEMES["autumn-gold"].poeticLine}”
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#F6B483]/30 bg-[#1B100B]/58 p-7 backdrop-blur-md">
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

          {/* STAGE IV · ĐÔNG — Interactive Frost-Melt Glass + Glacial Frost Crystal Typography */}
          <section
            id={winterEntry.id}
            ref={(el) => {
              stageRefs.current[3] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-24"
          >
            <div data-chapter-reveal className="mx-auto max-w-3xl text-center">
              <span className="font-telemetry inline-flex items-center gap-2 rounded-full border border-[#BFE0FF]/35 bg-[#0D1A2B]/45 px-4 py-1 text-[10px] text-[#D4ECFF] backdrop-blur-md">
                04 / 04 · MÙA ĐÔNG TĨNH TẠI · -2°C
              </span>

              <FrostCrystalHeading
                as="h2"
                className="mt-5 text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1.12]"
              >
                {winterEntry.heading}
              </FrostCrystalHeading>

              <p className="font-poetic mt-4 text-[clamp(1.25rem,2.1vw,1.7rem)] italic text-[#DCEEFF]">
                “{SEASON_THEMES["winter-snow"].poeticLine}”
              </p>

              <div
                data-chapter-rule
                className="mx-auto my-6 h-[1px] w-40 bg-gradient-to-r from-transparent via-[#CBE4FF] to-transparent"
              />

              <p className="mx-auto max-w-2xl rounded-2xl border border-[#CBE4FF]/25 bg-[#0B1624]/45 p-7 text-left text-[16px] leading-[1.9] text-[#EDF5FC] backdrop-blur-md sm:text-center">
                {winterEntry.body}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#du-an-bon-mua"
                  className="season-focus inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-xl transition-transform hover:scale-[1.03]"
                >
                  <span>Xem 07 Dự Án Thực Hành ↓</span>
                </a>
                <WeatherLink
                  href="/projects"
                  targetSeason="winter-snow"
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 font-telemetry text-[10.5px] text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <span>Mở Sân khấu Thẻ 3D →</span>
                </WeatherLink>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ================================================================= */}
      {/* ACT 2 (FINALE ON `/`): VISUAL 07-PROJECT FILMSTRIP GATEWAY        */}
      {/* ================================================================= */}
      <section
        id="du-an-bon-mua"
        className="journal-grid-bg relative z-30 w-full bg-[#F6F2EC] px-5 pt-24 pb-24 text-[#1E2421] sm:px-10"
      >
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1E2421]/15 pb-8">
            <div>
              <span className="font-telemetry text-[10px] font-semibold text-[#2F6699]">
                SAU BỐN MÙA GIỚI THIỆU · 07 KHUNG CỬA SỔ THỜI TIẾT
              </span>
              <WindBreathHeading
                as="h2"
                className="mt-2 text-[clamp(1.85rem,3.4vw,2.85rem)] font-medium text-[#1E2421]"
              >
                Khám phá 07 Dự Án Thực Hành
              </WindBreathHeading>
            </div>

            <WeatherLink
              href="/projects"
              targetSeason="spring-rain"
              className="season-focus rounded-full bg-[#1E2421] px-6 py-3 font-telemetry text-[10.5px] text-[#F6F2EC] transition-transform duration-300 hover:scale-[1.03]"
            >
              Mở Sân khấu Thẻ 3D →
            </WeatherLink>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECTS.map((proj) => {
              const st = SEASON_THEMES[proj.seasonId];
              return (
                <WeatherLink
                  key={proj.slug}
                  href={`/projects/${proj.slug}`}
                  targetSeason={proj.seasonId}
                  className="season-focus group relative flex h-52 flex-col justify-between overflow-hidden rounded-xl border border-[#1E2421]/14 p-5 text-white shadow-[0_14px_36px_rgba(30,36,33,0.12)]"
                >
                  <Image
                    src={proj.projectImage}
                    alt={proj.title}
                    fill
                    sizes="(max-width: 640px) 92vw, 320px"
                    className="object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/84 via-black/32 to-black/26"
                  />
                  <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px] text-white/90">
                    <span>
                      {proj.code} · {st.shortSeasonVi}
                    </span>
                    <span>{st.temperatureLabel}</span>
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-display text-[17px] font-medium leading-snug text-white">
                      {proj.title}
                    </h3>
                    <span className="font-telemetry mt-2 inline-block text-[9px] text-white/80 transition-transform duration-300 group-hover:translate-x-1">
                      Mở hồ sơ gốc →
                    </span>
                  </div>
                </WeatherLink>
              );
            })}

            <WeatherLink
              href="/reflection"
              targetSeason="dawn-rainbow"
              className="season-focus group relative flex h-52 flex-col justify-between overflow-hidden rounded-xl border border-[#C96A32]/40 p-5 text-white shadow-[0_14px_36px_rgba(30,36,33,0.12)]"
            >
              <Image
                src={withBasePath("/images/projects/dawn-finale.jpg")}
                alt="Bình minh sau bão"
                fill
                sizes="(max-width: 640px) 92vw, 320px"
                className="object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-black/24"
              />
              <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px] text-white/90">
                <span>TỔNG KẾT · BÌNH MINH</span>
                <span>21°C</span>
              </div>
              <div className="relative z-10">
                <h3 className="font-display text-[17px] font-medium leading-snug text-white">
                  Bình minh sau bão & Chiêm nghiệm 4 Mùa
                </h3>
                <span className="font-telemetry mt-2 inline-block text-[9px] text-white/85 transition-transform duration-300 group-hover:translate-x-1">
                  Xem bức toàn cảnh →
                </span>
              </div>
            </WeatherLink>
          </div>
        </div>
      </section>
    </div>
  );
}
