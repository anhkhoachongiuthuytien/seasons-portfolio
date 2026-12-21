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

const SEASON_MEMORY_STAGES: {
  seasonId: SeasonId;
  roman: string;
  label: string;
  temp: string;
  projectsCode: string;
  href: string;
  image: string;
  highlight: string;
  lesson: string;
}[] = [
  {
    seasonId: "spring-rain",
    roman: "I",
    label: "Mùa Xuân · Khởi nguyên",
    temp: "18°C",
    projectsCode: "WS-01",
    href: "/projects/du-an-1",
    image: withBasePath("/images/projects/proj-1-spring.jpg"),
    highlight:
      "Chuẩn hóa 18 bước quản trị tệp tin & thiết lập nền nếp lưu trữ khoa học cho toàn bộ hành trình đại học.",
    lesson: PROJECTS[0].lesson,
  },
  {
    seasonId: "summer-clouds",
    roman: "II",
    label: "Mùa Hạ · Khai phá & Prompt",
    temp: "31°C → 25°C",
    projectsCode: "WS-02 · WS-03",
    href: "/projects/du-an-2",
    image: withBasePath("/images/projects/proj-2-summer.jpg"),
    highlight:
      "Khảo cứu học thuật Ngoại giao cây tre Việt Nam (2016–2025) theo 5 tiêu chí và làm chủ kỹ thuật Prompt 3 cấp độ.",
    lesson: PROJECTS[1].lesson,
  },
  {
    seasonId: "autumn-gold",
    roman: "III",
    label: "Mùa Thu · Cộng tác & Sáng tạo",
    temp: "19°C → 13°C",
    projectsCode: "WS-04 · WS-05",
    href: "/projects/du-an-4",
    image: withBasePath("/images/projects/proj-4-autumn.jpg"),
    highlight:
      "Điều phối Nhóm 16 xây dựng ngân hàng đề Lịch sử Đảng và sáng tạo trọn bộ 07 slides AI Marketing cá nhân hóa.",
    lesson: PROJECTS[4].lesson,
  },
  {
    seasonId: "aurora-night",
    roman: "IV",
    label: "Mùa Đông · Liêm chính & Phản biện",
    temp: "-2°C → -12°C",
    projectsCode: "WS-06 · WS-07",
    href: "/projects/du-an-7",
    image: withBasePath("/images/seasons/aurora-night.jpg"),
    highlight:
      "Thiết lập 5 nguyên tắc Đạo đức AI học thuật (UEH · PESTLE VinFast) và phân tích diễn ngôn báo chí đa nguồn.",
    lesson: PROJECTS[6].lesson,
  },
];

/**
 * `/reflection` — Museum-Grade Twilight-to-Dawn Exhibition Finale
 * Completely redesigned into a cohesive, refined dark-twilight & warm-gold aesthetic:
 * - Act 1 (94vh): Serene Golden-Hour Mirror Ocean Horizon (`dawn-finale.jpg`) + clean centered calligraphy (zero cluttered boxes or blurry orbs!)
 * - Act 2: Interactive 4-Season Archival Split Stage (select Xuân/Hạ/Thu/Đông to switch live large cinema plate + per-season atmospheric FX!)
 * - Act 3: Refined 3-Column Editorial Triptych + Quiet Closing Horizon
 */
export function DawnReflectionClient() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [activeMemIdx, setActiveMemIdx] = useState(0);
  const [inMemoryStage, setInMemoryStage] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const memRef = useRef<HTMLElement | null>(null);
  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeMemory = SEASON_MEMORY_STAGES[activeMemIdx];
  const activeStageSeason: SeasonId = inMemoryStage
    ? activeMemory.seasonId
    : "dawn-rainbow";
  const activeTheme = SEASON_THEMES[activeMemory.seasonId];

  useEffect(() => {
    setWeather({
      activeSeason: activeStageSeason,
      horizontalVelocity: 0,
      seasonProgress: 1,
    });
  }, [activeStageSeason, setWeather]);

  useEffect(() => {
    const onScroll = () => {
      const m = memRef.current;
      if (!m) return;
      const r = m.getBoundingClientRect();
      setInMemoryStage(r.top < window.innerHeight * 0.65 && r.bottom > window.innerHeight * 0.25);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let ctx: gsap.Context | undefined;
    if (
      rootRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ctx = gsap.context(() => {
        const els = rootRef.current?.querySelectorAll<HTMLElement>("[data-exhibit-reveal]");
        els?.forEach((el, idx) => {
          gsap.fromTo(
            el,
            { opacity: 0.2, y: 34 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              delay: idx * 0.05,
              ease: "power3.out",
              clearProps: "transform,opacity",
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

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-[#0B121C] text-[#F4EFE8]"
    >
      {/* ================================================================= */}
      {/* ACT 1 (94vh): SERENE MIRROR-OCEAN DAWN HORIZON OPENING            */}
      {/* Minimalist museum cinema composition — zero ugly floating boxes!  */}
      {/* ================================================================= */}
      <header
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({
            x: ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 16,
            y: ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 10,
          });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative flex min-h-[94vh] w-full flex-col justify-between overflow-hidden px-5 pt-20 pb-16 sm:px-10 sm:pt-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 transition-transform duration-700 ease-out"
          style={{
            transform: `scale(1.05) translate3d(${(-tilt.x).toFixed(1)}px, ${(-tilt.y).toFixed(1)}px, 0)`,
          }}
        >
          <Image
            src={withBasePath("/images/projects/dawn-finale.jpg")}
            alt="Chân trời bình minh phản chiếu trên mặt biển tĩnh lặng"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Seamless Cinema Gradient dissolving into #0B121C below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,18,28,0.58)_0%,rgba(11,18,28,0.22)_44%,rgba(11,18,28,0.78)_82%,#0B121C_100%)]"
        />

        {/* Delicate fine golden-hour morning air dust */}
        <SeasonAtmosphericFX
          seasonId="dawn-rainbow"
          className="!absolute !inset-0 !z-10"
        />

        {/* Top Minimalist Exhibition Bar */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 text-white">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/25 bg-[#0B121C]/45 px-3.5 py-1.5 backdrop-blur-md">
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

          <span className="rounded-full border border-white/25 bg-[#0B121C]/45 px-4 py-1.5 text-white/92 backdrop-blur-md">
            <ScrambleTelemetry
              text="CHƯƠNG CUỐI · 21°C · BÌNH MINH SAU BỐN MÙA"
              className="text-[10px]"
            />
          </span>
        </div>

        {/* Centered Museum Typography Composition */}
        <div className="relative z-30 mx-auto my-auto max-w-4xl py-16 text-center text-white">
          <span className="font-telemetry inline-block text-[10.5px] tracking-[0.26em] text-[#F8D8A8]">
            TỔNG KẾT HÀNH TRÌNH · 07 KHUNG CỬA SỔ TRI THỨC
          </span>

          <PoeticInkHeading
            as="h1"
            className="mt-4 text-[clamp(2.8rem,6.6vw,5.8rem)] font-medium leading-[1.03] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.45)]"
          >
            Đi qua Bốn Mùa, đón Chân Trời Mới
          </PoeticInkHeading>

          <div className="mx-auto my-7 h-[1px] w-28 bg-gradient-to-r from-transparent via-[#F8D8A8] to-transparent" />

          <p className="font-poetic mx-auto max-w-2xl text-[clamp(1.3rem,2.3vw,1.85rem)] italic leading-[1.45] text-[#FFF4E4]">
            {OWNER_PROFILE.quote}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <a
              href="#hoi-uc-bon-mua"
              className="season-focus rounded-full border border-white/35 bg-white/12 px-6 py-2.5 font-telemetry text-[10px] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0B121C]"
            >
              Nhìn lại 04 Mùa ↓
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
      </header>

      {/* ================================================================= */}
      {/* ACT 2: INTERACTIVE 4-SEASON ARCHIVAL SPLIT STAGE (DARK TWILIGHT)  */}
      {/* ================================================================= */}
      <section
        id="hoi-uc-bon-mua"
        ref={memRef}
        className="relative z-30 mx-auto max-w-[1280px] px-5 py-20 sm:px-10"
      >
        <div
          data-exhibit-reveal
          className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-6"
        >
          <div>
            <span className="font-telemetry text-[10px] text-[#F8D8A8]">
              HỒI ỨC 04 MÙA · ĐỐI CHIẾU SẢN PHẨM THỰC HÀNH
            </span>
            <SunbeamShimmerHeading
              as="h2"
              className="mt-2 text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold"
            >
              Bốn Mùa Lưu Dấu Trưởng Thành
            </SunbeamShimmerHeading>
          </div>
          <span className="font-telemetry text-[9.5px] text-white/55">
            CHỌN TỪNG MÙA ĐỂ ĐỔI KHUNG CẢNH & HIỆU ỨNG THỜI TIẾT
          </span>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT: 4 Tactile Editorial Season Tabs */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            {SEASON_MEMORY_STAGES.map((item, idx) => {
              const isCur = idx === activeMemIdx;
              const st = SEASON_THEMES[item.seasonId];
              return (
                <button
                  key={item.roman}
                  type="button"
                  onMouseEnter={() => setActiveMemIdx(idx)}
                  onClick={() => setActiveMemIdx(idx)}
                  className="season-focus group relative flex flex-col items-start rounded-2xl border p-5 text-left transition-all duration-400"
                  style={{
                    backgroundColor: isCur
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(255,255,255,0.02)",
                    borderColor: isCur
                      ? `${st.accentHex}aa`
                      : "rgba(255,255,255,0.1)",
                  }}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className="font-telemetry text-[10px] font-semibold"
                      style={{ color: isCur ? st.accentHex : "rgba(255,255,255,0.55)" }}
                    >
                      {item.roman} · {item.projectsCode}
                    </span>
                    <span className="font-telemetry text-[9.5px] text-white/55">
                      {item.temp}
                    </span>
                  </div>
                  <span className="font-poetic mt-1.5 text-2xl font-medium italic text-white">
                    {item.label}
                  </span>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-white/72">
                    {item.highlight}
                  </p>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Live Large Cinema Window with Real Per-Season FX */}
          <div className="lg:col-span-7">
            <div className="relative flex h-full min-h-[460px] flex-col justify-between overflow-hidden rounded-3xl border border-white/18 bg-[#121D2C] p-7 shadow-[0_30px_90px_rgba(0,0,0,0.48)] sm:p-10">
              {SEASON_MEMORY_STAGES.map((item, idx) => {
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
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09111B]/95 via-[#09111B]/42 to-[#09111B]/35"
              />

              {/* Live Seasonal Particle FX right inside the Exhibition Frame */}
              <SeasonAtmosphericFX
                seasonId={activeMemory.seasonId}
                className="!absolute !inset-0 !z-10"
              />

              <div className="relative z-20 flex items-center justify-between">
                <span
                  className="font-telemetry rounded-full border border-white/25 px-3.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md"
                  style={{ backgroundColor: `${activeTheme.accentHex}cc` }}
                >
                  MÙA {activeMemory.roman} · {activeMemory.projectsCode}
                </span>
                <span className="font-telemetry rounded-full bg-black/45 px-3 py-1 text-[10px] text-white/90 backdrop-blur-md">
                  {activeMemory.temp}
                </span>
              </div>

              <div className="relative z-20 mt-auto pt-24">
                <span className="font-telemetry block text-[9.5px] text-[#F8D8A8]">
                  BÀI HỌC ĐỌNG LẠI
                </span>
                <p className="font-poetic mt-2 text-[clamp(1.45rem,2.4vw,2rem)] italic leading-[1.38] text-white">
                  “{activeMemory.lesson}”
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/18 pt-5">
                  <span className="text-[13.5px] text-white/75">
                    {activeMemory.label}
                  </span>
                  <WeatherLink
                    href={activeMemory.href}
                    targetSeason={activeMemory.seasonId}
                    className="season-focus inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-telemetry text-[10px] font-semibold text-[#0B121C] transition-transform hover:scale-105"
                  >
                    <span>Mở lại hồ sơ mùa này →</span>
                  </WeatherLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 3: CLEAN 3-COLUMN EDITORIAL TRIPTYCH & QUIET CLOSING          */}
      {/* ================================================================= */}
      <section className="relative z-30 border-t border-white/10 bg-[#0F1826]">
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

          {/* Minimalist Closing Signature Band */}
          <footer className="mt-20 flex flex-col items-center border-t border-white/12 pt-14 pb-10 text-center">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white/60 shadow-lg">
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
                className="season-focus rounded-full bg-white px-6 py-2.5 font-telemetry text-[10.5px] font-semibold text-[#0B121C] transition-transform hover:scale-105"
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
