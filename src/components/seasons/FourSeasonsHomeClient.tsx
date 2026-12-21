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
import {
  HandDrawnInkText,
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

/**
 * `/` — Seamless Single-Season Opening (Mùa Xuân) -> Continuous Scroll Journey (Xuân → Hạ → Thu → Đông)
 * - At scroll 0%: Pure, uncluttered Mùa Xuân full-bleed cinema opening (no 4-season card grid!).
 * - Scrolling down smoothly cross-fades the full-screen Makoto Shinkai landscape, 3D WebGL weather,
 *   and bottom Horizon Weather Bar one season at a time: Xuân (18°C) → Hạ (31°C) → Thu (19°C) → Đông (-2°C).
 * - Ends with a clean visual 07-project filmstrip gateway.
 */
export function FourSeasonsHomeClient() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  const journeyRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeSeasonId = SEASON_STAGES[activeStageIdx] ?? "spring-rain";
  const activeTheme = SEASON_THEMES[activeSeasonId];
  const activeMeta = FOUR_CURTAIN_SEASONS[activeStageIdx] ?? FOUR_CURTAIN_SEASONS[0];

  // Sync live 3D WebGL weather particles & Bottom Horizon Weather Bar with current scrolled season
  useEffect(() => {
    setWeather({
      activeSeason: activeSeasonId,
      horizontalVelocity: 0,
      seasonProgress: stageProgress,
    });
  }, [activeSeasonId, stageProgress, setWeather]);

  // Continuous scroll observer across the 4 full-viewport seasonal chapters (Xuân -> Hạ -> Thu -> Đông)
  useEffect(() => {
    const onScroll = () => {
      const vhMid = window.innerHeight * 0.48;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;

      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        // If viewport center is inside this stage, prioritize it strongly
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
        const pct = Math.max(0, Math.min(1, -jr.top / total));
        setStageProgress(pct);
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
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: panel,
                start: "top 80%",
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
                duration: 0.95,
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
      }, journeyRef);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
    };
  }, []);

  const jumpToStage = (idx: number) => {
    const el = stageRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const springEntry = OWNER_PROFILE.journalEntries[0];
  const laterEntries = OWNER_PROFILE.journalEntries.slice(1); // Hạ, Thu, Đông

  return (
    <div className="relative w-full">
      {/* ================================================================= */}
      {/* CONTINUOUS 4-SEASON SCROLL CINEMA (XUÂN → HẠ → THU → ĐÔNG)        */}
      {/* Opens PURELY in Mùa Xuân; scrolling smoothly morphs to Hạ/Thu/Đông*/}
      {/* ================================================================= */}
      <div
        ref={journeyRef}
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
                className={`pointer-events-none absolute -inset-4 transition-all duration-[1100ms] ease-out ${
                  isCur ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  transform: `translate3d(${heroParallax.x.toFixed(1)}px, ${heroParallax.y.toFixed(1)}px, 0) scale(${isCur ? 1.03 : 1.09})`,
                  transition: "transform 600ms ease-out, opacity 1050ms ease-out",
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

          {/* Calibrated Cinema Scrim for effortless high-contrast typography in daylight & snow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(8,14,20,0.80)_0%,rgba(8,14,20,0.46)_54%,rgba(8,14,20,0.62)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080e14]/82 via-transparent to-[#080e14]/45"
          />

          {/* Top-Right Subtle Live Season Indicator (shows ONLY the current scrolled season) */}
          <div className="pointer-events-none absolute top-6 right-5 z-20 hidden items-center gap-3 rounded-full border border-white/25 bg-black/32 px-4 py-1.5 backdrop-blur-md sm:right-10 sm:flex">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-500"
              style={{ backgroundColor: activeTheme.accentHex }}
            />
            <span className="font-telemetry text-[10px] text-white/95">
              {activeMeta.roman} / IV · {activeTheme.labelVi} ·{" "}
              {activeTheme.temperatureLabel}
            </span>
          </div>

          {/* Right-Edge Minimal Hairline Scroll Rail (4 subtle ticks — clickable, zero bulky cards) */}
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

        {/* Scrolling Foreground Narrative Layers overlapping the Sticky 4-Season Backdrop */}
        <div
          onMouseMove={(e) => {
            const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
            const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
            setHeroParallax({ x: nx * -14, y: ny * -10 });
          }}
          className="relative z-30 -mt-[100vh]"
        >
          {/* =============================================================== */}
          {/* STAGE I (OPENING): PURE MÙA XUÂN — HERO + CHƯƠNG 01             */}
          {/* Zero 4-season selector grid! Pure serene Spring Rain opening.   */}
          {/* =============================================================== */}
          <section
            id={springEntry.id}
            ref={(el) => {
              stageRefs.current[0] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-6 pb-28 sm:px-10 sm:pt-8"
          >
            {/* Top Editorial Masthead */}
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

            {/* Opening Spring Composition: Left Identity + Subtle Right Chapter 01 Note */}
            <div className="my-auto grid grid-cols-1 items-end gap-10 py-12 lg:grid-cols-12 lg:items-center lg:pr-20">
              <div className="lg:col-span-7">
                {/* Portrait + Student Info */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white/85 shadow-[0_12px_32px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24">
                    <Image
                      src={OWNER_PROFILE.avatarImage}
                      alt={OWNER_PROFILE.fullName}
                      fill
                      priority
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div className="border-l border-white/30 pl-4">
                    <span className="font-telemetry block text-[10px] text-[#F8C4D4]">
                      MÙA I · XUÂN KHỞI NGUYÊN · 18°C
                    </span>
                    <span className="font-display mt-1 block text-lg italic text-white/95 sm:text-xl">
                      {OWNER_PROFILE.major} · MSSV {OWNER_PROFILE.studentId}
                    </span>
                  </div>
                </div>

                <WindBreathHeading
                  as="h1"
                  className="text-[clamp(2.6rem,5.8vw,5.1rem)] font-medium leading-[1.06] tracking-tight text-white drop-shadow-[0_8px_36px_rgba(0,0,0,0.4)]"
                >
                  {OWNER_PROFILE.fullName}
                </WindBreathHeading>

                <p className="font-display mt-5 max-w-[34ch] text-[clamp(1.2rem,2.1vw,1.72rem)] italic leading-[1.45] text-white/94">
                  {OWNER_PROFILE.quote}
                </p>

                <p className="mt-4 max-w-xl text-[15.5px] leading-[1.82] text-white/82">
                  {springEntry.body}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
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
                      Mở Hành lang 07 Dự án →
                    </HandDrawnInkText>
                  </WeatherLink>
                </div>
              </div>

              {/* Right Subtle Editorial Stamp for Season I (Spring only — clean, poetic) */}
              <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                <div className="max-w-xs border-l border-white/25 pl-6 text-left">
                  <span className="font-telemetry block text-[9.5px] text-[#F8C4D4]">
                    {springEntry.stampCode}
                  </span>
                  <h2 className="font-display mt-2 text-2xl font-medium leading-snug text-white">
                    {springEntry.heading}
                  </h2>
                  <p className="font-display mt-3 text-[15px] italic text-white/75">
                    “{SEASON_THEMES["spring-rain"].poeticLine}”
                  </p>
                  <span className="font-telemetry mt-5 block text-[9px] text-white/60">
                    {springEntry.coordinates} · {springEntry.temperature}
                  </span>
                </div>
              </div>
            </div>

            {/* Quiet Bottom Scroll Cue */}
            <div className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/65">
              <span>01 / 04 · MÙA XUÂN</span>
              <span>CUỘN XUỐNG ĐỂ SANG MÙA HẠ ↓</span>
            </div>
          </section>

          {/* =============================================================== */}
          {/* STAGES II → III → IV: VUỐT DẦN SANG HẠ · THU · ĐÔNG             */}
          {/* Each season occupies its own full-height cinema scene!          */}
          {/* =============================================================== */}
          {laterEntries.map((entry, offsetIdx) => {
            const stageIdx = offsetIdx + 1; // 1 = Hạ, 2 = Thu, 3 = Đông
            const st = SEASON_THEMES[entry.seasonId];
            const meta = FOUR_CURTAIN_SEASONS[stageIdx];
            const nextMeta = FOUR_CURTAIN_SEASONS[stageIdx + 1];
            const isRightAligned = stageIdx % 2 === 1;

            return (
              <section
                id={entry.id}
                key={entry.id}
                ref={(el) => {
                  stageRefs.current[stageIdx] = el;
                }}
                className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-24"
              >
                <div
                  data-chapter-reveal
                  className={`max-w-2xl ${isRightAligned ? "lg:ml-auto" : ""}`}
                >
                  {/* Oversized Watermark Season Numeral & Name */}
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-[clamp(3.2rem,6vw,5.4rem)] font-light leading-none text-white/25">
                      0{stageIdx + 1}
                    </span>
                    <div>
                      <span className="font-telemetry block text-[10.5px] font-semibold tracking-[0.2em] text-white/90">
                        MÙA {meta.roman} · {meta.nameVi} · {st.temperatureLabel}
                      </span>
                      <span className="font-telemetry mt-0.5 block text-[9.5px] text-white/65">
                        {entry.topic} · {st.windLabel}
                      </span>
                    </div>
                  </div>

                  {/* Animated Seasonal Hairline Rule */}
                  <div
                    data-chapter-rule
                    className="my-6 h-[1.5px] w-full bg-gradient-to-r from-white/80 via-white/35 to-transparent"
                  />

                  <WindBreathHeading
                    as="h2"
                    className="text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.15] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.35)]"
                  >
                    {entry.heading}
                  </WindBreathHeading>

                  <p className="font-display mt-4 text-[clamp(1.1rem,1.8vw,1.4rem)] italic text-white/88">
                    “{st.poeticLine}”
                  </p>

                  <p className="mt-6 rounded-2xl border border-white/15 bg-black/28 p-6 text-[16px] leading-[1.88] text-white/92 backdrop-blur-md sm:p-7">
                    {entry.body}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-telemetry text-[9.5px] text-white/75">
                    <span>
                      {entry.coordinates} · {entry.temperature}
                    </span>
                    {nextMeta ? (
                      <button
                        type="button"
                        onClick={() => jumpToStage(stageIdx + 1)}
                        className="season-focus inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                      >
                        <span>Tiếp tục sang Mùa {nextMeta.nameVi} ↓</span>
                      </button>
                    ) : (
                      <a
                        href="#du-an-bon-mua"
                        className="season-focus inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-semibold text-[#111922] transition-transform hover:scale-[1.03]"
                      >
                        <span>Xem 07 Dự Án Thực Hành ↓</span>
                      </a>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* ACT 2 (FINALE ON `/`): VISUAL 07-PROJECT FILMSTRIP GATEWAY        */}
      {/* ================================================================= */}
      <section
        id="du-an-bon-mua"
        ref={showcaseRef}
        className="journal-grid-bg relative z-30 w-full bg-[#F6F2EC] px-5 pt-24 pb-36 text-[#1E2421] sm:px-10"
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
              Mở Hành lang Cuộn Ngang →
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
                    src={st.sceneImage}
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

            {/* 8th Slot: Gateway to Dawn Reflection */}
            <WeatherLink
              href="/reflection"
              targetSeason="dawn-rainbow"
              className="season-focus group relative flex h-52 flex-col justify-between overflow-hidden rounded-xl border border-[#C96A32]/40 p-5 text-white shadow-[0_14px_36px_rgba(30,36,33,0.12)]"
            >
              <Image
                src={SEASON_THEMES["dawn-rainbow"].sceneImage}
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
