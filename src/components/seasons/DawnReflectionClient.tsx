"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, REFLECTION_CONTENT } from "@/data/portfolio";
import { type SeasonId } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import { SeasonAtmosphericFX } from "@/components/weather/SeasonAtmosphericFX";
import {
  HandDrawnInkText,
  PoeticInkHeading,
  ScrambleTelemetry,
  SunbeamShimmerHeading,
} from "@/components/weather/WeatherTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface DawnSeasonStage {
  seasonId: SeasonId;
  roman: string;
  shortName: string;
  label: string;
  dawnTime: string;
  temp: string;
  accentHex: string;
  glowCss: string;
  projectsCode: string;
  href: string;
  image: string;
  dawnPoetic: string;
  highlight: string;
  lesson: string;
}

const DAWN_SEASONS: DawnSeasonStage[] = [
  {
    seasonId: "spring-rain",
    roman: "I",
    shortName: "Xuân Bình Minh",
    label: "Mùa Xuân lúc Bình minh",
    dawnTime: "05:25 AM",
    temp: "17°C · Sương sớm",
    accentHex: "#F5A8BE",
    glowCss: "rgba(245, 168, 190, 0.24)",
    projectsCode: "WS-01",
    href: "/projects/du-an-1",
    image: withBasePath("/images/dawn/dawn-spring.jpg"),
    dawnPoetic:
      "Tia nắng hồng đầu ngày khẽ đánh thức hàng hoa anh đào còn đọng sương bên dòng kênh tĩnh lặng.",
    highlight:
      "Chuẩn hóa 18 bước quản trị tệp tin & thiết lập nền nếp lưu trữ khoa học cho toàn bộ hành trình đại học.",
    lesson: PROJECTS[0].lesson,
  },
  {
    seasonId: "summer-clouds",
    roman: "II",
    shortName: "Hạ Bình Minh",
    label: "Mùa Hạ lúc Bình minh",
    dawnTime: "05:12 AM",
    temp: "25°C · Biển sớm",
    accentHex: "#FFD98E",
    glowCss: "rgba(255, 217, 142, 0.25)",
    projectsCode: "WS-02 · WS-03",
    href: "/projects/du-an-2",
    image: withBasePath("/images/dawn/dawn-summer.jpg"),
    dawnPoetic:
      "Mặt trời vừa nhô khỏi đường chân trời biển xanh, dát vàng lên những tầng mây trắng ban mai.",
    highlight:
      "Khảo cứu học thuật Ngoại giao cây tre Việt Nam (2016–2025) theo 5 tiêu chí và làm chủ kỹ thuật Prompt 3 cấp độ.",
    lesson: PROJECTS[1].lesson,
  },
  {
    seasonId: "autumn-gold",
    roman: "III",
    shortName: "Thu Bình Minh",
    label: "Mùa Thu lúc Bình minh",
    dawnTime: "05:40 AM",
    temp: "15°C · Mù sương",
    accentHex: "#F4A26B",
    glowCss: "rgba(244, 162, 107, 0.25)",
    projectsCode: "WS-04 · WS-05",
    href: "/projects/du-an-4",
    image: withBasePath("/images/dawn/dawn-autumn.jpg"),
    dawnPoetic:
      "Làn sương mai bảng lảng ôm lấy thung lũng lá phong đỏ, xuyên qua là vạt nắng mật ong dịu dàng.",
    highlight:
      "Điều phối Nhóm 16 xây dựng ngân hàng đề Lịch sử Đảng và sáng tạo trọn bộ 07 slides AI Marketing cá nhân hóa.",
    lesson: PROJECTS[4].lesson,
  },
  {
    seasonId: "winter-snow",
    roman: "IV",
    shortName: "Đông Bình Minh",
    label: "Mùa Đông lúc Bình minh",
    dawnTime: "06:08 AM",
    temp: "1°C · Rạng đông",
    accentHex: "#DFC8FA",
    glowCss: "rgba(223, 200, 250, 0.24)",
    projectsCode: "WS-06 · WS-07",
    href: "/projects/du-an-7",
    image: withBasePath("/images/dawn/dawn-winter.jpg"),
    dawnPoetic:
      "Ánh rạng đông màu hoa hồng và tím nhạt phủ ấm lên đỉnh tuyết trắng, soi bóng mặt hồ đóng băng.",
    highlight:
      "Thiết lập 5 nguyên tắc Đạo đức AI học thuật (UEH · PESTLE VinFast) và phân tích diễn ngôn báo chí đa nguồn.",
    lesson: PROJECTS[6].lesson,
  },
];

/**
 * `/reflection` — Four Seasons at Dawn (Xuân · Hạ · Thu · Đông lúc Bình minh)
 * - Act 1 (96vh): Interactive Full-Bleed Dawn Cinema Hero switching seamlessly across Spring, Summer, Autumn & Winter at Sunrise
 * - Act 2: Interactive 4-Season Dawn Archival Split Stage + 4-Tile Dawn Panorama Strip with live per-season FX
 * - Act 3: Refined 3-Column Dawn Editorial Triptych + Warm Sunrise Closing Signature
 */
export function DawnReflectionClient() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [heroDawnIdx, setHeroDawnIdx] = useState(0);
  const [autoPlayPaused, setAutoPlayPaused] = useState(false);
  const [activeMemIdx, setActiveMemIdx] = useState(0);
  const [inMemoryStage, setInMemoryStage] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const memRef = useRef<HTMLElement | null>(null);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeHero = DAWN_SEASONS[heroDawnIdx] ?? DAWN_SEASONS[0];
  const activeMemory = DAWN_SEASONS[activeMemIdx] ?? DAWN_SEASONS[0];
  const activeStageSeason: SeasonId = inMemoryStage
    ? activeMemory.seasonId
    : "dawn-rainbow";

  useEffect(() => {
    setWeather({
      activeSeason: activeStageSeason,
      horizontalVelocity: 0,
      seasonProgress: 1,
    });
  }, [activeStageSeason, setWeather]);

  // Gentle cinematic auto-cycle through the 4 Dawn Seasons in the hero (pauses when user picks one)
  useEffect(() => {
    if (autoPlayPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setHeroDawnIdx((prev) => (prev + 1) % DAWN_SEASONS.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlayPaused]);

  useEffect(() => {
    const onScroll = () => {
      const m = memRef.current;
      if (!m) return;
      const r = m.getBoundingClientRect();
      setInMemoryStage(
        r.top < window.innerHeight * 0.65 && r.bottom > window.innerHeight * 0.25
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let ctx: gsap.Context | undefined;
    if (
      rootRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ctx = gsap.context(() => {
        const els =
          rootRef.current?.querySelectorAll<HTMLElement>("[data-exhibit-reveal]");
        els?.forEach((el, idx) => {
          gsap.fromTo(
            el,
            { opacity: 0.15, y: 34, filter: "blur(4px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.85,
              delay: (idx % 3) * 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity,filter",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }, rootRef);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      ctx?.revert();
    };
  }, []);

  const selectHeroDawn = (idx: number) => {
    setHeroDawnIdx(idx);
    setActiveMemIdx(idx);
    setAutoPlayPaused(true);
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-[#0C121D] text-[#F6F0E8]"
    >
      {/* ================================================================= */}
      {/* ACT 1 (96vh): 4 SEASONS AT DAWN — INTERACTIVE SUNRISE HERO        */}
      {/* ================================================================= */}
      <header
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({
            x: ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 18,
            y: ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 11,
          });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative flex min-h-[96vh] w-full flex-col justify-between overflow-hidden px-5 pt-20 pb-12 sm:px-10 sm:pt-24"
      >
        {/* Cross-fading 4 Dawn Season Paintings */}
        {DAWN_SEASONS.map((item, idx) => {
          const isCur = idx === heroDawnIdx;
          return (
            <div
              key={item.roman}
              aria-hidden={!isCur}
              className={`pointer-events-none absolute -inset-5 transition-all duration-[1250ms] ease-out ${
                isCur ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transform: `scale(${isCur ? 1.04 : 1.1}) translate3d(${(-tilt.x).toFixed(1)}px, ${(-tilt.y).toFixed(1)}px, 0)`,
              }}
            >
              <Image
                src={item.image}
                alt={item.label}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          );
        })}

        {/* Warm Sunrise Horizon Atmospheric Glow matching active Dawn Season */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse 80% 45% at 50% 62%, ${activeHero.glowCss}, transparent 72%)`,
          }}
        />

        {/* Cinema Scrim dissolving cleanly into #0C121D below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,18,29,0.56)_0%,rgba(12,18,29,0.22)_42%,rgba(12,18,29,0.76)_82%,#0C121D_100%)]"
        />

        {/* Delicate golden-hour morning dust + subtle active season particles */}
        <SeasonAtmosphericFX
          seasonId="dawn-rainbow"
          interactive
          className="!absolute !inset-0 !z-10"
        />

        {/* Top Minimalist Dawn Exhibition Bar */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 text-white">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/25 bg-[#0C121D]/48 px-3.5 py-1.5 backdrop-blur-md">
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

          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#0C121D]/48 px-4 py-1.5 text-white/95 backdrop-blur-md">
            <span
              className="season-ambient-breath h-2 w-2 rounded-full transition-colors duration-500"
              style={{
                backgroundColor: activeHero.accentHex,
                boxShadow: `0 0 10px ${activeHero.accentHex}`,
              }}
            />
            <ScrambleTelemetry
              text={`${activeHero.dawnTime} · ${activeHero.shortName} · ${activeHero.temp}`}
              className="text-[10px]"
            />
          </span>
        </div>

        {/* Centered Museum Typography Composition */}
        <div className="relative z-30 mx-auto my-auto max-w-4xl py-12 text-center text-white">
          <span
            className="font-telemetry inline-block text-[10.5px] tracking-[0.26em] transition-colors duration-700"
            style={{ color: activeHero.accentHex }}
          >
            TỔNG KẾT HÀNH TRÌNH · XUÂN · HẠ · THU · ĐÔNG LÚC BÌNH MINH
          </span>

          <PoeticInkHeading
            as="h1"
            className="mt-4 text-[clamp(2.65rem,6.4vw,5.6rem)] font-medium leading-[1.04] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.45)]"
          >
            Bốn Mùa Trong Ánh Bình Minh
          </PoeticInkHeading>

          <div
            className="mx-auto my-6 h-[1px] w-32 transition-all duration-700"
            style={{
              background: `linear-gradient(90deg, transparent, ${activeHero.accentHex}, transparent)`,
            }}
          />

          <p className="font-poetic mx-auto max-w-2xl text-[clamp(1.25rem,2.1vw,1.72rem)] italic leading-[1.45] text-[#FFF4E6] transition-opacity duration-500">
            “{activeHero.dawnPoetic}”
          </p>

          <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-white/78">
            {OWNER_PROFILE.quote}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <a
              href="#bon-mua-binh-minh"
              className="cta-sheen-btn season-focus rounded-full bg-white px-6 py-2.5 font-telemetry text-[10px] font-semibold text-[#0C121D] shadow-[0_12px_32px_rgba(0,0,0,0.3)] transition-transform duration-300 hover:scale-[1.04]"
            >
              Khám phá 4 Bình Minh ↓
            </a>
            <a
              href={REFLECTION_CONTENT.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="season-focus font-telemetry text-[10px] text-[#F8D8A8] hover:text-white"
            >
              <HandDrawnInkText accentColor="#F8D8A8">
                Mở thư mục Google Drive gốc ↗
              </HandDrawnInkText>
            </a>
          </div>
        </div>

        {/* Bottom 4-Season Sunrise Switcher Bar inside the Hero */}
        <div className="relative z-30 mx-auto w-full max-w-[1040px]">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {DAWN_SEASONS.map((item, idx) => {
              const isCur = idx === heroDawnIdx;
              return (
                <button
                  key={item.roman}
                  type="button"
                  onClick={() => selectHeroDawn(idx)}
                  onMouseEnter={() => selectHeroDawn(idx)}
                  className="season-focus group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 py-2.5 text-left backdrop-blur-md transition-all duration-400"
                  style={{
                    backgroundColor: isCur
                      ? "rgba(18, 26, 40, 0.78)"
                      : "rgba(12, 18, 29, 0.45)",
                    borderColor: isCur
                      ? `${item.accentHex}cc`
                      : "rgba(255,255,255,0.16)",
                  }}
                >
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/25">
                    <Image
                      src={item.image}
                      alt={item.shortName}
                      fill
                      sizes="48px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="font-telemetry block truncate text-[9px] font-semibold"
                      style={{
                        color: isCur ? item.accentHex : "rgba(255,255,255,0.62)",
                      }}
                    >
                      {item.roman} · {item.dawnTime}
                    </span>
                    <span className="font-poetic block truncate text-[16px] font-medium italic text-white">
                      {item.shortName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ACT 2: INTERACTIVE 4-SEASON DAWN EXHIBITION STAGE                 */}
      {/* ================================================================= */}
      <section
        id="bon-mua-binh-minh"
        ref={memRef}
        className="relative z-30 mx-auto max-w-[1280px] px-5 py-20 sm:px-10"
      >
        {/* Ambient dawn backlight behind stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 right-0 left-0 h-[520px] opacity-65 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse 68% 55% at 68% 48%, ${activeMemory.glowCss}, transparent 72%)`,
          }}
        />

        <div
          data-exhibit-reveal
          className="relative mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-6"
        >
          <div>
            <span
              className="font-telemetry text-[10px] font-semibold transition-colors duration-500"
              style={{ color: activeMemory.accentHex }}
            >
              TRIỂN LÃM BÌNH MINH 04 MÙA · ĐỐI CHIẾU HÀNH TRÌNH HỌC TẬP
            </span>
            <SunbeamShimmerHeading
              as="h2"
              className="mt-2 text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold"
            >
              Xuân · Hạ · Thu · Đông Khởi Đầu Ngày Mới
            </SunbeamShimmerHeading>
          </div>
          <span className="font-telemetry text-[9.5px] text-white/55">
            CHỌN TỪNG BÌNH MINH ĐỂ XEM TRANH & BÀI HỌC ĐỌNG LẠI
          </span>
        </div>

        <div className="relative grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT: 4 Tactile Dawn Season Tabs */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            {DAWN_SEASONS.map((item, idx) => {
              const isCur = idx === activeMemIdx;
              return (
                <button
                  key={item.roman}
                  type="button"
                  onMouseEnter={() => setActiveMemIdx(idx)}
                  onClick={() => setActiveMemIdx(idx)}
                  className="season-focus group relative flex flex-col items-start rounded-2xl border p-5 text-left transition-all duration-400"
                  style={{
                    backgroundColor: isCur
                      ? "rgba(255,255,255,0.085)"
                      : "rgba(255,255,255,0.02)",
                    borderColor: isCur
                      ? `${item.accentHex}b8`
                      : "rgba(255,255,255,0.1)",
                  }}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="font-telemetry text-[10px] font-semibold"
                      style={{
                        color: isCur ? item.accentHex : "rgba(255,255,255,0.55)",
                      }}
                    >
                      {item.roman} · {item.dawnTime} · {item.projectsCode}
                    </span>
                    <span className="font-telemetry text-[9.5px] text-white/60">
                      {item.temp}
                    </span>
                  </div>
                  <span className="font-poetic mt-1.5 text-2xl font-medium italic text-white">
                    {item.label}
                  </span>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-white/75">
                    {item.highlight}
                  </p>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Live Large Dawn Cinema Frame with Matching Per-Season FX */}
          <div className="lg:col-span-7">
            <div className="relative flex h-full min-h-[480px] flex-col justify-between overflow-hidden rounded-3xl border border-white/20 bg-[#131C2B] p-7 shadow-[0_32px_95px_rgba(0,0,0,0.52)] sm:p-10">
              {DAWN_SEASONS.map((item, idx) => {
                const isCur = idx === activeMemIdx;
                return (
                  <div
                    key={item.roman}
                    aria-hidden={!isCur}
                    className={`pointer-events-none absolute inset-0 transition-all duration-1000 ease-out ${
                      isCur ? "scale-100 opacity-100" : "scale-108 opacity-0"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.label}
                      fill
                      sizes="(max-width: 1024px) 95vw, 58vw"
                      className="object-cover"
                    />
                  </div>
                );
              })}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A101B]/95 via-[#0A101B]/38 to-[#0A101B]/32"
              />

              {/* Live Seasonal Particle FX right inside the Dawn Exhibition Frame */}
              <SeasonAtmosphericFX
                seasonId={activeMemory.seasonId}
                interactive={false}
                className="!absolute !inset-0 !z-10"
              />

              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="font-telemetry rounded-full border border-white/30 px-3.5 py-1 text-[10px] font-semibold text-[#0C121D] shadow-md backdrop-blur-md"
                  style={{ backgroundColor: `${activeMemory.accentHex}ee` }}
                >
                  {activeMemory.shortName} · {activeMemory.dawnTime}
                </span>
                <span className="font-telemetry rounded-full bg-black/48 px-3.5 py-1 text-[10px] text-white/92 backdrop-blur-md">
                  {activeMemory.projectsCode} · {activeMemory.temp}
                </span>
              </div>

              <div className="relative z-20 mt-auto pt-24">
                <span
                  className="font-telemetry block text-[9.5px]"
                  style={{ color: activeMemory.accentHex }}
                >
                  BÀI HỌC ĐỌNG LẠI LÚC RẠNG ĐÔNG
                </span>
                <p className="font-poetic mt-2 text-[clamp(1.45rem,2.4vw,2rem)] italic leading-[1.38] text-white">
                  “{activeMemory.lesson}”
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/18 pt-5">
                  <span className="text-[13.5px] text-white/78">
                    {activeMemory.label}
                  </span>
                  <WeatherLink
                    href={activeMemory.href}
                    targetSeason={activeMemory.seasonId}
                    className="season-focus inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-telemetry text-[10px] font-semibold text-[#0C121D] transition-transform duration-300 hover:scale-105"
                  >
                    <span>Mở lại hồ sơ mùa này →</span>
                  </WeatherLink>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Panel Panorama Gallery Strip: Spring, Summer, Autumn, Winter at Dawn side-by-side */}
        <div
          data-exhibit-reveal
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {DAWN_SEASONS.map((item, idx) => {
            const isCur = idx === activeMemIdx;
            return (
              <button
                key={item.roman}
                type="button"
                onClick={() => setActiveMemIdx(idx)}
                className="season-focus group relative flex h-44 flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-500"
                style={{
                  borderColor: isCur
                    ? `${item.accentHex}dd`
                    : "rgba(255,255,255,0.14)",
                }}
              >
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="(max-width: 640px) 92vw, 310px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A101B]/88 via-[#0A101B]/28 to-transparent"
                />
                <div className="relative z-10 flex items-center justify-between font-telemetry text-[9px] text-white/90">
                  <span style={{ color: item.accentHex }}>
                    {item.roman} · {item.dawnTime}
                  </span>
                  <span>{item.projectsCode}</span>
                </div>
                <div className="relative z-10">
                  <span className="font-poetic block text-[21px] font-medium italic text-white">
                    {item.shortName}
                  </span>
                  <span className="font-telemetry text-[8.5px] text-white/75">
                    {item.temp}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 3: CLEAN 3-COLUMN DAWN EDITORIAL TRIPTYCH & CLOSING SIGNATURE */}
      {/* ================================================================= */}
      <section className="relative z-30 border-t border-white/10 bg-[#101826]">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
            {[
              {
                num: "01",
                tag: "TỔNG KẾT HÀNH TRÌNH",
                title: "Bảy khung cửa sổ thời tiết",
                body: REFLECTION_CONTENT.summaryJourney,
              },
              {
                num: "02",
                tag: "CHIÊM NGHIỆM CỐT LÕI",
                title: "Công cụ AI & Bản sắc riêng",
                body: REFLECTION_CONTENT.coreInsight,
              },
              {
                num: "03",
                tag: "CHẶNG ĐƯỜNG PHÍA TRƯỚC",
                title: "Chân trời Quốc tế học",
                body: REFLECTION_CONTENT.futureDirection,
              },
            ].map((col) => (
              <article
                key={col.num}
                data-exhibit-reveal
                className="flex flex-col border-t border-[#F8D8A8]/35 pt-7"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-telemetry text-[10px] font-semibold text-[#F8D8A8]">
                    {col.tag}
                  </span>
                  <span className="font-arch text-outline-ghost text-3xl font-bold leading-none">
                    {col.num}
                  </span>
                </div>
                <h3 className="font-poetic mt-3 text-[28px] font-medium italic leading-tight text-white">
                  {col.title}
                </h3>
                <p className="mt-4 text-[15px] leading-[1.85] text-[#CBD6E2]">
                  {col.body}
                </p>
              </article>
            ))}
          </div>

          {/* Minimalist Sunrise Closing Signature Band */}
          <footer className="mt-20 flex flex-col items-center border-t border-white/12 pt-14 pb-10 text-center">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#F8D8A8]/70 shadow-lg">
                <Image
                  src={OWNER_PROFILE.avatarImage}
                  alt={OWNER_PROFILE.fullName}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </div>
              <div className="text-left">
                <p className="font-display text-[15px] font-medium text-white">
                  {OWNER_PROFILE.fullName}
                </p>
                <p className="font-telemetry text-[9px] text-white/60">
                  {OWNER_PROFILE.studentId} · {OWNER_PROFILE.className} · VNU-USSH
                </p>
              </div>
            </div>

            <blockquote className="font-poetic mt-7 max-w-3xl text-[clamp(1.5rem,2.8vw,2.35rem)] italic leading-[1.38] text-[#FFF4E4]">
              {REFLECTION_CONTENT.closingQuote}
            </blockquote>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
              <WeatherLink
                href="/"
                targetSeason="spring-rain"
                className="cta-sheen-btn season-focus rounded-full bg-white px-6 py-2.5 font-telemetry text-[10.5px] font-semibold text-[#0C121D] transition-transform duration-300 hover:scale-105"
              >
                Mở lại vòng quay Mùa Xuân →
              </WeatherLink>

              <WeatherLink
                href="/projects"
                targetSeason="spring-rain"
                className="season-focus font-telemetry text-[10.5px] text-[#F8D8A8]"
              >
                <HandDrawnInkText accentColor="#F8D8A8">
                  Xem lại Sân khấu 07 Dự án
                </HandDrawnInkText>
              </WeatherLink>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
