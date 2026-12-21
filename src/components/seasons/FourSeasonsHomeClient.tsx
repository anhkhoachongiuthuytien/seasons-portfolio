"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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

/**
 * `/` — Stage 1: Interactive 4-Season Accordion Curtain (`100vh`)
 *       Stage 2: Field Weather Journal (`Sổ Tay Nhật Ký Khí Tượng`)
 */
export function FourSeasonsHomeClient() {
  const [hoveredSeason, setHoveredSeason] = useState<SeasonId>("spring-rain");
  const setWeather = useWeatherStore((s) => s.setWeather);

  useEffect(() => {
    setWeather({
      activeSeason: hoveredSeason,
      horizontalVelocity: 0,
      seasonProgress: 0,
    });
  }, [hoveredSeason, setWeather]);

  return (
    <div className="relative w-full">
      {/* ================================================================= */}
      {/* STAGE 1 (100vh): INTERACTIVE 4-SEASON ACCORDION CURTAIN           */}
      {/* ================================================================= */}
      <section className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#141b22] lg:h-screen lg:flex-row">
        {FOUR_CURTAIN_SEASONS.map((col) => {
          const theme = SEASON_THEMES[col.id];
          const isExpanded = hoveredSeason === col.id;

          return (
            <div
              key={col.id}
              onMouseEnter={() => setHoveredSeason(col.id)}
              onClick={() => setHoveredSeason(col.id)}
              className={`group relative flex min-h-[25vh] cursor-pointer flex-col justify-between overflow-hidden border-b border-white/15 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-full lg:border-r lg:border-b-0 ${
                isExpanded ? "lg:flex-[2.15]" : "lg:flex-[1]"
              }`}
            >
              {/* Full-bleed Makoto Shinkai / Ghibli Seasonal Landscape */}
              <Image
                src={theme.sceneImage}
                alt={theme.labelVi}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className={`object-cover transition-transform duration-1000 ease-out ${
                  isExpanded ? "scale-105 brightness-100" : "scale-100 brightness-80"
                }`}
              />

              {/* Subtle Vertical Scrim so Season Headings Always Have >= 8:1 Contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/52 via-black/15 to-black/68 transition-opacity duration-500"
              />

              {/* Top Season Stamp */}
              <div className="relative z-10 flex items-center justify-between px-5 pt-5 text-white sm:px-7 sm:pt-7">
                <span className="font-telemetry text-[10px] tracking-[0.2em] text-white/85">
                  {col.roman} · {col.enName}
                </span>
                <span className="font-telemetry rounded-full border border-white/30 bg-black/28 px-2.5 py-0.5 text-[10px] backdrop-blur-sm">
                  {col.temp}
                </span>
              </div>

              {/* Bottom Season Name & Poetic Line */}
              <div
                className={`relative z-10 px-5 text-white sm:px-7 lg:pb-24 ${
                  col.id === "winter-snow" ? "pb-24" : "pb-8"
                }`}
              >
                <h2 className="font-display text-[clamp(2rem,3.6vw,3.4rem)] font-medium tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
                  {col.nameVi}
                </h2>
                <p
                  className={`mt-2 max-w-[30ch] text-[13.5px] leading-[1.6] text-white/90 transition-all duration-500 ${
                    isExpanded
                      ? "translate-y-0 opacity-100"
                      : "lg:translate-y-2 lg:opacity-75"
                  }`}
                >
                  {col.motto}
                </p>
              </div>
            </div>
          );
        })}

        {/* CENTERED FLOATING EDITORIAL GLASS PLATE (OWNER IDENTITY & QUOTE) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 py-16">
          <div
            className="pointer-events-auto relative flex w-full max-w-[460px] flex-col items-center rounded-2xl border px-6 py-7 text-center shadow-[0_24px_72px_rgba(10,18,28,0.28)] backdrop-blur-xl transition-all duration-500 sm:px-9 sm:py-8"
            style={{
              backgroundColor: "rgba(252, 249, 245, 0.86)",
              borderColor: "rgba(255, 255, 255, 0.72)",
              color: "#1E2421",
            }}
          >
            {/* Large Circular Portrait + Official USSH Seal */}
            <div className="relative mb-4">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-white shadow-[0_10px_28px_rgba(30,36,33,0.22)] sm:h-28 sm:w-28">
                <Image
                  src={OWNER_PROFILE.avatarImage}
                  alt={OWNER_PROFILE.fullName}
                  fill
                  priority
                  sizes="128px"
                  className="object-cover"
                />
              </div>
              <span
                title={OWNER_PROFILE.university}
                className="absolute -right-1 -bottom-1 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-md"
              >
                <Image
                  src={withBasePath("/images/logo-ussh.png")}
                  alt="Logo VNU-USSH"
                  width={32}
                  height={32}
                  className="h-7 w-7 object-contain"
                />
              </span>
            </div>

            <span className="font-telemetry text-[10px] text-[#5D6B63]">
              MSSV: {OWNER_PROFILE.studentId} · {OWNER_PROFILE.className}
            </span>

            <WindBreathHeading
              as="h1"
              className="mt-1.5 text-[clamp(1.65rem,3vw,2.25rem)] font-semibold text-[#1E2421]"
            >
              {OWNER_PROFILE.fullName}
            </WindBreathHeading>

            <p className="font-telemetry mt-1 text-[9.5px] text-[#8A4A5B]">
              {OWNER_PROFILE.universityShort}
            </p>

            <p className="font-display mt-3.5 max-w-[32ch] text-[16.5px] italic leading-[1.55] text-[#2F3A34]">
              {OWNER_PROFILE.quote}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-[#1E2421]/12 pt-4">
              <a
                href="#nhat-ky-khi-tuong"
                className="season-focus font-telemetry text-[10.5px] text-[#1E2421]"
              >
                <HandDrawnInkText accentColor="#C25170">
                  Đọc Nhật ký 4 Mùa ↓
                </HandDrawnInkText>
              </a>
              <WeatherLink
                href="/projects"
                targetSeason="spring-rain"
                className="season-focus rounded-full bg-[#1E2421] px-4 py-1.5 font-telemetry text-[10px] text-[#FAF6F2] transition-transform duration-300 hover:scale-[1.03]"
              >
                Mở Hành lang 07 Dự án →
              </WeatherLink>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* STAGE 2: FIELD WEATHER JOURNAL (SỔ TAY NHẬT KÝ KHÍ TƯỢNG)         */}
      {/* Self-contained warm paper daylight palette (`#FAF6F2` + `#1E2421`)*/}
      {/* ================================================================= */}
      <section
        id="nhat-ky-khi-tuong"
        className="journal-grid-bg relative w-full bg-[#FAF6F2] px-5 pt-20 pb-32 text-[#1E2421] sm:px-10 lg:pt-28"
      >
        <div className="mx-auto max-w-[1220px]">
          {/* Journal Masthead */}
          <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[#1E2421]/18 pb-8">
            <div>
              <span className="font-telemetry text-[10.5px] text-[#C25170]">
                FIELD WEATHER JOURNAL · HỌC PHẦN CÔNG NGHỆ SỐ & AI (2026)
              </span>
              <CondensationReveal>
                <WindBreathHeading
                  as="h2"
                  className="mt-2 text-[clamp(2rem,4vw,3.35rem)] font-medium text-[#1E2421]"
                >
                  Sổ tay Nhật ký Khí tượng & Hồ sơ Cá nhân
                </WindBreathHeading>
              </CondensationReveal>
            </div>

            <div className="flex items-center gap-3 border-l border-[#1E2421]/18 pl-4">
              <Image
                src={withBasePath("/images/logo-ussh.png")}
                alt="Logo VNU-USSH"
                width={38}
                height={38}
                className="h-9.5 w-9.5 shrink-0 object-contain"
              />
              <div className="leading-snug">
                <p className="text-[13px] font-medium text-[#1E2421]">
                  {OWNER_PROFILE.university}
                </p>
                <p className="font-telemetry text-[9.5px] text-[#5D6B63]">
                  NGÀNH {OWNER_PROFILE.major} · {OWNER_PROFILE.className}
                </p>
              </div>
            </div>
          </header>

          {/* 4 Editorial Field Notebook Spreads with Arched Seasonal Window Vignettes */}
          <div className="mt-14 divide-y divide-[#1E2421]/14">
            {OWNER_PROFILE.journalEntries.map((entry, idx) => {
              const sTheme = SEASON_THEMES[entry.seasonId];
              const isReversed = idx % 2 === 1;

              return (
                <article
                  key={entry.id}
                  onMouseEnter={() => setHoveredSeason(entry.seasonId)}
                  className="grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12 lg:gap-14"
                >
                  {/* Arched Botanical / Weather Window Frame */}
                  <div
                    className={`lg:col-span-5 ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <CondensationReveal delay={0.05}>
                      <div className="relative mx-auto max-w-[420px]">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-t-[160px] rounded-b-xl border border-[#1E2421]/16 shadow-[0_18px_46px_rgba(30,36,33,0.12)]">
                          <Image
                            src={sTheme.sceneImage}
                            alt={sTheme.labelVi}
                            fill
                            sizes="(max-width: 1024px) 92vw, 420px"
                            className="object-cover transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                        {/* Field Postage Stamp underneath Window */}
                        <div className="mt-3 flex items-center justify-between px-1 font-telemetry text-[9.5px] text-[#5D6B63]">
                          <span style={{ color: sTheme.accentHex }}>
                            ● {entry.temperature}
                          </span>
                          <span>{entry.coordinates}</span>
                        </div>
                      </div>
                    </CondensationReveal>
                  </div>

                  {/* Clean Open Editorial Copy (NO chunky SaaS cards) */}
                  <div
                    className={`lg:col-span-7 ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <CondensationReveal delay={0.1}>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className="font-telemetry border px-2.5 py-0.5 text-[10px]"
                          style={{
                            borderColor: sTheme.accentHex,
                            color: sTheme.accentHex,
                          }}
                        >
                          {entry.stampCode}
                        </span>
                        <span className="font-telemetry text-[10px] text-[#5D6B63]">
                          {entry.topic}
                        </span>
                      </div>

                      <WindBreathHeading
                        as="h3"
                        className="mt-4 text-[clamp(1.6rem,2.8vw,2.35rem)] font-medium text-[#1E2421]"
                      >
                        {entry.heading}
                      </WindBreathHeading>

                      <p className="mt-4 text-[16.5px] leading-[1.82] text-[#36413B]">
                        {entry.body}
                      </p>
                    </CondensationReveal>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Direct Panoramic Gateway into Horizontal 07-Project Corridor */}
          <div className="mt-10 border-t-2 border-[#1E2421] pt-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="font-telemetry text-[10.5px] text-[#C25170]">
                  CHẶNG TIẾP THEO · HÀNH LANG CUỘN NGANG 07 KHUNG CỬA SỔ MÙA
                </span>
                <WindBreathHeading
                  as="h2"
                  className="mt-2 text-[clamp(1.8rem,3.3vw,2.75rem)] font-medium text-[#1E2421]"
                >
                  Bước vào Bức Toàn Cảnh 07 Dự Án
                </WindBreathHeading>
              </div>

              <WeatherLink
                href="/projects"
                targetSeason="spring-rain"
                className="season-focus inline-flex items-center gap-2 rounded-full bg-[#1E2421] px-6 py-3 font-telemetry text-[11px] text-[#FAF6F2] transition-transform duration-300 hover:scale-[1.03]"
              >
                <span>Khám phá Hành lang Cuộn Ngang →</span>
              </WeatherLink>
            </div>

            {/* Compact 7-Season Index Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROJECTS.map((proj) => {
                const st = SEASON_THEMES[proj.seasonId];
                return (
                  <WeatherLink
                    key={proj.slug}
                    href={`/projects/${proj.slug}`}
                    targetSeason={proj.seasonId}
                    onMouseEnter={() => setHoveredSeason(proj.seasonId)}
                    className="season-focus group flex flex-col justify-between border border-[#1E2421]/14 bg-white/75 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1E2421]/45"
                  >
                    <div className="flex items-center justify-between font-telemetry text-[9.5px]">
                      <span style={{ color: st.accentHex }}>
                        {proj.code} · {st.labelVi}
                      </span>
                      <span className="text-[#5D6B63]">
                        {st.temperatureLabel}
                      </span>
                    </div>
                    <p className="font-display mt-2.5 text-[16px] font-medium leading-snug text-[#1E2421] group-hover:underline">
                      {proj.title}
                    </p>
                  </WeatherLink>
                );
              })}

              <WeatherLink
                href="/reflection"
                targetSeason="dawn-rainbow"
                onMouseEnter={() => setHoveredSeason("dawn-rainbow")}
                className="season-focus group flex flex-col justify-between border border-[#C96A32]/40 bg-[#FBF5EE] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C96A32]"
              >
                <span className="font-telemetry text-[9.5px] text-[#C96A32]">
                  TỔNG KẾT · 21°C
                </span>
                <p className="font-display mt-2.5 text-[16px] font-medium leading-snug text-[#1E2421]">
                  Bình minh sau bão & Chiêm nghiệm 4 Mùa →
                </p>
              </WeatherLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
