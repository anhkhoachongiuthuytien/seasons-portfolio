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

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * `/` — Full-Bleed Makoto Shinkai Cinema Hero + Interactive 4-Season Filmstrip
 *       followed by a Sticky-Sidebar Editorial Field Weather Journal.
 */
export function FourSeasonsHomeClient() {
  const [activeSeason, setActiveSeason] = useState<SeasonId>("spring-rain");
  const [activeJournalIdx, setActiveJournalIdx] = useState(0);
  const journalRef = useRef<HTMLDivElement | null>(null);
  const entryRefs = useRef<(HTMLElement | null)[]>([]);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const heroTheme = SEASON_THEMES[activeSeason];
  const heroSeasonMeta =
    FOUR_CURTAIN_SEASONS.find((s) => s.id === activeSeason) ??
    FOUR_CURTAIN_SEASONS[0];

  useEffect(() => {
    setWeather({
      activeSeason,
      horizontalVelocity: 0,
      seasonProgress: 0,
    });
  }, [activeSeason, setWeather]);

  // Scroll-synced active journal chapter + smooth GSAP reveals
  useEffect(() => {
    const onScroll = () => {
      const vhMid = window.innerHeight * 0.48;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      entryRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height * 0.45 - vhMid);
        if (d < bestDist) {
          bestDist = d;
          best = idx;
        }
      });
      setActiveJournalIdx(best);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let ctx: gsap.Context | undefined;
    if (
      journalRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ctx = gsap.context(() => {
        const items = journalRef.current?.querySelectorAll<HTMLElement>(
          "[data-journal-spread]"
        );
        items?.forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 42 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }, journalRef);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      ctx?.revert();
    };
  }, []);

  const currentJournalEntry = OWNER_PROFILE.journalEntries[activeJournalIdx];
  const currentJournalTheme = SEASON_THEMES[currentJournalEntry.seasonId];

  return (
    <div className="relative w-full">
      {/* ================================================================= */}
      {/* ACT 1 (100vh): FULL-BLEED CINEMA STAGE + 4 SEASON GLASS BLADES    */}
      {/* (ZERO slapped-on popup boxes — pure Makoto Shinkai film frame!)   */}
      {/* ================================================================= */}
      <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0e161d] text-white">
        {/* Cross-fading Full-Bleed Seasonal Paintings */}
        {FOUR_CURTAIN_SEASONS.map((s) => {
          const st = SEASON_THEMES[s.id];
          const isCur = s.id === activeSeason;
          return (
            <div
              key={s.id}
              aria-hidden={!isCur}
              className={`pointer-events-none absolute inset-0 transition-all duration-1000 ease-out ${
                isCur ? "scale-100 opacity-100" : "scale-105 opacity-0"
              }`}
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

        {/* Cinema Letterbox Vignette Scrim (ensures crisp white typography over bright daylight sky!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(8,14,20,0.78)_0%,rgba(8,14,20,0.44)_48%,rgba(8,14,20,0.68)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080e14]/82 via-transparent to-[#080e14]/45"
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
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            <span className="font-telemetry text-[10px] text-white/95">
              {heroTheme.labelVi} · {heroTheme.temperatureLabel} ·{" "}
              {heroTheme.windLabel}
            </span>
          </div>
        </header>

        {/* Main Hero Composition: Left Editorial Identity + Right 4-Season Interactive Filmstrip */}
        <div className="relative z-30 mx-auto grid w-full max-w-[1380px] grid-cols-1 items-end gap-10 px-5 pt-10 pb-24 sm:px-10 lg:grid-cols-12 lg:items-center lg:pb-28">
          {/* LEFT: Pure Cinema Editorial Identity */}
          <div className="lg:col-span-7">
            {/* Portrait + Student Metadata Byline */}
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
                targetSeason={activeSeason}
                className="season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#111922] shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.03]"
              >
                <span>Bước vào Hành lang 07 Mùa →</span>
              </WeatherLink>

              <a
                href="#nhat-ky-khi-tuong"
                className="season-focus font-telemetry text-[10.5px] text-white/90 transition-colors hover:text-white"
              >
                <HandDrawnInkText accentColor="#ffffff">
                  Đọc Nhật ký Hồ sơ ↓
                </HandDrawnInkText>
              </a>
            </div>
          </div>

          {/* RIGHT: 4 Interactive Vertical Season Selector Blades (Makoto Shinkai Filmstrip) */}
          <div className="lg:col-span-5">
            <span className="font-telemetry mb-3 block text-[9.5px] text-white/70">
              CHỌN KHUNG MÙA ĐỂ ĐỔI KHÍ QUYỂN 3D
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              {FOUR_CURTAIN_SEASONS.map((s) => {
                const st = SEASON_THEMES[s.id];
                const isCur = s.id === activeSeason;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onMouseEnter={() => setActiveSeason(s.id)}
                    onClick={() => setActiveSeason(s.id)}
                    className={`season-focus group relative flex h-32 flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-500 sm:h-40 ${
                      isCur
                        ? "scale-[1.02] border-white shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
                        : "border-white/25 opacity-78 hover:border-white/60 hover:opacity-100"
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
      {/* ACT 2: STICKY-ALMANAC FIELD WEATHER JOURNAL (WARM ARCHIVAL PAPER) */}
      {/* ================================================================= */}
      <section
        id="nhat-ky-khi-tuong"
        ref={journalRef}
        className="journal-grid-bg relative z-30 w-full bg-[#F8F4EE] px-5 pt-24 pb-36 text-[#1E2421] sm:px-10"
      >
        <div className="mx-auto max-w-[1260px]">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* LEFT STICKY ALMANAC & LIVE SEASON PORTRAIT RAIL */}
            <aside className="lg:sticky lg:top-10 lg:col-span-4">
              <span className="font-telemetry text-[10px] text-[#C25170]">
                SỔ TAY KHÍ TƯỢNG · HỒ SƠ CÁ NHÂN
              </span>
              <WindBreathHeading
                as="h2"
                className="mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium text-[#1E2421]"
              >
                Chân dung qua Bốn Mùa
              </WindBreathHeading>

              {/* Arched Window Living Season Preview */}
              <div className="mt-6 overflow-hidden rounded-t-[140px] rounded-b-xl border border-[#1E2421]/14 bg-white p-2 shadow-[0_20px_54px_rgba(30,36,33,0.09)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-[132px] rounded-b-lg">
                  <Image
                    src={currentJournalTheme.sceneImage}
                    alt={currentJournalTheme.labelVi}
                    fill
                    sizes="380px"
                    className="object-cover transition-all duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-8 pb-3 text-white">
                    <span className="font-telemetry block text-[9px] text-white/85">
                      {currentJournalEntry.stampCode}
                    </span>
                    <span className="font-display text-base italic">
                      {currentJournalTheme.labelVi} ·{" "}
                      {currentJournalTheme.temperatureLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick 4-Chapter Index */}
              <nav
                aria-label="Mục lục sổ tay"
                className="mt-6 space-y-1.5 border-t border-[#1E2421]/14 pt-5"
              >
                {OWNER_PROFILE.journalEntries.map((entry, idx) => {
                  const active = idx === activeJournalIdx;
                  const st = SEASON_THEMES[entry.seasonId];
                  return (
                    <a
                      key={entry.id}
                      href={`#${entry.id}`}
                      onClick={() => setActiveSeason(entry.seasonId)}
                      className="season-focus flex items-center justify-between border-l-2 py-2 pl-3.5 text-[13.5px] transition-all"
                      style={{
                        borderColor: active ? st.accentHex : "transparent",
                        color: active ? "#1E2421" : "#647069",
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      <span>
                        0{idx + 1}. {entry.topic}
                      </span>
                      <span
                        className="font-telemetry text-[9.5px]"
                        style={{ color: active ? st.accentHex : "#8A958E" }}
                      >
                        {st.temperatureLabel}
                      </span>
                    </a>
                  );
                })}
              </nav>
            </aside>

            {/* RIGHT EDITORIAL JOURNAL SPREADS */}
            <div className="space-y-16 lg:col-span-8">
              {OWNER_PROFILE.journalEntries.map((entry, idx) => {
                const st = SEASON_THEMES[entry.seasonId];
                return (
                  <article
                    id={entry.id}
                    key={entry.id}
                    ref={(el) => {
                      entryRefs.current[idx] = el;
                    }}
                    data-journal-spread
                    onMouseEnter={() => setActiveSeason(entry.seasonId)}
                    className="border-t border-[#1E2421]/18 pt-9"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="font-telemetry text-[10px] font-semibold"
                        style={{ color: st.accentHex }}
                      >
                        {entry.stampCode} · {entry.topic}
                      </span>
                      <span className="font-telemetry text-[9.5px] text-[#647069]">
                        {entry.coordinates} · {entry.temperature}
                      </span>
                    </div>

                    <WindBreathHeading
                      as="h3"
                      className="mt-3.5 text-[clamp(1.6rem,2.7vw,2.3rem)] font-medium text-[#1E2421]"
                    >
                      {entry.heading}
                    </WindBreathHeading>

                    <p className="mt-4 text-[16.5px] leading-[1.85] text-[#35403A]">
                      {entry.body}
                    </p>
                  </article>
                );
              })}

              {/* Visual 07-Season Filmstrip Gateway into `/projects` */}
              <div
                data-journal-spread
                className="border-t-2 border-[#1E2421] pt-12"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="font-telemetry text-[10px] text-[#C25170]">
                      HÀNH LANG CUỘN NGANG · 07 KHUNG CỬA SỔ THỜI TIẾT
                    </span>
                    <WindBreathHeading
                      as="h2"
                      className="mt-1.5 text-[clamp(1.75rem,3vw,2.5rem)] font-medium text-[#1E2421]"
                    >
                      Khám phá 07 Dự Án qua Bốn Mùa
                    </WindBreathHeading>
                  </div>
                  <WeatherLink
                    href="/projects"
                    targetSeason="spring-rain"
                    className="season-focus rounded-full bg-[#1E2421] px-5 py-2.5 font-telemetry text-[10.5px] text-[#F8F4EE] transition-transform duration-300 hover:scale-[1.03]"
                  >
                    Mở Hành lang Cuộn Ngang →
                  </WeatherLink>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {PROJECTS.map((proj) => {
                    const st = SEASON_THEMES[proj.seasonId];
                    return (
                      <WeatherLink
                        key={proj.slug}
                        href={`/projects/${proj.slug}`}
                        targetSeason={proj.seasonId}
                        onMouseEnter={() => setActiveSeason(proj.seasonId)}
                        className="season-focus group relative flex h-44 flex-col justify-between overflow-hidden rounded-xl border border-[#1E2421]/14 p-5 text-white shadow-[0_12px_32px_rgba(30,36,33,0.1)]"
                      >
                        <Image
                          src={st.sceneImage}
                          alt={proj.title}
                          fill
                          sizes="(max-width: 640px) 92vw, 380px"
                          className="object-cover transition-transform duration-700 group-hover:scale-108"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-black/28"
                        />
                        <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px] text-white/90">
                          <span>
                            {proj.code} · {st.labelVi}
                          </span>
                          <span>{st.temperatureLabel}</span>
                        </div>
                        <div className="relative z-10">
                          <h3 className="font-display text-[17.5px] font-medium leading-snug text-white">
                            {proj.title}
                          </h3>
                          <span className="font-telemetry mt-1.5 inline-block text-[9px] text-white/80 transition-transform duration-300 group-hover:translate-x-1">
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
                    onMouseEnter={() => setActiveSeason("dawn-rainbow")}
                    className="season-focus group relative flex h-44 flex-col justify-between overflow-hidden rounded-xl border border-[#C96A32]/40 p-5 text-white shadow-[0_12px_32px_rgba(30,36,33,0.1)]"
                  >
                    <Image
                      src={SEASON_THEMES["dawn-rainbow"].sceneImage}
                      alt="Bình minh sau bão"
                      fill
                      sizes="(max-width: 640px) 92vw, 380px"
                      className="object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/28 to-black/25"
                    />
                    <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px] text-white/90">
                      <span>TỔNG KẾT · BÌNH MINH</span>
                      <span>21°C</span>
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-display text-[17.5px] font-medium leading-snug text-white">
                        Bình minh sau bão & Chiêm nghiệm 4 Mùa
                      </h3>
                      <span className="font-telemetry mt-1.5 inline-block text-[9px] text-white/85 transition-transform duration-300 group-hover:translate-x-1">
                        Xem bức toàn cảnh →
                      </span>
                    </div>
                  </WeatherLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
