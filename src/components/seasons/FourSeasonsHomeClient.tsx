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
  CondensationReveal,
  HandDrawnInkText,
  WindBreathHeading,
} from "@/components/weather/WeatherTypography";
import {
  FourSeasonSakuraTree,
  sampleHexStops,
} from "@/components/seasons/FourSeasonSakuraTree";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const CHAPTER_TRAITS: string[][] = [
  ["Quốc tế học · K70", "Ngoại giao & Chính trị", "Tư duy số & AI"],
  ["Năng lực Ngoại ngữ", "Môi trường Quốc tế", "Chủ động & Trách nhiệm"],
  ["Văn hóa Thế giới", "Du lịch & Đọc sách", "Góc nhìn Đa chiều"],
  ["07 Dự án Thực hành", "Ứng dụng AI Có Trách Nhiệm", "Dấu ấn Cá nhân"],
];

const CHAPTER_SEASON_ORDER: SeasonId[] = [
  "spring-rain",
  "summer-clouds",
  "autumn-gold",
  "winter-snow",
];

/**
 * `/` — Full-Bleed Makoto Shinkai Cinema Hero +
 *       Scroll-Driven 4-Season 3D Sakura Tree Metamorphosis Story (Xuân → Hạ → Thu → Đông) +
 *       Visual 07-Project Filmstrip Gateway.
 */
export function FourSeasonsHomeClient() {
  const [heroSeason, setHeroSeason] = useState<SeasonId>("spring-rain");
  const [journalProgress, setJournalProgress] = useState(0);
  const [scrollBoost, setScrollBoost] = useState(0);
  const [inJournalZone, setInJournalZone] = useState(false);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  const journalSectionRef = useRef<HTMLElement | null>(null);
  const journalTrackRef = useRef<HTMLDivElement | null>(null);
  const entryRefs = useRef<(HTMLElement | null)[]>([]);
  const lastScrollYRef = useRef(0);
  const boostTimerRef = useRef<number | null>(null);

  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeJournalIdx = Math.min(3, Math.max(0, Math.round(journalProgress)));
  const activeGlobalSeason: SeasonId = inJournalZone
    ? CHAPTER_SEASON_ORDER[activeJournalIdx]
    : heroSeason;

  const heroTheme = SEASON_THEMES[heroSeason];
  const heroSeasonMeta =
    FOUR_CURTAIN_SEASONS.find((s) => s.id === heroSeason) ??
    FOUR_CURTAIN_SEASONS[0];

  // Sync live 3D Weather Engine & Bottom Horizon Bar with Hero OR 4-Season Scroll Progress
  useEffect(() => {
    setWeather({
      activeSeason: activeGlobalSeason,
      horizontalVelocity: scrollBoost * 0.45,
      seasonProgress: inJournalZone ? journalProgress / 3 : 0,
    });
  }, [activeGlobalSeason, inJournalZone, journalProgress, scrollBoost, setWeather]);

  // Continuous Scroll-Driven 4-Season Metamorphosis (progress 0.0 -> 3.0) + Velocity Wind Boost
  useEffect(() => {
    const computeProgress = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (Math.abs(dy) > 1.5) {
        setScrollBoost(Math.max(-2.4, Math.min(2.4, dy * 0.045)));
        if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
        boostTimerRef.current = window.setTimeout(() => setScrollBoost(0), 220);
      }

      const section = journalSectionRef.current;
      if (section) {
        const sr = section.getBoundingClientRect();
        const entered = sr.top < window.innerHeight * 0.52;
        setInJournalZone(entered);
      }

      const first = entryRefs.current[0];
      const last = entryRefs.current[entryRefs.current.length - 1];
      if (!first || !last) return;

      const vhAnchor = window.innerHeight * 0.46;
      const firstMid = first.getBoundingClientRect().top + first.offsetHeight * 0.42;
      const lastMid = last.getBoundingClientRect().top + last.offsetHeight * 0.42;
      const span = Math.max(1, lastMid - firstMid);
      const raw = (vhAnchor - firstMid) / span;
      const clamped = Math.max(0, Math.min(1, raw)) * 3;
      setJournalProgress(clamped);
    };

    computeProgress();
    window.addEventListener("scroll", computeProgress, { passive: true });
    window.addEventListener("resize", computeProgress, { passive: true });

    // Rich GSAP ScrollTrigger choreography for chapters & 7-project cards
    let ctx: gsap.Context | undefined;
    if (
      journalSectionRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ctx = gsap.context(() => {
        const spreads = journalSectionRef.current?.querySelectorAll<HTMLElement>(
          "[data-season-chapter]"
        );
        spreads?.forEach((card) => {
          const line = card.querySelector<HTMLElement>("[data-accent-line]");
          const chips = card.querySelectorAll<HTMLElement>("[data-trait-chip]");

          gsap.fromTo(
            card,
            { opacity: 0, y: 54, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: card,
                start: "top 86%",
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
                  trigger: card,
                  start: "top 82%",
                  once: true,
                },
              }
            );
          }

          if (chips.length > 0) {
            gsap.fromTo(
              chips,
              { opacity: 0, y: 14, scale: 0.92 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                stagger: 0.08,
                ease: "back.out(1.6)",
                scrollTrigger: {
                  trigger: card,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }
        });

        const projCards = journalSectionRef.current?.querySelectorAll<HTMLElement>(
          "[data-project-tile]"
        );
        if (projCards && projCards.length > 0) {
          gsap.fromTo(
            projCards,
            { opacity: 0, y: 40, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.72,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: projCards[0],
                start: "top 88%",
                once: true,
              },
            }
          );
        }
      }, journalSectionRef);
    }

    return () => {
      window.removeEventListener("scroll", computeProgress);
      window.removeEventListener("resize", computeProgress);
      if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
      ctx?.revert();
    };
  }, []);

  const scrollToSeasonChapter = (seasonIdx: number) => {
    const el = entryRefs.current[seasonIdx];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Continuous 4-Season Atmospheric Morphing Palette for the Introduction Section
  const bgTop = sampleHexStops(["#FDF1F5", "#E5F5FC", "#FDEEE0", "#DFEBF7"], journalProgress);
  const bgMid = sampleHexStops(["#F9DCE7", "#CBEAFB", "#F6D5B6", "#C8DDF1"], journalProgress);
  const bgBot = sampleHexStops(["#FEF7FA", "#EFFAF3", "#FBF0E4", "#E9F1FA"], journalProgress);
  const ambientGlowA = sampleHexStops(["#F292B5", "#4CC1EB", "#EA7D35", "#6FA3DB"], journalProgress, 0.24);
  const ambientGlowB = sampleHexStops(["#F9C8DA", "#6CD692", "#F5B841", "#A8CEF5"], journalProgress, 0.22);
  const sectionAccent = sampleHexStops(["#C25170", "#0E859A", "#BD4B24", "#2E649E"], journalProgress);

  return (
    <div className="relative w-full">
      {/* ================================================================= */}
      {/* ACT 1 (100vh): FULL-BLEED CINEMA STAGE + 4 SEASON GLASS BLADES    */}
      {/* ================================================================= */}
      <section
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          setHeroParallax({ x: nx * -16, y: ny * -12 });
        }}
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0e161d] text-white"
      >
        {/* Cross-fading Full-Bleed Seasonal Paintings with gentle mouse depth */}
        {FOUR_CURTAIN_SEASONS.map((s) => {
          const st = SEASON_THEMES[s.id];
          const isCur = s.id === heroSeason;
          return (
            <div
              key={s.id}
              aria-hidden={!isCur}
              className={`pointer-events-none absolute -inset-4 transition-opacity duration-1000 ease-out ${
                isCur ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transform: `translate3d(${heroParallax.x.toFixed(1)}px, ${heroParallax.y.toFixed(1)}px, 0) scale(${isCur ? 1.04 : 1.09})`,
                transition: "transform 450ms ease-out, opacity 900ms ease-out",
              }}
            >
              <Image
                src={st.sceneImage}
                alt={st.labelVi}
                fill
                priority={s.id === "spring-rain"}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          );
        })}

        {/* Cinema Letterbox Vignette Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(8,14,20,0.78)_0%,rgba(8,14,20,0.44)_48%,rgba(8,14,20,0.68)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080e14]/84 via-transparent to-[#080e14]/45"
        />

        {/* Top Editorial Masthead Strip */}
        <header className="relative z-30 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
          <div className="flex items-center gap-3">
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/50 bg-white p-[1px] shadow-md">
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
          </div>

          <div className="flex items-center gap-3 rounded-full border border-white/25 bg-black/28 px-4 py-1.5 backdrop-blur-md">
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: heroTheme.accentHex }}
            />
            <span className="font-telemetry text-[10px] text-white/95">
              {heroTheme.labelVi} · {heroTheme.temperatureLabel} ·{" "}
              {heroTheme.windLabel}
            </span>
          </div>
        </header>

        {/* Main Hero Composition */}
        <div className="relative z-30 mx-auto grid w-full max-w-[1380px] grid-cols-1 items-end gap-10 px-5 pt-10 pb-24 sm:px-10 lg:grid-cols-12 lg:items-center lg:pb-28">
          {/* LEFT: Pure Cinema Editorial Identity */}
          <div className="lg:col-span-7">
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
                <span className="font-telemetry block text-[10px] text-white/80">
                  PORTFOLIO CÁ NHÂN · MSSV {OWNER_PROFILE.studentId}
                </span>
                <span className="font-display mt-1 block text-lg italic text-white/95 sm:text-xl">
                  Sinh viên ngành {OWNER_PROFILE.major}
                </span>
              </div>
            </div>

            <CondensationReveal scrollTriggered={false} triggerKey="hero-name">
              <WindBreathHeading
                as="h1"
                className="text-[clamp(2.5rem,5.6vw,4.9rem)] font-medium leading-[1.08] tracking-tight text-white drop-shadow-[0_6px_32px_rgba(0,0,0,0.38)]"
              >
                {OWNER_PROFILE.fullName}
              </WindBreathHeading>
            </CondensationReveal>

            <p className="font-display mt-5 max-w-[34ch] text-[clamp(1.2rem,2.1vw,1.7rem)] italic leading-[1.45] text-white/92">
              {OWNER_PROFILE.quote}
            </p>

            <p className="mt-4 max-w-xl text-[15px] leading-[1.75] text-white/78">
              {heroSeasonMeta.motto}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <WeatherLink
                href="/projects"
                targetSeason={heroSeason}
                className="season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.04]"
              >
                <span>Bước vào Hành lang 07 Mùa →</span>
              </WeatherLink>

              <a
                href="#nhat-ky-khi-tuong"
                className="season-focus inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-2.5 font-telemetry text-[10px] text-white/95 backdrop-blur-md transition-all duration-300 hover:border-white/75 hover:bg-white/20"
              >
                <HandDrawnInkText accentColor="#ffffff">
                  Cuộn ngắm Cây Anh Đào 4 Mùa ↓
                </HandDrawnInkText>
              </a>
            </div>
          </div>

          {/* RIGHT: 4 Interactive Vertical Season Selector Blades */}
          <div className="lg:col-span-5">
            <span className="font-telemetry mb-3 block text-[9.5px] text-white/70">
              CHỌN KHUNG MÙA ĐỂ ĐỔI KHÍ QUYỂN 3D
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              {FOUR_CURTAIN_SEASONS.map((s) => {
                const st = SEASON_THEMES[s.id];
                const isCur = s.id === heroSeason;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onMouseEnter={() => setHeroSeason(s.id)}
                    onClick={() => setHeroSeason(s.id)}
                    className={`season-focus group relative flex h-32 flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-500 sm:h-40 ${
                      isCur
                        ? "scale-[1.03] border-white shadow-[0_16px_44px_rgba(0,0,0,0.5)]"
                        : "border-white/25 opacity-80 hover:border-white/65 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={st.sceneImage}
                      alt={s.nameVi}
                      fill
                      sizes="240px"
                      className={`object-cover transition-transform duration-700 ${
                        isCur ? "scale-108" : "group-hover:scale-105"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/78 via-black/22 to-black/38"
                    />
                    <div className="relative z-10 flex items-center justify-between font-telemetry text-[9px] text-white/85">
                      <span>{s.roman}</span>
                      <span>{s.temp}</span>
                    </div>
                    <div className="relative z-10">
                      <span className="font-display block text-xl font-medium text-white">
                        {s.nameVi}
                      </span>
                      <span className="font-telemetry block text-[8.5px] text-white/75">
                        {st.labelVi}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 2: SCROLL-DRIVEN 4-SEASON 3D SAKURA METAMORPHOSIS STORY       */}
      {/* Whole background palette, 3D Cherry Blossom Tree & WebGL weather  */}
      {/* morph continuously from Xuân → Hạ → Thu → Đông as you scroll!     */}
      {/* ================================================================= */}
      <section
        id="nhat-ky-khi-tuong"
        ref={journalSectionRef}
        className="relative z-10 w-full overflow-x-clip px-5 pt-20 pb-36 text-[#1E2421] transition-colors duration-300 sm:px-10"
        style={{
          background: `linear-gradient(165deg, ${bgTop} 0%, ${bgMid} 48%, ${bgBot} 100%)`,
        }}
      >
        {/* Dynamic Ambient Seasonal Light Orbs that shift color with scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full blur-[120px] transition-colors duration-500"
          style={{ background: ambientGlowA }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-24 h-[560px] w-[560px] rounded-full blur-[130px] transition-colors duration-500"
          style={{ background: ambientGlowB }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1/4 left-1/4 h-[460px] w-[460px] rounded-full blur-[120px] transition-colors duration-500"
          style={{ background: ambientGlowA }}
        />

        <div className="relative z-30 mx-auto max-w-[1320px]">
          {/* Section Header Banner with live morphing seasonal indicator */}
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6 border-b border-[#1E2421]/14 pb-8">
            <div>
              <span
                className="font-telemetry inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[10px] font-semibold backdrop-blur-md transition-colors duration-300"
                style={{
                  color: sectionAccent,
                  borderColor: `${sectionAccent}44`,
                  backgroundColor: "rgba(255,255,255,0.68)",
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sectionAccent }}
                />
                BIẾN CHUYỂN BỐN MÙA · CÂY HOA ANH ĐÀO 3D
              </span>
              <WindBreathHeading
                as="h2"
                className="mt-3 text-[clamp(2rem,3.8vw,3.3rem)] font-medium leading-[1.1] text-[#17201C]"
              >
                Chân dung qua Bốn Mùa
              </WindBreathHeading>
            </div>
            <p className="max-w-md text-[14.5px] leading-[1.7] text-[#324039]">
              Cuộn qua 04 chương giới thiệu để chứng kiến{" "}
              <strong className="font-semibold text-[#17201C]">
                Cây Hoa Anh Đào 3D
              </strong>{" "}
              và không gian màu sắc biến chuyển liên tục từ{" "}
              <em>Xuân nở hoa → Hạ rợp xanh → Thu lá đỏ → Đông tuyết trắng</em>.
            </p>
          </div>

          {/* 2-Column Split: Sticky 3D Cherry Blossom Tree (Left) + Choreographed 4-Season Chapters (Right) */}
          <div
            ref={journalTrackRef}
            className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14"
          >
            {/* LEFT STICKY 3D SAKURA TREE STAGE */}
            <aside className="lg:sticky lg:top-8 lg:col-span-5">
              <FourSeasonSakuraTree
                progress={journalProgress}
                scrollBoost={scrollBoost}
                onSelectSeason={scrollToSeasonChapter}
              />
            </aside>

            {/* RIGHT 4-SEASON CHOREOGRAPHED INTRODUCTION CHAPTERS */}
            <div className="space-y-10 lg:col-span-7 lg:space-y-16">
              {OWNER_PROFILE.journalEntries.map((entry, idx) => {
                const st = SEASON_THEMES[entry.seasonId];
                const isFocused = idx === activeJournalIdx;
                const traits = CHAPTER_TRAITS[idx] ?? [];

                return (
                  <article
                    id={entry.id}
                    key={entry.id}
                    ref={(el) => {
                      entryRefs.current[idx] = el;
                    }}
                    data-season-chapter
                    className="group relative flex flex-col justify-center overflow-hidden rounded-3xl border p-7 transition-all duration-700 sm:p-10 lg:min-h-[54vh]"
                    style={{
                      backgroundColor: isFocused
                        ? "rgba(255, 255, 255, 0.84)"
                        : "rgba(255, 255, 255, 0.56)",
                      borderColor: isFocused
                        ? `${st.accentHex}75`
                        : "rgba(30, 36, 33, 0.12)",
                      boxShadow: isFocused
                        ? `0 28px 68px -18px ${st.accentHex}38, 0 8px 24px rgba(18,26,34,0.06)`
                        : "0 10px 28px rgba(18,26,34,0.04)",
                      transform: isFocused ? "translateY(-4px) scale(1.01)" : "scale(0.985)",
                      backdropFilter: "blur(16px)",
                    }}
                  >
                    {/* Animated Top Seasonal Spectrum Bar */}
                    <div
                      data-accent-line
                      className="absolute inset-x-0 top-0 h-1.5"
                      style={{
                        background: `linear-gradient(90deg, ${st.accentHex} 0%, ${st.accentHex}55 75%, transparent 100%)`,
                      }}
                    />

                    {/* Subtle Corner Seasonal Glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-25 blur-3xl transition-opacity duration-700 group-hover:opacity-45"
                      style={{ backgroundColor: st.accentHex }}
                    />

                    {/* Chapter Metadata Header + Mini Seasonal Window Preview */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl font-display text-lg font-semibold text-white shadow-md transition-transform duration-500 group-hover:scale-110"
                          style={{ backgroundColor: st.accentHex }}
                        >
                          0{idx + 1}
                        </span>
                        <div>
                          <span
                            className="font-telemetry block text-[10px] font-semibold tracking-[0.14em]"
                            style={{ color: st.accentHex }}
                          >
                            {entry.stampCode}
                          </span>
                          <span className="font-telemetry mt-0.5 block text-[9.5px] text-[#5B6861]">
                            {entry.topic} · {entry.temperature}
                          </span>
                        </div>
                      </div>

                      {/* Mini Arched Painting Stamp */}
                      <div className="relative h-12 w-20 overflow-hidden rounded-xl border border-[#1E2421]/14 shadow-sm">
                        <Image
                          src={st.sceneImage}
                          alt={st.labelVi}
                          fill
                          sizes="90px"
                          className="object-cover transition-transform duration-700 group-hover:scale-112"
                        />
                      </div>
                    </div>

                    {/* Chapter Heading */}
                    <WindBreathHeading
                      as="h3"
                      className="relative z-10 mt-6 text-[clamp(1.65rem,2.7vw,2.35rem)] font-medium leading-[1.2] text-[#15201B]"
                    >
                      {entry.heading}
                    </WindBreathHeading>

                    {/* Poetic Season Line */}
                    <p
                      className="font-display relative z-10 mt-2.5 text-[15.5px] italic"
                      style={{ color: st.accentHex }}
                    >
                      “{st.poeticLine}”
                    </p>

                    {/* Main Narrative Body */}
                    <p className="relative z-10 mt-5 text-[16px] leading-[1.88] text-[#2F3B35]">
                      {entry.body}
                    </p>

                    {/* Animated Seasonal Trait Chips */}
                    <div className="relative z-10 mt-7 flex flex-wrap items-center gap-2.5 border-t border-[#1E2421]/10 pt-5">
                      {traits.map((trait) => (
                        <span
                          key={trait}
                          data-trait-chip
                          className="rounded-full border px-3.5 py-1 font-telemetry text-[9.5px] font-medium transition-transform duration-300 hover:-translate-y-0.5"
                          style={{
                            borderColor: `${st.accentHex}40`,
                            backgroundColor: `${st.accentHex}12`,
                            color: st.accentHex,
                          }}
                        >
                          {trait}
                        </span>
                      ))}
                      <span className="ml-auto font-telemetry text-[9px] text-[#6A7670]">
                        {entry.coordinates}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* ================================================================= */}
          {/* ACT 3: VISUAL 07-SEASON FILMSTRIP GATEWAY INTO `/projects`        */}
          {/* ================================================================= */}
          <div className="mt-24 border-t border-[#1E2421]/16 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span
                  className="font-telemetry text-[10px] font-semibold"
                  style={{ color: sectionAccent }}
                >
                  HÀNH LANG CUỘN NGANG · 07 KHUNG CỬA SỔ THỜI TIẾT
                </span>
                <WindBreathHeading
                  as="h2"
                  className="mt-1.5 text-[clamp(1.85rem,3.2vw,2.7rem)] font-medium text-[#17201C]"
                >
                  Khám phá 07 Dự Án qua Bốn Mùa
                </WindBreathHeading>
              </div>
              <WeatherLink
                href="/projects"
                targetSeason={activeGlobalSeason}
                className="season-focus rounded-full bg-[#17201C] px-6 py-3 font-telemetry text-[10.5px] text-[#F8F4EE] shadow-[0_14px_34px_rgba(23,32,28,0.24)] transition-transform duration-300 hover:scale-[1.04]"
              >
                Mở Hành lang Cuộn Ngang →
              </WeatherLink>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PROJECTS.map((proj) => {
                const st = SEASON_THEMES[proj.seasonId];
                return (
                  <WeatherLink
                    key={proj.slug}
                    href={`/projects/${proj.slug}`}
                    targetSeason={proj.seasonId}
                    data-project-tile
                    className="season-focus group relative flex h-52 flex-col justify-between overflow-hidden rounded-2xl border border-white/60 p-5 text-white shadow-[0_16px_40px_rgba(20,28,36,0.14)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_rgba(20,28,36,0.24)]"
                  >
                    <Image
                      src={st.sceneImage}
                      alt={proj.title}
                      fill
                      sizes="(max-width: 640px) 92vw, 320px"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/84 via-black/32 to-black/28"
                    />
                    <div className="relative z-10 flex items-center justify-between font-telemetry text-[9px] text-white/90">
                      <span className="rounded-full bg-black/30 px-2.5 py-0.5 backdrop-blur-sm">
                        {proj.code} · {st.shortSeasonVi}
                      </span>
                      <span>{st.temperatureLabel}</span>
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-display text-[17px] font-medium leading-snug text-white">
                        {proj.title}
                      </h3>
                      <span className="font-telemetry mt-2 inline-block text-[9px] text-white/85 transition-transform duration-300 group-hover:translate-x-1.5">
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
                data-project-tile
                className="season-focus group relative flex h-52 flex-col justify-between overflow-hidden rounded-2xl border border-[#F3B07A]/70 p-5 text-white shadow-[0_16px_40px_rgba(201,106,50,0.2)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_rgba(201,106,50,0.32)]"
              >
                <Image
                  src={SEASON_THEMES["dawn-rainbow"].sceneImage}
                  alt="Bình minh sau bão"
                  fill
                  sizes="(max-width: 640px) 92vw, 320px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-black/24"
                />
                <div className="relative z-10 flex items-center justify-between font-telemetry text-[9px] text-white/95">
                  <span className="rounded-full bg-[#C96A32]/65 px-2.5 py-0.5 backdrop-blur-sm">
                    TỔNG KẾT · BÌNH MINH
                  </span>
                  <span>21°C</span>
                </div>
                <div className="relative z-10">
                  <h3 className="font-display text-[17px] font-medium leading-snug text-white">
                    Bình minh sau bão & Chiêm nghiệm 4 Mùa
                  </h3>
                  <span className="font-telemetry mt-2 inline-block text-[9px] text-white/90 transition-transform duration-300 group-hover:translate-x-1.5">
                    Xem bức toàn cảnh →
                  </span>
                </div>
              </WeatherLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
