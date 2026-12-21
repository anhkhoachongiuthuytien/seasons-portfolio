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
} from "@/components/weather/WeatherTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface PreDawnChapter {
  id: string;
  seasonId: SeasonId;
  roman: string;
  indexStr: string;
  shortName: string;
  label: string;
  dawnTime: string;
  temp: string;
  accentHex: string;
  projectsCode: string;
  href: string;
  image: string;
  reflectionTag: string;
  reflectionTitle: string;
  reflectionBody: string;
  lesson: string;
}

const PREDAWN_CHAPTERS: PreDawnChapter[] = [
  {
    id: "tinh-mo-xuan",
    seasonId: "spring-rain",
    roman: "I",
    indexStr: "01",
    shortName: "Xuân Tinh Mơ",
    label: "Mùa Xuân · 04:50 AM",
    dawnTime: "04:50",
    temp: "16°C",
    accentHex: "#F5A8BE",
    projectsCode: "WS-01",
    href: "/projects/du-an-1",
    image: withBasePath("/images/dawn/dawn-spring.jpg"),
    reflectionTag: "TỔNG KẾT HÀNH TRÌNH",
    reflectionTitle: "Bảy khung cửa sổ thời tiết",
    reflectionBody: REFLECTION_CONTENT.summaryJourney,
    lesson: PROJECTS[0].lesson,
  },
  {
    id: "tinh-mo-ha",
    seasonId: "summer-clouds",
    roman: "II",
    indexStr: "02",
    shortName: "Hạ Tinh Mơ",
    label: "Mùa Hạ · 04:45 AM",
    dawnTime: "04:45",
    temp: "23°C",
    accentHex: "#F5CE82",
    projectsCode: "WS-02 · WS-03",
    href: "/projects/du-an-2",
    image: withBasePath("/images/dawn/dawn-summer.jpg"),
    reflectionTag: "CHIÊM NGHIỆM CỐT LÕI",
    reflectionTitle: "Công cụ AI & Bản sắc riêng",
    reflectionBody: REFLECTION_CONTENT.coreInsight,
    lesson: PROJECTS[1].lesson,
  },
  {
    id: "tinh-mo-thu",
    seasonId: "autumn-gold",
    roman: "III",
    indexStr: "03",
    shortName: "Thu Tinh Mơ",
    label: "Mùa Thu · 05:00 AM",
    dawnTime: "05:00",
    temp: "14°C",
    accentHex: "#EDA06B",
    projectsCode: "WS-04 · WS-05",
    href: "/projects/du-an-4",
    image: withBasePath("/images/dawn/dawn-autumn.jpg"),
    reflectionTag: "CỘNG TÁC & SÁNG TẠO",
    reflectionTitle: "Kết nối tập thể & dấu ấn cá nhân",
    reflectionBody:
      "Từ điều phối Nhóm 16 biên soạn ngân hàng đề Lịch sử Đảng trên Google Docs đến tự tay dàn dựng trọn bộ 07 slides AI Marketing cá nhân hóa, mỗi bài tập tập thể là một dịp rèn luyện sự lắng nghe, kỷ luật tiến độ và tinh thần thẩm mỹ riêng.",
    lesson: PROJECTS[4].lesson,
  },
  {
    id: "tinh-mo-dong",
    seasonId: "winter-snow",
    roman: "IV",
    indexStr: "04",
    shortName: "Đông Tinh Mơ",
    label: "Mùa Đông · 05:20 AM",
    dawnTime: "05:20",
    temp: "0°C",
    accentHex: "#D5C0F5",
    projectsCode: "WS-06 · WS-07",
    href: "/projects/du-an-7",
    image: withBasePath("/images/dawn/dawn-winter.jpg"),
    reflectionTag: "CHẶNG ĐƯỜNG PHÍA TRƯỚC",
    reflectionTitle: "Chân trời Quốc tế học",
    reflectionBody: REFLECTION_CONTENT.futureDirection,
    lesson: PROJECTS[6].lesson,
  },
];

/**
 * `/reflection` — Open-Sky Pre-Dawn Twilight Cinema (Distinct layout from `/`)
 * - Leaves the upper 55%+ of each starry pre-dawn painting completely unobstructed!
 * - Smooth 60fps scroll-scrubbed cross-dissolve across 4 genuine Pre-Dawn paintings (Xuân → Hạ → Thu → Đông)
 * - Features a live Celestial Dawn Horizon Arc (sun-bead gliding along an SVG arc as you scroll)
 * - Compact lower-third museum filmstrip placards weaving each season's lesson with the final reflection
 */
export function DawnReflectionClient() {
  const [activeIdx, setActiveIdx] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sunBeadRef = useRef<SVGCircleElement | null>(null);
  const sunGlowRef = useRef<SVGCircleElement | null>(null);
  const arcProgressRef = useRef<SVGPathElement | null>(null);

  const activeIdxRef = useRef(0);
  const targetPointerRef = useRef({ nx: 0, ny: 0 });
  const smoothPointerRef = useRef({ nx: 0, ny: 0 });
  const targetFloatRef = useRef(0);
  const smoothFloatRef = useRef(0);

  const setWeather = useWeatherStore((s) => s.setWeather);
  const activeChapter = PREDAWN_CHAPTERS[activeIdx] ?? PREDAWN_CHAPTERS[0];

  useEffect(() => {
    activeIdxRef.current = activeIdx;
    setWeather({
      activeSeason: activeChapter.seasonId,
      horizontalVelocity: 0,
      seasonProgress: activeIdx / 3,
    });
  }, [activeIdx, activeChapter.seasonId, setWeather]);

  // 60fps continuous scroll-scrubbed cross-dissolve + rising Dawn Sun Arc
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const computeScrollFloat = () => {
      const track = trackRef.current;
      if (!track) return 0;
      const r = track.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, -r.top / total));
      return ratio * (PREDAWN_CHAPTERS.length - 1);
    };

    const onScroll = () => {
      targetFloatRef.current = computeScrollFloat();
    };

    onScroll();
    smoothFloatRef.current = targetFloatRef.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const lerp = reduced ? 1 : 0.11;
      smoothFloatRef.current += (targetFloatRef.current - smoothFloatRef.current) * lerp;

      const pLerp = reduced ? 1 : 0.08;
      smoothPointerRef.current.nx +=
        (targetPointerRef.current.nx - smoothPointerRef.current.nx) * pLerp;
      smoothPointerRef.current.ny +=
        (targetPointerRef.current.ny - smoothPointerRef.current.ny) * pLerp;

      const progress = smoothFloatRef.current; // 0 .. 3
      const norm = Math.max(0, Math.min(1, progress / 3)); // 0 .. 1
      const nearest = Math.max(
        0,
        Math.min(PREDAWN_CHAPTERS.length - 1, Math.round(progress))
      );
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIdx(nearest);
      }

      // Cross-dissolve & subtle horizontal pan + Ken Burns zoom on the 4 Pre-Dawn artworks
      for (let i = 0; i < PREDAWN_CHAPTERS.length; i++) {
        const layer = bgLayerRefs.current[i];
        if (!layer) continue;
        const dist = progress - i;
        const absDist = Math.abs(dist);
        const opacity = Math.max(0, Math.min(1, 1 - absDist * 1.05));
        const scale = reduced ? 1.03 : 1.03 + Math.min(0.08, absDist * 0.06);
        const panX = reduced ? 0 : dist * -18 + smoothPointerRef.current.nx * -18;
        const panY = reduced ? 0 : smoothPointerRef.current.ny * -11;

        layer.style.opacity = opacity.toFixed(3);
        layer.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      // Animate the Celestial Dawn Arc SVG (semicircle from left 20,76 to right 220,76, radius 100)
      const angle = Math.PI * (1 - norm); // PI -> 0
      const bx = 120 + Math.cos(angle) * 98;
      const by = 78 - Math.sin(angle) * 62;
      if (sunBeadRef.current) {
        sunBeadRef.current.setAttribute("cx", bx.toFixed(1));
        sunBeadRef.current.setAttribute("cy", by.toFixed(1));
      }
      if (sunGlowRef.current) {
        sunGlowRef.current.setAttribute("cx", bx.toFixed(1));
        sunGlowRef.current.setAttribute("cy", by.toFixed(1));
      }
      if (arcProgressRef.current) {
        const arcLen = 258;
        arcProgressRef.current.style.strokeDashoffset = (
          arcLen *
          (1 - norm)
        ).toFixed(1);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    let ctx: gsap.Context | undefined;
    if (rootRef.current && !reduced) {
      ctx = gsap.context(() => {
        const cards = rootRef.current?.querySelectorAll<HTMLElement>(
          "[data-placard-reveal]"
        );
        cards?.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.15, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.78,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: card,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }, rootRef);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    const el = stageRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={rootRef} className="relative w-full bg-[#060A12] text-[#F4EFE8]">
      {/* ================================================================= */}
      {/* OPEN-SKY 4-SEASON PRE-DAWN SCROLL GALLERY                         */}
      {/* ================================================================= */}
      <div
        ref={trackRef}
        onMouseMove={(e) => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          targetPointerRef.current = {
            nx: e.clientX / w - 0.5,
            ny: e.clientY / h - 0.5,
          };
        }}
        className="relative w-full bg-[#060A12] text-white"
      >
        {/* Sticky 100vh Open-Sky Pre-Dawn Canvas */}
        <div className="sticky top-0 z-0 h-screen w-full overflow-hidden">
          {PREDAWN_CHAPTERS.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                bgLayerRefs.current[idx] = el;
              }}
              aria-hidden={idx !== activeIdx}
              className="pointer-events-none absolute -inset-6 will-change-transform"
              style={{
                opacity: idx === 0 ? 1 : 0,
                transform: "translate3d(0px, 0px, 0) scale(1.03)",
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
          ))}

          {/* Gentle Bottom-Weighted Film Vignette — keeps upper starry sky crisp & unobstructed! */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,10,18,0.44)_0%,rgba(6,10,18,0.08)_38%,rgba(6,10,18,0.48)_68%,rgba(6,10,18,0.88)_100%)]"
          />

          {/* Subtle Per-Season Pre-Dawn Particles */}
          <SeasonAtmosphericFX
            seasonId={activeChapter.seasonId}
            interactive
            className="!absolute !inset-0 !z-10 opacity-75"
          />

          {/* TOP HUD: Celestial Dawn Horizon Arc + 4-Season Quick Tabs */}
          <div className="pointer-events-none absolute inset-x-0 top-18 z-20 mx-auto flex max-w-[1320px] items-start justify-between gap-4 px-5 sm:top-20 sm:px-10">
            {/* Left: Clean Page Title Emblem */}
            <div className="hidden flex-col sm:flex">
              <span
                className="font-telemetry text-[9.5px] font-semibold tracking-[0.24em] transition-colors duration-500"
                style={{ color: activeChapter.accentHex }}
              >
                TỔNG KẾT · BỐN MÙA LÚC TINH MƠ
              </span>
              <ScrambleTelemetry
                text={`${activeChapter.dawnTime} AM · ${activeChapter.shortName} · ${activeChapter.temp}`}
                className="mt-1 text-[10.5px] text-white/90"
              />
            </div>

            {/* Right: Interactive Celestial Dawn Sun Arc (Unique to /reflection!) */}
            <div className="pointer-events-auto ml-auto flex flex-col items-end">
              <div className="rounded-2xl border border-white/15 bg-[#060A12]/55 px-4 pt-2 pb-2.5 backdrop-blur-md">
                <svg
                  viewBox="0 0 240 86"
                  className="h-14 w-44 overflow-visible sm:h-16 sm:w-52"
                  aria-hidden="true"
                >
                  {/* Horizon baseline */}
                  <line
                    x1="14"
                    y1="78"
                    x2="226"
                    y2="78"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  />
                  {/* Faint full dawn arc */}
                  <path
                    d="M 22 78 A 98 62 0 0 1 218 78"
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1.2"
                    strokeDasharray="3 4"
                  />
                  {/* Lit dawn progress arc */}
                  <path
                    ref={arcProgressRef}
                    d="M 22 78 A 98 62 0 0 1 218 78"
                    fill="none"
                    stroke={activeChapter.accentHex}
                    strokeWidth="2"
                    strokeDasharray="258"
                    strokeDashoffset="258"
                    strokeLinecap="round"
                  />
                  {/* Glowing Rising Dawn Sun Bead */}
                  <circle
                    ref={sunGlowRef}
                    cx="22"
                    cy="78"
                    r="9"
                    fill={activeChapter.accentHex}
                    opacity="0.28"
                  />
                  <circle
                    ref={sunBeadRef}
                    cx="22"
                    cy="78"
                    r="3.8"
                    fill="#FFF7E8"
                  />
                </svg>

                {/* 4 Clickable Dawn Stops under the Arc */}
                <div className="mt-1 flex items-center justify-between gap-2">
                  {PREDAWN_CHAPTERS.map((ch, idx) => {
                    const isCur = idx === activeIdx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        className="season-focus font-telemetry rounded-full px-2 py-0.5 text-[8.5px] transition-all duration-300"
                        style={{
                          color: isCur ? "#060A12" : "rgba(255,255,255,0.72)",
                          backgroundColor: isCur
                            ? ch.accentHex
                            : "transparent",
                          fontWeight: isCur ? 600 : 400,
                        }}
                      >
                        {ch.roman}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =============================================================== */}
        {/* FOREGROUND FILMSTRIP PLACARDS (LOWER-THIRD MUSEUM LAYOUT!)      */}
        {/* Upper sky stays completely open so every pre-dawn painting shines */}
        {/* =============================================================== */}
        <div className="relative z-30 -mt-[100vh]">
          {PREDAWN_CHAPTERS.map((ch, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === PREDAWN_CHAPTERS.length - 1;

            return (
              <section
                key={ch.id}
                id={ch.id}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-end px-5 pt-28 pb-10 sm:px-10 sm:pb-12"
              >
                {/* Opening Centered Poetic Title floating softly in the upper sky on Stage I ONLY */}
                {isFirst && (
                  <div className="my-auto pb-8 text-center">
                    <span className="font-telemetry inline-block rounded-full border border-white/20 bg-[#060A12]/48 px-4 py-1 text-[9.5px] tracking-[0.24em] text-[#F5A8BE] backdrop-blur-md">
                      TỔNG KẾT HÀNH TRÌNH · 07 KHUNG CỬA SỔ TRI THỨC
                    </span>
                    <PoeticInkHeading
                      as="h1"
                      className="mt-4 text-[clamp(2.45rem,5.4vw,4.7rem)] font-medium leading-[1.06] text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.75)]"
                    >
                      Bốn Mùa Lúc Tinh Mơ
                    </PoeticInkHeading>
                    <p className="font-poetic mx-auto mt-3 max-w-2xl text-[clamp(1.15rem,1.8vw,1.5rem)] italic text-white/88 drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
                      {OWNER_PROFILE.quote}
                    </p>
                  </div>
                )}

                {/* Sleek Horizontal Lower-Third Cinema Exhibition Placard */}
                <article
                  data-placard-reveal
                  className="w-full rounded-3xl border border-white/16 bg-[#070C15]/74 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.58)] backdrop-blur-xl sm:p-8"
                >
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
                    {/* Col 1: Season Index, Clock & Reflection Title */}
                    <div className="lg:col-span-4 lg:border-r lg:border-white/12 lg:pr-6">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-telemetry text-[10px] font-semibold tracking-[0.2em]"
                          style={{ color: ch.accentHex }}
                        >
                          {ch.indexStr} / 04 · {ch.shortName}
                        </span>
                        <span className="font-telemetry text-[9.5px] text-white/60">
                          {ch.dawnTime} AM · {ch.temp}
                        </span>
                      </div>

                      <h2 className="font-poetic mt-2.5 text-[clamp(1.65rem,2.6vw,2.25rem)] font-medium italic leading-[1.16] text-white">
                        {ch.reflectionTitle}
                      </h2>

                      <span className="font-telemetry mt-2 block text-[9px] text-white/55">
                        {ch.reflectionTag} · {ch.projectsCode}
                      </span>
                    </div>

                    {/* Col 2: Reflection Essay + Distilled Lesson */}
                    <div className="lg:col-span-5">
                      <p className="text-[14.5px] leading-[1.8] text-white/86">
                        {ch.reflectionBody}
                      </p>
                      <p
                        className="font-poetic mt-3 border-l-2 pl-3.5 text-[18px] italic leading-[1.4] text-white/95"
                        style={{ borderColor: ch.accentHex }}
                      >
                        “{ch.lesson}”
                      </p>
                    </div>

                    {/* Col 3: Compact Action Rail */}
                    <div className="flex flex-row flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4 lg:col-span-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                      <WeatherLink
                        href={ch.href}
                        targetSeason={ch.seasonId}
                        className="season-focus inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 font-telemetry text-[9.5px] text-white transition-colors hover:bg-white hover:text-[#060A12]"
                      >
                        <span>Mở hồ sơ {ch.projectsCode} →</span>
                      </WeatherLink>

                      {!isLast ? (
                        <button
                          type="button"
                          onClick={() => jumpToChapter(idx + 1)}
                          className="season-focus font-telemetry text-[9.5px] transition-colors hover:text-white"
                          style={{ color: ch.accentHex }}
                        >
                          <HandDrawnInkText accentColor={ch.accentHex}>
                            Tiếp sang {PREDAWN_CHAPTERS[idx + 1].shortName} ↓
                          </HandDrawnInkText>
                        </button>
                      ) : (
                        <a
                          href="#dau-an-binh-minh"
                          className="season-focus font-telemetry text-[9.5px] transition-colors hover:text-white"
                          style={{ color: ch.accentHex }}
                        >
                          <HandDrawnInkText accentColor={ch.accentHex}>
                            Xem 4 Bức Tranh & Kết trang ↓
                          </HandDrawnInkText>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </section>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* QUIET STARLIGHT FINALE: 4-PREDAWN STRIP + CLOSING SIGNATURE       */}
      {/* ================================================================= */}
      <footer
        id="dau-an-binh-minh"
        className="relative z-30 border-t border-white/10 bg-[#060A12] px-5 py-18 sm:px-10"
      >
        <div className="mx-auto max-w-[1260px]">
          {/* 4-Panel Pre-Dawn Contact Sheet (click any tile to jump back!) */}
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {PREDAWN_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                className="season-focus group relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl border border-white/14 p-4 text-left transition-all duration-500 hover:border-white/45 sm:h-40"
              >
                <Image
                  src={ch.image}
                  alt={ch.shortName}
                  fill
                  sizes="(max-width: 640px) 48vw, 300px"
                  className="object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060A12]/86 via-transparent to-[#060A12]/30"
                />
                <span
                  className="font-telemetry relative z-10 text-[9px] font-semibold"
                  style={{ color: ch.accentHex }}
                >
                  {ch.roman} · {ch.dawnTime} AM
                </span>
                <div className="relative z-10">
                  <span className="font-poetic block text-[19px] font-medium italic text-white">
                    {ch.shortName}
                  </span>
                  <span className="font-telemetry text-[8.5px] text-white/70">
                    {ch.projectsCode}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Minimalist Signature & Action Links */}
          <div className="mt-14 flex flex-col items-center border-t border-white/12 pt-12 text-center">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#F5CE82]/65 shadow-lg">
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

            <blockquote className="font-poetic mt-6 max-w-3xl text-[clamp(1.4rem,2.5vw,2.15rem)] italic leading-[1.38] text-[#FFF4E4]">
              {REFLECTION_CONTENT.closingQuote}
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
              <WeatherLink
                href="/"
                targetSeason="spring-rain"
                className="cta-sheen-btn season-focus rounded-full bg-white px-6 py-2.5 font-telemetry text-[10px] font-semibold text-[#060A12] transition-transform duration-300 hover:scale-105"
              >
                Mở lại vòng quay Mùa Xuân →
              </WeatherLink>

              <WeatherLink
                href="/projects"
                targetSeason="spring-rain"
                className="season-focus rounded-full border border-white/25 bg-white/8 px-5 py-2.5 font-telemetry text-[10px] text-white transition-colors hover:bg-white/16"
              >
                Sân khấu 07 Dự án 3D
              </WeatherLink>

              <a
                href={REFLECTION_CONTENT.driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="season-focus font-telemetry text-[10px] text-[#F5CE82]"
              >
                <HandDrawnInkText accentColor="#F5CE82">
                  Thư mục Google Drive gốc ↗
                </HandDrawnInkText>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
