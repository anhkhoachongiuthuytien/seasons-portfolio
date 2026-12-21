"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { OWNER_PROFILE, REFLECTION_CONTENT } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import {
  CondensationReveal,
  HandDrawnInkText,
  WindBreathHeading,
} from "@/components/weather/WeatherTypography";

/**
 * `/reflection` — Panoramic Postcard Finale (`Bình Minh Sau Bão`):
 * Upper half: Golden-hour rainbow panorama reacting gently to cursor motion.
 * Lower half: Crisp archival reflection postcard + 4-Season Journey Strip + single return link.
 */
export function DawnReflectionClient() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const setWeather = useWeatherStore((s) => s.setWeather);
  const dawnTheme = SEASON_THEMES["dawn-rainbow"];

  useEffect(() => {
    setWeather({
      activeSeason: "dawn-rainbow",
      horizontalVelocity: 0,
      seasonProgress: 1,
    });
  }, [setWeather]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({
      x: Number((nx * 18).toFixed(1)),
      y: Number((ny * 12).toFixed(1)),
    });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FBF5EE] pb-32 text-[#1E2229]">
      {/* ================================================================= */}
      {/* UPPER HALF: PANORAMIC GOLDEN-HOUR RAINBOW HORIZON                 */}
      {/* ================================================================= */}
      <header
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative flex min-h-[58vh] w-full flex-col justify-end overflow-hidden px-5 pt-10 pb-12 sm:px-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform: `scale(1.06) translate3d(${-tilt.x}px, ${-tilt.y}px, 0)`,
          }}
        >
          <Image
            src={dawnTheme.sceneImage}
            alt="Bình minh sau bão cùng cầu vồng trên đường chân trời"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Subtle Mouse-Reactive Prismatic Rainbow Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 transition-transform duration-500"
          style={{
            transform: `translate3d(${tilt.x * 1.4}px, ${tilt.y * 0.8}px, 0)`,
            background:
              "radial-gradient(ellipse 65% 48% at 50% 44%, rgba(255,214,158,0.34), rgba(160,212,240,0.18) 52%, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/72"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1160px] text-white">
          <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-white/35 bg-black/30 px-3.5 py-1.5 backdrop-blur-md">
            <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white/80">
              <Image
                src={OWNER_PROFILE.avatarImage}
                alt={OWNER_PROFILE.fullName}
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <span className="font-telemetry text-[10px] text-white/95">
              {OWNER_PROFILE.fullName} · {OWNER_PROFILE.studentId}
            </span>
            <Image
              src={withBasePath("/images/logo-ussh.png")}
              alt="VNU-USSH"
              width={22}
              height={22}
              className="h-5.5 w-5.5 rounded-full bg-white p-[1px] object-contain"
            />
          </div>

          <CondensationReveal scrollTriggered={false} triggerKey="dawn-hero">
            <span className="font-telemetry block text-[10.5px] text-white/85">
              PANORAMIC POSTCARD FINALE · 21°C · BÌNH MINH SAU BÃO
            </span>
            <WindBreathHeading
              as="h1"
              className="mt-2 max-w-3xl text-[clamp(2.2rem,4.8vw,3.9rem)] font-medium text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
            >
              Khép lại 4 Mùa, đón Ánh Bình Minh Mới
            </WindBreathHeading>
          </CondensationReveal>
        </div>
      </header>

      {/* ================================================================= */}
      {/* LOWER HALF: FOLDED POSTCARD NARRATIVE + 4-SEASON SUMMARY STRIP    */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-[1160px] px-5 pt-14 sm:px-10">
        {/* 4-Column Season Recap Strip */}
        <div className="grid grid-cols-1 gap-4 border-b border-[#1E2229]/15 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {REFLECTION_CONTENT.seasonRecaps.map((recap) => {
            const st = SEASON_THEMES[recap.seasonId];
            const cardAccent = st.isDark ? "#0F766E" : st.accentHex;
            return (
              <div
                key={recap.seasonName}
                onMouseEnter={() => setWeather({ activeSeason: recap.seasonId })}
                onMouseLeave={() => setWeather({ activeSeason: "dawn-rainbow" })}
                className="border-t-2 bg-white/85 p-5 shadow-[0_8px_28px_rgba(30,34,41,0.06)] transition-transform duration-300 hover:-translate-y-1"
                style={{ borderTopColor: cardAccent }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-telemetry text-[9px]">
                  <span style={{ color: cardAccent }}>{recap.seasonName}</span>
                  <span className="shrink-0 text-[#626C7C]">{recap.temp}</span>
                </div>
                <p className="mt-3 text-[14.5px] leading-[1.68] text-[#353D47]">
                  {recap.highlight}
                </p>
              </div>
            );
          })}
        </div>

        {/* 3-Part Narrative Postcard */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <CondensationReveal delay={0.05}>
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              01 · TỔNG KẾT HÀNH TRÌNH
            </span>
            <h2 className="font-display mt-2 text-2xl font-medium text-[#1E2229]">
              Bảy khung cửa sổ thời tiết
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.82] text-[#3C4450]">
              {REFLECTION_CONTENT.summaryJourney}
            </p>
          </CondensationReveal>

          <CondensationReveal delay={0.12}>
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              02 · CHIÊM NGHIỆM CỐT LÕI
            </span>
            <h2 className="font-display mt-2 text-2xl font-medium text-[#1E2229]">
              Công cụ AI & Dấu ấn con người
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.82] text-[#3C4450]">
              {REFLECTION_CONTENT.coreInsight}
            </p>
          </CondensationReveal>

          <CondensationReveal delay={0.19}>
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              03 · ĐỊNH HƯỚNG CHẶNG TIẾP THEO
            </span>
            <h2 className="font-display mt-2 text-2xl font-medium text-[#1E2229]">
              Vươn ra chân trời Quốc tế học
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.82] text-[#3C4450]">
              {REFLECTION_CONTENT.futureDirection}
            </p>
          </CondensationReveal>
        </div>

        {/* Closing Quote, Original Drive Link & Single Return Action */}
        <footer className="mt-16 border-t border-[#1E2229]/15 pt-14 text-center">
          <CondensationReveal>
            <blockquote className="font-display mx-auto max-w-3xl text-[clamp(1.55rem,3vw,2.45rem)] italic leading-[1.42] text-[#1E2229]">
              {REFLECTION_CONTENT.closingQuote}
            </blockquote>
          </CondensationReveal>

          <div className="mt-8 flex flex-col items-center gap-4">
            <a
              href={REFLECTION_CONTENT.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="season-focus font-telemetry text-[10.5px] text-[#626C7C] transition-colors hover:text-[#1E2229]"
            >
              Mở thư mục Google Drive gốc lưu trữ toàn bộ bài tập ↗
            </a>

            <WeatherLink
              href="/"
              targetSeason="spring-rain"
              className="season-focus mt-2 font-display text-xl italic text-[#C96A32]"
            >
              <HandDrawnInkText accentColor="#C96A32">
                Mở lại vòng quay Mùa Xuân
              </HandDrawnInkText>
            </WeatherLink>
          </div>
        </footer>
      </section>
    </div>
  );
}
