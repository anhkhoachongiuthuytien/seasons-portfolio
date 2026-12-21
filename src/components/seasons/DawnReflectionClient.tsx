"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, REFLECTION_CONTENT } from "@/data/portfolio";
import { type SeasonId } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";
import { scrollMotion, smoothScrollTo } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import { SeasonAtmosphericFX } from "@/components/weather/SeasonAtmosphericFX";
import { HoverImageRevealList } from "@/components/weather/HoverImageRevealList";
import {
  HandDrawnInkText,
  PoeticInkHeading,
  ScrambleTelemetry,
} from "@/components/weather/WeatherTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface PreDawnPlate {
  id: string;
  seasonId: SeasonId;
  roman: string;
  shortName: string;
  dawnTime: string;
  temp: string;
  accentHex: string;
  projectsCode: string;
  href: string;
  image: string;
  caption: string;
}

const PREDAWN_PLATES: PreDawnPlate[] = [
  {
    id: "xuan-tinh-mo",
    seasonId: "spring-rain",
    roman: "I",
    shortName: "Xuân Tinh Mơ",
    dawnTime: "04:50 AM",
    temp: "16°C",
    accentHex: "#F5A8BE",
    projectsCode: "WS-01",
    href: "/projects/du-an-1",
    image: withBasePath("/images/dawn/dawn-spring.jpg"),
    caption: "Trăng khuyết & đèn đá ven kênh hoa anh đào trước lúc trời hửng sáng.",
  },
  {
    id: "ha-tinh-mo",
    seasonId: "summer-clouds",
    roman: "II",
    shortName: "Hạ Tinh Mơ",
    dawnTime: "04:45 AM",
    temp: "23°C",
    accentHex: "#F5CE82",
    projectsCode: "WS-02 · WS-03",
    href: "/projects/du-an-2",
    image: withBasePath("/images/dawn/dawn-summer.jpg"),
    caption: "Ánh đèn thị trấn ven vịnh và vệt rạng đông mảnh dưới chân mây mùa hạ.",
  },
  {
    id: "thu-tinh-mo",
    seasonId: "autumn-gold",
    roman: "III",
    shortName: "Thu Tinh Mơ",
    dawnTime: "05:00 AM",
    temp: "14°C",
    accentHex: "#EDA06B",
    projectsCode: "WS-04 · WS-05",
    href: "/projects/du-an-4",
    image: withBasePath("/images/dawn/dawn-autumn.jpg"),
    caption: "Rừng phong thẫm trong sương xanh thung lũng trước khoảnh khắc bình minh.",
  },
  {
    id: "dong-tinh-mo",
    seasonId: "winter-snow",
    roman: "IV",
    shortName: "Đông Tinh Mơ",
    dawnTime: "05:20 AM",
    temp: "0°C",
    accentHex: "#D5C0F5",
    projectsCode: "WS-06 · WS-07",
    href: "/projects/du-an-7",
    image: withBasePath("/images/dawn/dawn-winter.jpg"),
    caption: "Bầu trời sao băng & hồ băng tĩnh lặng phản chiếu dải tím hồng rạng đông.",
  },
];

/**
 * `/reflection` — Museum Pre-Dawn Exhibition (100% Distinct Architecture from `/`)
 * - Act 1 (92vh): Unobstructed Pre-Dawn Horizon + Interactive Dawn Time Scrubber (drag/scrub 04:45 -> 05:20)
 * - Act 2: Genuine `codrops/ColumnScroll` 3-Column Opposite-Direction Scroll Gallery
 *          weaving the 4 Pre-Dawn paintings + 3 frameless reflection essays (ZERO dark glass boxes!)
 * - Act 3: Genuine `codrops/ImageRevealHover` 07-Lesson Typographic Index (shutter-wipe artwork follows cursor)
 * - Act 4: Quiet Starlight Closing Signature
 */
export function DawnReflectionClient() {
  // Continuous 0..3 scrubber value so the user can smoothly drag across the 4 pre-dawn skies!
  const [scrubVal, setScrubVal] = useState(0);
  const [heroMouse, setHeroMouse] = useState({ nx: 0, ny: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const colGridRef = useRef<HTMLDivElement | null>(null);
  const colLeftRef = useRef<HTMLDivElement | null>(null);
  const colMidRef = useRef<HTMLDivElement | null>(null);
  const colRightRef = useRef<HTMLDivElement | null>(null);

  const setWeather = useWeatherStore((s) => s.setWeather);

  const nearestIdx = Math.max(0, Math.min(3, Math.round(scrubVal)));
  const activePlate = PREDAWN_PLATES[nearestIdx] ?? PREDAWN_PLATES[0];

  useEffect(() => {
    setWeather({
      activeSeason: activePlate.seasonId,
      horizontalVelocity: 0,
      seasonProgress: scrubVal / 3,
    });
  }, [activePlate.seasonId, scrubVal, setWeather]);

  // Genuine `codrops/ColumnScroll` Opposite-Direction 3-Column Scroll Motion + Tactile Velocity Skew
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || !colGridRef.current) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      // Odd columns (Left & Right) glide DOWN while the Center column glides UP!
      if (colLeftRef.current) {
        gsap.fromTo(
          colLeftRef.current,
          { y: -55 },
          {
            y: 75,
            ease: "none",
            scrollTrigger: {
              trigger: colGridRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
            },
          }
        );
      }
      if (colMidRef.current) {
        gsap.fromTo(
          colMidRef.current,
          { y: 85 },
          {
            y: -85,
            ease: "none",
            scrollTrigger: {
              trigger: colGridRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
            },
          }
        );
      }
      if (colRightRef.current) {
        gsap.fromTo(
          colRightRef.current,
          { y: -40 },
          {
            y: 90,
            ease: "none",
            scrollTrigger: {
              trigger: colGridRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
            },
          }
        );
      }
    });

    // Subtle tactile scroll-velocity skew on gallery photo plates (`codrops` kinetic feel)
    const plates = colGridRef.current.querySelectorAll<HTMLElement>("[data-skew-plate]");
    let rafId = 0;
    let currentSkew = 0;
    const tickSkew = () => {
      rafId = window.requestAnimationFrame(tickSkew);
      const targetSkew = Math.max(-2.6, Math.min(2.6, scrollMotion.velocity * 0.085));
      currentSkew += (targetSkew - currentSkew) * 0.14;
      if (Math.abs(currentSkew) < 0.02 && Math.abs(targetSkew) < 0.02) return;
      plates.forEach((el) => {
        el.style.transform = `skewY(${currentSkew.toFixed(2)}deg)`;
      });
    };
    rafId = window.requestAnimationFrame(tickSkew);

    return () => {
      window.cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  // Compute sun bead position along the Celestial Dawn Arc for current scrubVal (0..3)
  const norm = Math.max(0, Math.min(1, scrubVal / 3));
  const arcAngle = Math.PI * (1 - norm);
  const sunX = 120 + Math.cos(arcAngle) * 98;
  const sunY = 78 - Math.sin(arcAngle) * 60;

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-[#060A12] text-[#F4EFE8]"
    >
      {/* ================================================================= */}
      {/* ACT 1 (94vh): OPEN-SKY PRE-DAWN HORIZON + INTERACTIVE SCRUBBER    */}
      {/* Zero boxes obstructing the starry pre-dawn landscape!             */}
      {/* ================================================================= */}
      <header
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHeroMouse({
            nx: (e.clientX - r.left) / Math.max(1, r.width) - 0.5,
            ny: (e.clientY - r.top) / Math.max(1, r.height) - 0.5,
          });
        }}
        onMouseLeave={() => setHeroMouse({ nx: 0, ny: 0 })}
        className="relative flex min-h-[94vh] w-full flex-col justify-between overflow-hidden px-5 pt-20 pb-10 sm:px-10 sm:pt-24"
      >
        {/* Cross-Dissolving 4 True Pre-Dawn Paintings driven by the Horizon Scrubber */}
        {PREDAWN_PLATES.map((plate, idx) => {
          const dist = Math.abs(scrubVal - idx);
          const opacity = Math.max(0, Math.min(1, 1 - dist));
          return (
            <div
              key={plate.id}
              aria-hidden={opacity < 0.05}
              className="pointer-events-none absolute -inset-5 transition-transform duration-700 ease-out"
              style={{
                opacity,
                transform: `scale(${(1.04 + dist * 0.04).toFixed(3)}) translate3d(${(heroMouse.nx * -18).toFixed(1)}px, ${(heroMouse.ny * -11).toFixed(1)}px, 0)`,
              }}
            >
              <Image
                src={plate.image}
                alt={plate.shortName}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          );
        })}

        {/* Light Cinema Edge Vignette dissolving cleanly into #060A12 below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,10,18,0.48)_0%,rgba(6,10,18,0.08)_40%,rgba(6,10,18,0.52)_78%,#060A12_100%)]"
        />

        <SeasonAtmosphericFX
          seasonId={activePlate.seasonId}
          interactive
          className="!absolute !inset-0 !z-10 opacity-75"
        />

        {/* Top Minimalist Header + Rising Dawn Sun Arc */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1320px] items-start justify-between gap-4">
          <div className="flex flex-col">
            <span
              className="font-telemetry text-[10px] font-semibold tracking-[0.24em] transition-colors duration-500"
              style={{ color: activePlate.accentHex }}
            >
              CHƯƠNG KẾT · TRIỂN LÃM TINH MƠ 04 MÙA
            </span>
            <ScrambleTelemetry
              text={`${activePlate.dawnTime} · ${activePlate.shortName} · ${activePlate.temp}`}
              className="mt-1 text-[10.5px] text-white/90"
            />
          </div>

          {/* Celestial Dawn Sun Arc */}
          <div className="hidden flex-col items-end sm:flex">
            <svg
              viewBox="0 0 240 84"
              className="h-14 w-48 overflow-visible"
              aria-hidden="true"
            >
              <line
                x1="14"
                y1="78"
                x2="226"
                y2="78"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1"
              />
              <path
                d="M 22 78 A 98 60 0 0 1 218 78"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              <path
                d="M 22 78 A 98 60 0 0 1 218 78"
                fill="none"
                stroke={activePlate.accentHex}
                strokeWidth="2"
                strokeDasharray="254"
                strokeDashoffset={(254 * (1 - norm)).toFixed(1)}
                strokeLinecap="round"
              />
              <circle cx={sunX} cy={sunY} r="9" fill={activePlate.accentHex} opacity="0.28" />
              <circle cx={sunX} cy={sunY} r="3.8" fill="#FFF7E8" />
            </svg>
          </div>
        </div>

        {/* Centered Open-Sky Calligraphy */}
        <div className="relative z-30 mx-auto my-auto max-w-4xl py-8 text-center">
          <PoeticInkHeading
            as="h1"
            className="text-[clamp(2.8rem,6.4vw,5.6rem)] font-medium leading-[1.04] text-white drop-shadow-[0_12px_44px_rgba(0,0,0,0.75)]"
          >
            Bốn Mùa Lúc Tinh Mơ
          </PoeticInkHeading>

          <p className="font-poetic mx-auto mt-4 max-w-2xl text-[clamp(1.2rem,2vw,1.65rem)] italic leading-[1.45] text-white/90 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
            {activePlate.caption}
          </p>
        </div>

        {/* Bottom Interactive Pre-Dawn Time Scrubber (Drag to scrub smoothly between all 4 starry skies!) */}
        <div className="relative z-30 mx-auto w-full max-w-[780px]">
          <div className="flex items-center justify-between font-telemetry text-[9.5px] text-white/75">
            {PREDAWN_PLATES.map((p, idx) => {
              const isCur = idx === nearestIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setScrubVal(idx)}
                  className="season-focus flex flex-col items-center gap-0.5 px-1 py-1 transition-colors"
                  style={{
                    color: isCur ? p.accentHex : "rgba(255,255,255,0.65)",
                  }}
                >
                  <span className="font-semibold">
                    {p.roman} · {p.shortName}
                  </span>
                  <span className="text-[8.5px] opacity-80">{p.dawnTime}</span>
                </button>
              );
            })}
          </div>

          <div className="relative mt-2.5 flex items-center">
            <input
              type="range"
              min={0}
              max={3}
              step={0.01}
              value={scrubVal}
              onChange={(e) => setScrubVal(parseFloat(e.target.value))}
              aria-label="Kéo để chuyển giữa 4 khung trời tinh mơ Xuân Hạ Thu Đông"
              className="h-[2px] w-full cursor-ew-resize appearance-none rounded-full bg-white/25 accent-white"
            />
          </div>

          <div className="mt-3 flex items-center justify-between font-telemetry text-[9px] text-white/55">
            <span>KÉO THANH THỜI GIAN ĐỂ ĐỔI TRỜI TINH MƠ</span>
            <button
              type="button"
              onClick={() => smoothScrollTo("#trien-lam-cot-nguoc", { duration: 1.4 })}
              className="season-focus text-white/85 transition-colors hover:text-white"
            >
              CUỘN XUỐNG TRIỂN LÃM 3 CỘT ↓
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ACT 2: GENUINE CODROPS `ColumnScroll` OPPOSITE-DIRECTION GALLERY  */}
      {/* 3 Columns gliding in opposite vertical parallax — ZERO glass boxes*/}
      {/* ================================================================= */}
      <section
        id="trien-lam-cot-nguoc"
        className="relative z-30 mx-auto max-w-[1340px] px-5 pt-20 pb-28 sm:px-10"
      >
        <div className="mb-16 flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-6">
          <div>
            <span className="font-telemetry text-[10px] font-semibold tracking-[0.22em] text-[#F5CE82]">
              TRIỂN LÃM ẢNH TINH MƠ · BỐ CỤC CỘT TRƯỢT NGƯỢC CHIỀU
            </span>
            <h2 className="font-poetic mt-2 text-[clamp(2rem,3.8vw,3.3rem)] font-medium italic leading-tight text-white">
              Ký ức Bốn Mùa & Ba Chương Chiêm Nghiệm
            </h2>
          </div>
          <span className="font-telemetry text-[9.5px] text-white/55">
            CUỘN ĐỂ CÁC CỘT ẢNH TRƯỢT CHÉO NHAU
          </span>
        </div>

        <div
          ref={colGridRef}
          className="grid grid-cols-1 items-start gap-10 lg:grid-cols-3 lg:gap-9"
        >
          {/* COLUMN 1 (LEFT — glides DOWN against scroll) */}
          <div ref={colLeftRef} className="flex flex-col gap-14 will-change-transform">
            {/* Plate 1: Xuân Tinh Mơ */}
            <figure data-skew-plate className="group will-change-transform">
              <WeatherLink
                href={PREDAWN_PLATES[0].href}
                targetSeason="spring-rain"
                className="codrops-plate season-focus relative block aspect-[4/5] w-full overflow-hidden rounded-[18px] border border-white/18"
              >
                <div className="codrops-plate-img relative h-full w-full">
                  <Image
                    src={PREDAWN_PLATES[0].image}
                    alt={PREDAWN_PLATES[0].shortName}
                    fill
                    sizes="(max-width: 1024px) 92vw, 400px"
                    className="object-cover"
                  />
                </div>
              </WeatherLink>
              <figcaption className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3">
                <div>
                  <span className="font-telemetry block text-[9.5px] text-[#F5A8BE]">
                    I · {PREDAWN_PLATES[0].dawnTime} · {PREDAWN_PLATES[0].projectsCode}
                  </span>
                  <span className="font-poetic text-xl italic text-white">
                    {PREDAWN_PLATES[0].shortName}
                  </span>
                </div>
                <span className="font-telemetry text-[9px] text-white/55">
                  {PREDAWN_PLATES[0].temp}
                </span>
              </figcaption>
            </figure>

            {/* Editorial Essay 01 (Frameless Typography!) */}
            <article className="border-t border-[#F5CE82]/40 pt-6">
              <div className="flex items-baseline justify-between">
                <span className="font-telemetry text-[9.5px] font-semibold text-[#F5CE82]">
                  TỔNG KẾT HÀNH TRÌNH
                </span>
                <span className="font-arch text-outline-ghost text-3xl font-bold leading-none">
                  01
                </span>
              </div>
              <h3 className="font-poetic mt-3 text-[30px] font-medium italic leading-tight text-white">
                Bảy khung cửa sổ thời tiết
              </h3>
              <p className="mt-4 text-[15px] leading-[1.88] text-[#C8D4E2]">
                {REFLECTION_CONTENT.summaryJourney}
              </p>
            </article>

            {/* Plate 3: Thu Tinh Mơ */}
            <figure data-skew-plate className="group will-change-transform">
              <WeatherLink
                href={PREDAWN_PLATES[2].href}
                targetSeason="autumn-gold"
                className="codrops-plate season-focus relative block aspect-[16/11] w-full overflow-hidden rounded-[18px] border border-white/18"
              >
                <div className="codrops-plate-img relative h-full w-full">
                  <Image
                    src={PREDAWN_PLATES[2].image}
                    alt={PREDAWN_PLATES[2].shortName}
                    fill
                    sizes="(max-width: 1024px) 92vw, 400px"
                    className="object-cover"
                  />
                </div>
              </WeatherLink>
              <figcaption className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3">
                <div>
                  <span className="font-telemetry block text-[9.5px] text-[#EDA06B]">
                    III · {PREDAWN_PLATES[2].dawnTime} · {PREDAWN_PLATES[2].projectsCode}
                  </span>
                  <span className="font-poetic text-xl italic text-white">
                    {PREDAWN_PLATES[2].shortName}
                  </span>
                </div>
                <span className="font-telemetry text-[9px] text-white/55">
                  {PREDAWN_PLATES[2].temp}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* COLUMN 2 (CENTER — glides UP in opposite direction!) */}
          <div ref={colMidRef} className="flex flex-col gap-14 will-change-transform lg:pt-12">
            {/* Editorial Essay 02 (Frameless Center Manifesto) */}
            <article className="border-t border-[#F5A8BE]/45 pt-6">
              <div className="flex items-baseline justify-between">
                <span className="font-telemetry text-[9.5px] font-semibold text-[#F5A8BE]">
                  CHIÊM NGHIỆM CỐT LÕI
                </span>
                <span className="font-arch text-outline-ghost text-3xl font-bold leading-none">
                  02
                </span>
              </div>
              <h3 className="font-poetic mt-3 text-[30px] font-medium italic leading-tight text-white">
                Công cụ AI & Bản sắc riêng
              </h3>
              <p className="mt-4 text-[15px] leading-[1.88] text-[#C8D4E2]">
                {REFLECTION_CONTENT.coreInsight}
              </p>
            </article>

            {/* Plate 2: Hạ Tinh Mơ (Tall Arch Portrait Frame!) */}
            <figure data-skew-plate className="group will-change-transform">
              <WeatherLink
                href={PREDAWN_PLATES[1].href}
                targetSeason="summer-clouds"
                className="codrops-plate season-focus relative block aspect-[3/4] w-full overflow-hidden rounded-t-[180px] rounded-b-[16px] border border-white/22"
              >
                <div className="codrops-plate-img relative h-full w-full">
                  <Image
                    src={PREDAWN_PLATES[1].image}
                    alt={PREDAWN_PLATES[1].shortName}
                    fill
                    sizes="(max-width: 1024px) 92vw, 400px"
                    className="object-cover"
                  />
                </div>
              </WeatherLink>
              <figcaption className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3">
                <div>
                  <span className="font-telemetry block text-[9.5px] text-[#F5CE82]">
                    II · {PREDAWN_PLATES[1].dawnTime} · {PREDAWN_PLATES[1].projectsCode}
                  </span>
                  <span className="font-poetic text-xl italic text-white">
                    {PREDAWN_PLATES[1].shortName}
                  </span>
                </div>
                <span className="font-telemetry text-[9px] text-white/55">
                  {PREDAWN_PLATES[1].temp}
                </span>
              </figcaption>
            </figure>

            {/* Center Poetic Pull-Quote */}
            <blockquote className="py-4 text-center">
              <span className="font-telemetry block text-[9px] tracking-[0.26em] text-white/50">
                THÔNG ĐIỆP CÁ NHÂN
              </span>
              <p className="font-poetic mt-3 text-[26px] italic leading-[1.38] text-[#FFF4E4]">
                {OWNER_PROFILE.quote}
              </p>
            </blockquote>
          </div>

          {/* COLUMN 3 (RIGHT — glides DOWN opposite to center) */}
          <div ref={colRightRef} className="flex flex-col gap-14 will-change-transform">
            {/* Plate 4: Đông Tinh Mơ (Starry Alpine Lake) */}
            <figure data-skew-plate className="group will-change-transform">
              <WeatherLink
                href={PREDAWN_PLATES[3].href}
                targetSeason="winter-snow"
                className="codrops-plate season-focus relative block aspect-[4/5] w-full overflow-hidden rounded-[18px] border border-white/18"
              >
                <div className="codrops-plate-img relative h-full w-full">
                  <Image
                    src={PREDAWN_PLATES[3].image}
                    alt={PREDAWN_PLATES[3].shortName}
                    fill
                    sizes="(max-width: 1024px) 92vw, 400px"
                    className="object-cover"
                  />
                </div>
              </WeatherLink>
              <figcaption className="mt-3.5 flex items-baseline justify-between border-t border-white/12 pt-3">
                <div>
                  <span className="font-telemetry block text-[9.5px] text-[#D5C0F5]">
                    IV · {PREDAWN_PLATES[3].dawnTime} · {PREDAWN_PLATES[3].projectsCode}
                  </span>
                  <span className="font-poetic text-xl italic text-white">
                    {PREDAWN_PLATES[3].shortName}
                  </span>
                </div>
                <span className="font-telemetry text-[9px] text-white/55">
                  {PREDAWN_PLATES[3].temp}
                </span>
              </figcaption>
            </figure>

            {/* Editorial Essay 03 */}
            <article className="border-t border-[#D5C0F5]/45 pt-6">
              <div className="flex items-baseline justify-between">
                <span className="font-telemetry text-[9.5px] font-semibold text-[#D5C0F5]">
                  CHẶNG ĐƯỜNG PHÍA TRƯỚC
                </span>
                <span className="font-arch text-outline-ghost text-3xl font-bold leading-none">
                  03
                </span>
              </div>
              <h3 className="font-poetic mt-3 text-[30px] font-medium italic leading-tight text-white">
                Chân trời Quốc tế học
              </h3>
              <p className="mt-4 text-[15px] leading-[1.88] text-[#C8D4E2]">
                {REFLECTION_CONTENT.futureDirection}
              </p>
            </article>

            {/* Portrait Seal Feature */}
            <div className="flex items-center gap-4 border-t border-white/12 pt-6">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#F5CE82]/70">
                <Image
                  src={OWNER_PROFILE.avatarImage}
                  alt={OWNER_PROFILE.fullName}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-[15px] font-medium text-white">
                  {OWNER_PROFILE.fullName}
                </p>
                <p className="font-telemetry mt-0.5 text-[9px] text-white/60">
                  {OWNER_PROFILE.studentId} · {OWNER_PROFILE.className}
                </p>
                <a
                  href={REFLECTION_CONTENT.driveFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="season-focus font-telemetry mt-1.5 inline-block text-[9.5px] text-[#F5CE82]"
                >
                  <HandDrawnInkText accentColor="#F5CE82">
                    Mở thư mục Google Drive gốc ↗
                  </HandDrawnInkText>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 3: GENUINE CODROPS `ImageRevealHover` 07-LESSON INDEX         */}
      {/* Minimalist hairline rows — hover reveals velocity-tilted artwork! */}
      {/* ================================================================= */}
      <section className="relative z-30 border-t border-white/10 bg-[#080D17] px-5 py-22 sm:px-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-telemetry text-[10px] font-semibold tracking-[0.22em] text-[#F5CE82]">
                MỤC LỤC 07 BÀI HỌC · RÊ CHUỘT ĐỂ MỞ TRANH
              </span>
              <h2 className="font-poetic mt-2 text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium italic text-white">
                Bảy Dấu Ấn Thực Hành Đọng Lại
              </h2>
            </div>
            <span className="font-telemetry text-[9.5px] text-white/55">
              BẤM VÀO TỪNG DÒNG ĐỂ MỞ HỒ SƠ GỐC
            </span>
          </div>

          <HoverImageRevealList projects={PROJECTS} />
        </div>
      </section>

      {/* ================================================================= */}
      {/* ACT 4: QUIET STARLIGHT CLOSING FOOTER                             */}
      {/* ================================================================= */}
      <footer
        id="dau-an-binh-minh"
        className="relative z-30 border-t border-white/10 bg-[#060A12] px-5 py-16 text-center sm:px-10"
      >
        <div className="mx-auto max-w-3xl">
          <div className="flex justify-center">
            <Image
              src={withBasePath("/images/logo-ussh.png")}
              alt="Logo VNU-USSH"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full bg-white p-[2px] object-contain shadow-lg"
            />
          </div>

          <blockquote className="font-poetic mt-6 text-[clamp(1.45rem,2.6vw,2.2rem)] italic leading-[1.38] text-[#FFF4E4]">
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
          </div>
        </div>
      </footer>
    </div>
  );
}
