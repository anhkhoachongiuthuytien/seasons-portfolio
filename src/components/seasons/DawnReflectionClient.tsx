"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, REFLECTION_CONTENT } from "@/data/portfolio";
import { SEASON_THEMES, type SeasonId } from "@/data/seasons";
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

const SEASON_REC_LINKS: Record<string, string> = {
  "spring-rain": "/projects/du-an-1",
  "summer-clouds": "/projects/du-an-2",
  "autumn-gold": "/projects/du-an-4",
  "aurora-night": "/projects/du-an-7",
};

/**
 * `/reflection` — Cinematic 4-Act Dawn Finale (`Bình Minh Sau Bão`):
 * - Act 1 (90vh): Full-bleed mouse-parallax Golden Hour Rainbow Horizon Hero.
 * - Act 2: Interactive 4-Season Visual Window Gallery (tall painterly expanding panels, NOT boring boxes!).
 * - Act 3: Sticky Editorial Reflection Manifesto + 3 ScrollTrigger Chapters.
 * - Act 4: Full-Bleed Sunset-to-Dawn Closing Postcard Horizon.
 */
export function DawnReflectionClient() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [focusedSeason, setFocusedSeason] = useState<SeasonId>("dawn-rainbow");
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const setWeather = useWeatherStore((s) => s.setWeather);
  const dawnTheme = SEASON_THEMES["dawn-rainbow"];

  useEffect(() => {
    setWeather({
      activeSeason: focusedSeason,
      horizontalVelocity: 0,
      seasonProgress: 1,
    });
  }, [focusedSeason, setWeather]);

  useEffect(() => {
    if (
      !bodyRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      const blocks = bodyRef.current?.querySelectorAll<HTMLElement>(
        "[data-dawn-reveal]"
      );
      blocks?.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 46 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            delay: idx * 0.06,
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
    }, bodyRef);

    return () => ctx.revert();
  }, []);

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
    <div ref={bodyRef} className="relative w-full bg-[#FAF6F0] text-[#1E2229]">
      {/* ================================================================= */}
      {/* ACT 1 (90vh): FULL-BLEED GOLDEN-HOUR RAINBOW HORIZON HERO         */}
      {/* ================================================================= */}
      <header
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative flex min-h-[88vh] w-full flex-col justify-between overflow-hidden px-5 pt-7 pb-16 sm:px-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform: `scale(1.07) translate3d(${-tilt.x}px, ${-tilt.y}px, 0)`,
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

        {/* Subtle Mouse-Reactive Golden Sunbeam & Rainbow Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50 transition-transform duration-500"
          style={{
            transform: `translate3d(${tilt.x * 1.4}px, ${tilt.y * 0.9}px, 0)`,
            background:
              "radial-gradient(ellipse 65% 48% at 50% 42%, rgba(255,222,166,0.36), rgba(154,210,242,0.2) 55%, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/38 via-black/15 to-black/78"
        />

        {/* Top Byline Header */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1260px] flex-wrap items-center justify-between gap-3 text-white">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/35 bg-black/30 px-3.5 py-1.5 backdrop-blur-md">
            <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white/85">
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

          <span className="font-telemetry rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 text-[10px] text-white/90 backdrop-blur-md">
            21°C · BÌNH MINH SAU BÃO · HOÀN TẤT 07 MÙA
          </span>
        </div>

        {/* Hero Headline & Scroll Prompt */}
        <div className="relative z-30 mx-auto mt-auto w-full max-w-[1260px] pt-24 text-white">
          <CondensationReveal scrollTriggered={false} triggerKey="dawn-hero">
            <span className="font-telemetry block text-[10.5px] text-white/85">
              CHƯƠNG CUỐI · PANORAMIC DAWN FINALE
            </span>
            <WindBreathHeading
              as="h1"
              className="mt-3 max-w-4xl text-[clamp(2.4rem,5.4vw,4.8rem)] font-medium leading-[1.08] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.42)]"
            >
              Đi qua Bốn Mùa, đón Ánh Bình Minh Mới
            </WindBreathHeading>
            <p className="font-display mt-5 max-w-2xl text-[clamp(1.15rem,2vw,1.55rem)] italic leading-[1.5] text-white/92">
              {OWNER_PROFILE.quote}
            </p>
          </CondensationReveal>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ACT 2: INTERACTIVE 4-SEASON VISUAL WINDOW GALLERY                 */}
      {/* (Tall painterly full-bleed seasonal portals, ZERO plain boxes!)   */}
      {/* ================================================================= */}
      <section className="relative z-30 mx-auto max-w-[1280px] px-5 pt-20 pb-14 sm:px-10">
        <div
          data-dawn-reveal
          className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#1E2229]/15 pb-6"
        >
          <div>
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              NHÌN LẠI 04 MÙA · 07 KHUNG CỬA SỔ DỰ ÁN
            </span>
            <WindBreathHeading
              as="h2"
              className="mt-1.5 text-[clamp(1.8rem,3.3vw,2.75rem)] font-medium text-[#1E2229]"
            >
              Dấu ấn qua từng Mùa Thời Tiết
            </WindBreathHeading>
          </div>
          <span className="font-telemetry text-[10px] text-[#626C7C]">
            RÊ CHUỘT ĐỂ CHUYỂN KHÍ QUYỂN · BẤM ĐỂ MỞ LẠI BÀI
          </span>
        </div>

        <div className="flex flex-col gap-4 lg:h-[430px] lg:flex-row">
          {REFLECTION_CONTENT.seasonRecaps.map((recap, idx) => {
            const st = SEASON_THEMES[recap.seasonId];
            const isActive = focusedSeason === recap.seasonId;
            return (
              <WeatherLink
                key={recap.seasonName}
                href={SEASON_REC_LINKS[recap.seasonId] ?? "/projects"}
                targetSeason={recap.seasonId}
                onMouseEnter={() => setFocusedSeason(recap.seasonId)}
                onMouseLeave={() => setFocusedSeason("dawn-rainbow")}
                className={`season-focus group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-[#1E2229]/14 p-6 text-white shadow-[0_18px_46px_rgba(20,28,36,0.14)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-full ${
                  isActive ? "lg:flex-[1.75]" : "lg:flex-[1]"
                }`}
              >
                <Image
                  src={st.sceneImage}
                  alt={recap.seasonName}
                  fill
                  sizes="(max-width: 1024px) 92vw, 38vw"
                  className={`object-cover transition-transform duration-1000 ${
                    isActive ? "scale-106" : "group-hover:scale-105"
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/84 via-black/32 to-black/42"
                />

                <div className="relative z-10 flex items-center justify-between font-telemetry text-[9.5px] text-white/90">
                  <span>0{idx + 1} · {recap.temp}</span>
                  <span className="rounded-full border border-white/30 bg-black/25 px-2.5 py-0.5 backdrop-blur-sm">
                    {st.temperatureLabel}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className="font-display text-2xl font-medium text-white">
                    {recap.seasonName}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-white/90">
                    {recap.highlight}
                  </p>
                  <span className="font-telemetry mt-4 inline-block text-[9.5px] text-white/85 transition-transform duration-300 group-hover:translate-x-1">
                    Xem lại khung cửa sổ →
                  </span>
                </div>
              </WeatherLink>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 3: STICKY EDITORIAL REFLECTION MANIFESTO (3 CHAPTERS)         */}
      {/* ================================================================= */}
      <section className="journal-grid-bg relative z-30 mx-auto max-w-[1280px] px-5 py-20 sm:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Almanac Identity */}
          <aside className="lg:sticky lg:top-12 lg:col-span-5">
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              TỰ SỰ SAU 07 CHẶNG · QUỐC TẾ HỌC VNU-USSH
            </span>
            <WindBreathHeading
              as="h2"
              className="mt-2 text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium text-[#1E2229]"
            >
              Chiêm nghiệm & Chân trời Mới
            </WindBreathHeading>

            <div className="mt-6 flex items-center gap-4 border-y border-[#1E2229]/14 py-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#1E2229]/20">
                <Image
                  src={OWNER_PROFILE.avatarImage}
                  alt={OWNER_PROFILE.fullName}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-lg font-medium text-[#1E2229]">
                  {OWNER_PROFILE.fullName}
                </p>
                <p className="font-telemetry text-[9.5px] text-[#626C7C]">
                  {OWNER_PROFILE.studentId} · {OWNER_PROFILE.className}
                </p>
                <p className="mt-0.5 text-[13px] text-[#4A5563]">
                  {PROJECTS.length} báo cáo hoàn chỉnh · 4 mùa trải nghiệm
                </p>
              </div>
            </div>

            <a
              href={REFLECTION_CONTENT.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="season-focus mt-6 inline-flex items-center gap-2 font-telemetry text-[10.5px] text-[#1E2229]"
            >
              <HandDrawnInkText accentColor="#C96A32">
                Mở thư mục Google Drive lưu trữ gốc ↗
              </HandDrawnInkText>
            </a>
          </aside>

          {/* Right 3-Part Editorial Chapters */}
          <div className="space-y-14 lg:col-span-7">
            <article
              data-dawn-reveal
              className="border-t border-[#1E2229]/20 pt-8"
            >
              <span className="font-telemetry text-[10px] font-semibold text-[#C96A32]">
                01 · TỔNG KẾT HÀNH TRÌNH
              </span>
              <h3 className="font-display mt-2.5 text-[clamp(1.5rem,2.5vw,2.1rem)] font-medium text-[#1E2229]">
                Bảy khung cửa sổ thời tiết
              </h3>
              <p className="mt-4 text-[16.5px] leading-[1.85] text-[#353E49]">
                {REFLECTION_CONTENT.summaryJourney}
              </p>
            </article>

            <article
              data-dawn-reveal
              className="border-t border-[#1E2229]/20 pt-8"
            >
              <span className="font-telemetry text-[10px] font-semibold text-[#C96A32]">
                02 · CHIÊM NGHIỆM CỐT LÕI
              </span>
              <h3 className="font-display mt-2.5 text-[clamp(1.5rem,2.5vw,2.1rem)] font-medium text-[#1E2229]">
                Công cụ AI & Dấu ấn con người
              </h3>
              <p className="mt-4 text-[16.5px] leading-[1.85] text-[#353E49]">
                {REFLECTION_CONTENT.coreInsight}
              </p>
            </article>

            <article
              data-dawn-reveal
              className="border-t border-[#1E2229]/20 pt-8"
            >
              <span className="font-telemetry text-[10px] font-semibold text-[#C96A32]">
                03 · ĐỊNH HƯỚNG CHẶNG TIẾP THEO
              </span>
              <h3 className="font-display mt-2.5 text-[clamp(1.5rem,2.5vw,2.1rem)] font-medium text-[#1E2229]">
                Vươn ra chân trời Quốc tế học
              </h3>
              <p className="mt-4 text-[16.5px] leading-[1.85] text-[#353E49]">
                {REFLECTION_CONTENT.futureDirection}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 4: FULL-BLEED PANORAMIC DAWN POSTCARD CLOSING BAND            */}
      {/* ================================================================= */}
      <footer className="relative z-30 mt-8 overflow-hidden px-5 pt-24 pb-36 text-center text-white sm:px-10">
        <Image
          src={dawnTheme.sceneImage}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(14,22,30,0.48)_0%,rgba(10,16,24,0.86)_78%)]"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="font-telemetry text-[10px] text-white/80">
            BÌNH MINH SAU BÃO · KHÉP VÒNG 4 MÙA
          </span>

          <CondensationReveal>
            <blockquote className="font-display mt-5 text-[clamp(1.6rem,3.3vw,2.65rem)] italic leading-[1.4] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
              {REFLECTION_CONTENT.closingQuote}
            </blockquote>
          </CondensationReveal>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <WeatherLink
              href="/"
              targetSeason="spring-rain"
              className="season-focus font-display text-xl italic text-white"
            >
              <HandDrawnInkText accentColor="#FBD38D">
                Mở lại vòng quay Mùa Xuân
              </HandDrawnInkText>
            </WeatherLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
