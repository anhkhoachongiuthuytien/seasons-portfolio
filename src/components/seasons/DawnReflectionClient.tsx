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
  FrostCrystalHeading,
  HandDrawnInkText,
  PoeticInkHeading,
  ScrambleTelemetry,
  SunbeamShimmerHeading,
} from "@/components/weather/WeatherTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface DawnSeasonStage {
  id: string;
  seasonId: SeasonId;
  roman: string;
  num: string;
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
    id: "binh-minh-xuan",
    seasonId: "spring-rain",
    roman: "I",
    num: "01",
    shortName: "Xuân Bình Minh",
    label: "Mùa Xuân lúc Bình minh",
    dawnTime: "05:25 AM",
    temp: "17°C · Sương sớm",
    accentHex: "#F5A8BE",
    glowCss: "rgba(245, 168, 190, 0.16)",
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
    id: "binh-minh-ha",
    seasonId: "summer-clouds",
    roman: "II",
    num: "02",
    shortName: "Hạ Bình Minh",
    label: "Mùa Hạ lúc Bình minh",
    dawnTime: "05:12 AM",
    temp: "25°C · Biển sớm",
    accentHex: "#F5CE82",
    glowCss: "rgba(245, 206, 130, 0.16)",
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
    id: "binh-minh-thu",
    seasonId: "autumn-gold",
    roman: "III",
    num: "03",
    shortName: "Thu Bình Minh",
    label: "Mùa Thu lúc Bình minh",
    dawnTime: "05:40 AM",
    temp: "15°C · Mù sương",
    accentHex: "#EDA06B",
    glowCss: "rgba(237, 160, 107, 0.16)",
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
    id: "binh-minh-dong",
    seasonId: "winter-snow",
    roman: "IV",
    num: "04",
    shortName: "Đông Bình Minh",
    label: "Mùa Đông lúc Bình minh",
    dawnTime: "06:08 AM",
    temp: "1°C · Rạng đông",
    accentHex: "#D5C0F5",
    glowCss: "rgba(213, 192, 245, 0.16)",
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
 * `/reflection` — Continuous Scroll-Scrubbed 4-Season Dawn Cinema
 * Matches the silky scroll journey of `/` (Xuân → Hạ → Thu → Đông at Dawn)
 * with deeper twilight-dawn color grading so sunrise glow stays rich, atmospheric, and easy on the eyes.
 */
export function DawnReflectionClient() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const journeyRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ghostTextRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const horizonGlowRef = useRef<HTMLDivElement | null>(null);

  const activeStageRef = useRef(0);
  const targetPointerRef = useRef({ nx: 0, ny: 0, px: 50, py: 45 });
  const smoothPointerRef = useRef({ nx: 0, ny: 0, px: 50, py: 45 });
  const targetScrollFloatRef = useRef(0);
  const smoothScrollFloatRef = useRef(0);

  const setWeather = useWeatherStore((s) => s.setWeather);

  const activeDawn = DAWN_SEASONS[activeStageIdx] ?? DAWN_SEASONS[0];

  useEffect(() => {
    activeStageRef.current = activeStageIdx;
    setWeather({
      activeSeason: activeDawn.seasonId,
      horizontalVelocity: 0,
      seasonProgress: activeStageIdx / 3,
    });
  }, [activeStageIdx, activeDawn.seasonId, setWeather]);

  // 60fps continuous scroll-scrubbed cross-dissolve across the 4 Dawn Seasons
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const computeScrollFloat = () => {
      const journey = journeyRef.current;
      if (!journey) return 0;
      const jr = journey.getBoundingClientRect();
      const total = Math.max(1, jr.height - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, -jr.top / total));
      return ratio * (DAWN_SEASONS.length - 1);
    };

    const onScroll = () => {
      targetScrollFloatRef.current = computeScrollFloat();
    };

    onScroll();
    smoothScrollFloatRef.current = targetScrollFloatRef.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const lerpFactor = reduced ? 1 : 0.11;
      smoothScrollFloatRef.current +=
        (targetScrollFloatRef.current - smoothScrollFloatRef.current) *
        lerpFactor;

      const ptrLerp = reduced ? 1 : 0.085;
      const tp = targetPointerRef.current;
      const sp = smoothPointerRef.current;
      sp.nx += (tp.nx - sp.nx) * ptrLerp;
      sp.ny += (tp.ny - sp.ny) * ptrLerp;
      sp.px += (tp.px - sp.px) * ptrLerp;
      sp.py += (tp.py - sp.py) * ptrLerp;

      const progress = smoothScrollFloatRef.current; // 0.0 .. 3.0
      const nearestIdx = Math.max(
        0,
        Math.min(DAWN_SEASONS.length - 1, Math.round(progress))
      );
      if (nearestIdx !== activeStageRef.current) {
        activeStageRef.current = nearestIdx;
        setActiveStageIdx(nearestIdx);
      }

      for (let i = 0; i < DAWN_SEASONS.length; i++) {
        const layer = bgLayerRefs.current[i];
        if (!layer) continue;
        const dist = progress - i;
        const absDist = Math.abs(dist);
        const opacity = Math.max(0, Math.min(1, 1 - absDist * 1.04));
        const kenBurnsScale = reduced
          ? 1.03
          : 1.03 + Math.min(0.1, absDist * 0.07) + (dist > 0 ? dist * 0.03 : 0);
        const dollyY = reduced ? 0 : dist * -20;
        const mx = reduced ? 0 : sp.nx * -20;
        const my = reduced ? 0 : sp.ny * -13;

        layer.style.opacity = opacity.toFixed(3);
        layer.style.transform = `translate3d(${mx.toFixed(1)}px, ${(my + dollyY).toFixed(1)}px, 0) scale(${kenBurnsScale.toFixed(4)})`;
      }

      const ghost = ghostTextRef.current;
      if (ghost) {
        const gx = reduced ? 0 : sp.nx * 38;
        const gy = reduced ? 0 : sp.ny * 18 + (progress - nearestIdx) * -28;
        ghost.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      }

      const fill = railFillRef.current;
      if (fill) {
        const pct = Math.max(0, Math.min(100, (progress / 3) * 100));
        fill.style.height = `${pct.toFixed(1)}%`;
      }

      if (horizonGlowRef.current) {
        const curGlow = DAWN_SEASONS[nearestIdx]?.glowCss ?? DAWN_SEASONS[0].glowCss;
        horizonGlowRef.current.style.background = `radial-gradient(560px circle at ${sp.px.toFixed(1)}% ${sp.py.toFixed(1)}%, ${curGlow}, transparent 70%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    let ctx: gsap.Context | undefined;
    if (rootRef.current && !reduced) {
      ctx = gsap.context(() => {
        const panels = rootRef.current?.querySelectorAll<HTMLElement>(
          "[data-dawn-reveal]"
        );
        panels?.forEach((panel) => {
          const items = panel.querySelectorAll<HTMLElement>("[data-dawn-item]");
          const rule = panel.querySelector<HTMLElement>("[data-dawn-rule]");

          if (items.length > 0) {
            gsap.fromTo(
              items,
              { opacity: 0, y: 28, filter: "blur(4px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.82,
                stagger: 0.085,
                ease: "power3.out",
                clearProps: "transform,opacity,filter",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 82%",
                  once: true,
                },
              }
            );
          }

          if (rule) {
            gsap.fromTo(
              rule,
              { scaleX: 0, transformOrigin: "left center" },
              {
                scaleX: 1,
                duration: 0.95,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }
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

  const jumpToStage = (idx: number) => {
    const el = stageRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [springDawn, summerDawn, autumnDawn, winterDawn] = DAWN_SEASONS;

  return (
    <div
      ref={rootRef}
      className="relative w-full bg-[#070B12] text-[#F4EEE6]"
    >
      {/* ================================================================= */}
      {/* CONTINUOUS 4-SEASON DAWN SCROLL CINEMA (XUÂN → HẠ → THU → ĐÔNG)   */}
      {/* Darker twilight-dawn cinema exposure so sunrise glow feels rich!  */}
      {/* ================================================================= */}
      <div
        ref={journeyRef}
        onMouseMove={(e) => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          targetPointerRef.current = {
            nx: e.clientX / w - 0.5,
            ny: e.clientY / h - 0.5,
            px: (e.clientX / w) * 100,
            py: (e.clientY / h) * 100,
          };
        }}
        className="relative w-full bg-[#070B12] text-white"
      >
        {/* Sticky 100vh Full-Bleed Cross-Dissolving 4-Season Dawn Paintings */}
        <div className="sticky top-0 z-0 h-screen w-full overflow-hidden">
          {DAWN_SEASONS.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                bgLayerRefs.current[idx] = el;
              }}
              aria-hidden={idx !== activeStageIdx}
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
                className="object-cover brightness-[0.64] contrast-[1.08] saturate-[0.94]"
              />
            </div>
          ))}

          {/* Deep Pre-Dawn Twilight Cinema Scrims (calm, rich, zero glare) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(112deg,rgba(6,10,17,0.86)_0%,rgba(6,10,17,0.58)_52%,rgba(6,10,17,0.74)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B12]/92 via-[#070B12]/28 to-[#070B12]/65"
          />

          {/* Subtle Cursor-Following Dawn Horizon Warmth */}
          <div
            ref={horizonGlowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* Interactive Per-Season Atmospheric Particles */}
          <SeasonAtmosphericFX
            seasonId={activeDawn.seasonId}
            interactive
            className="!absolute !inset-0 !z-10 opacity-85"
          />

          {/* Giant Subtle Hollow Ghost Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              ref={ghostTextRef}
              className="font-poetic text-outline-ghost whitespace-nowrap text-[clamp(6.5rem,18vw,17rem)] font-semibold italic tracking-tight opacity-35 will-change-transform"
            >
              {activeDawn.shortName}
            </span>
          </div>

          {/* Top-Right Live Dawn Clock & Season Telemetry */}
          <div className="pointer-events-none absolute top-20 right-5 z-20 hidden items-center gap-3 rounded-full border border-white/20 bg-[#070B12]/65 px-4 py-1.5 backdrop-blur-md sm:right-10 sm:flex">
            <span
              className="season-ambient-breath h-2 w-2 rounded-full transition-colors duration-500"
              style={{
                backgroundColor: activeDawn.accentHex,
                boxShadow: `0 0 10px ${activeDawn.accentHex}`,
              }}
            />
            <ScrambleTelemetry
              text={`${activeDawn.dawnTime} · ${activeDawn.shortName} · ${activeDawn.temp}`}
              className="text-[10px] text-white/92"
            />
          </div>

          {/* Right-Edge Continuous Glowing 4-Dawn Scroll Rail */}
          <aside
            aria-label="Tiến độ 4 mùa bình minh"
            className="pointer-events-auto absolute top-1/2 right-5 z-30 hidden -translate-y-1/2 items-center gap-4 sm:right-8 lg:flex"
          >
            <div className="flex flex-col items-end gap-5">
              {DAWN_SEASONS.map((item, idx) => {
                const isCur = idx === activeStageIdx;
                return (
                  <button
                    key={item.id}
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
                      {item.roman} · {item.shortName}
                    </span>
                    <span
                      className={`block rounded-full transition-all duration-500 ${
                        isCur
                          ? "h-2.5 w-2.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]"
                          : "h-1.5 w-1.5 bg-white/40 group-hover:scale-125 group-hover:bg-white/85"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="relative h-44 w-[2px] overflow-hidden rounded-full bg-white/20"
            >
              <div
                ref={railFillRef}
                className="w-full rounded-full transition-colors duration-500"
                style={{
                  height: "0%",
                  backgroundColor: activeDawn.accentHex,
                  boxShadow: `0 0 12px ${activeDawn.accentHex}`,
                }}
              />
            </div>
          </aside>
        </div>

        {/* =============================================================== */}
        {/* FOREGROUND 4-SEASON DAWN CHAPTERS (SCROLL LIKE HOME PAGE!)      */}
        {/* =============================================================== */}
        <div className="relative z-30 -mt-[100vh]">
          {/* STAGE I · XUÂN BÌNH MINH (05:25 AM) */}
          <section
            id={springDawn.id}
            ref={(el) => {
              stageRefs.current[0] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-5 pt-20 pb-10 sm:px-10 sm:pt-24"
          >
            {/* Compact Exhibition Identity Bar */}
            <header className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-[#070B12]/60 px-3.5 py-1.5 backdrop-blur-md">
                <div className="relative h-7 w-7 overflow-hidden rounded-full border border-white/75">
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
            </header>

            <div className="my-auto grid grid-cols-1 items-center gap-10 py-8 lg:grid-cols-12 lg:pr-24">
              <div className="lg:col-span-7">
                <span
                  className="font-telemetry block text-[10.5px] font-semibold tracking-[0.24em]"
                  style={{ color: springDawn.accentHex }}
                >
                  TỔNG KẾT · BÌNH MINH I · {springDawn.dawnTime} · {springDawn.projectsCode}
                </span>

                <PoeticInkHeading
                  as="h1"
                  className="mt-3 text-[clamp(2.6rem,5.4vw,4.9rem)] font-medium leading-[1.05] text-white drop-shadow-[0_10px_38px_rgba(0,0,0,0.6)]"
                >
                  Bốn Mùa Trong Ánh Bình Minh
                </PoeticInkHeading>

                <p className="font-poetic mt-4 max-w-[38ch] text-[clamp(1.28rem,2vw,1.72rem)] italic leading-[1.42] text-[#FFE8F0]">
                  “{springDawn.dawnPoetic}”
                </p>

                <p className="mt-3.5 max-w-xl text-[15px] leading-[1.82] text-white/84">
                  {springDawn.highlight}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => jumpToStage(1)}
                    className="cta-sheen-btn season-focus inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#0A101A] shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-transform duration-300 hover:scale-[1.04]"
                  >
                    <span>Cuộn qua Hạ · Thu · Đông Bình Minh ↓</span>
                  </button>

                  <a
                    href={REFLECTION_CONTENT.driveFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="season-focus font-telemetry text-[10.5px] text-[#F5CE82] transition-colors hover:text-white"
                  >
                    <HandDrawnInkText accentColor="#F5CE82">
                      Mở thư mục Google Drive gốc ↗
                    </HandDrawnInkText>
                  </a>
                </div>
              </div>

              {/* Right Spring Dawn Archival Lesson Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#F5A8BE]/30 bg-[#0A101B]/72 p-7 shadow-[0_24px_64px_rgba(0,0,0,0.52)] backdrop-blur-md">
                  <div className="flex items-center justify-between font-telemetry text-[9.5px]">
                    <span style={{ color: springDawn.accentHex }}>
                      {springDawn.label}
                    </span>
                    <span className="text-white/65">{springDawn.temp}</span>
                  </div>
                  <p className="font-poetic mt-4 text-[clamp(1.32rem,2vw,1.68rem)] italic leading-[1.45] text-white">
                    “{springDawn.lesson}”
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-white/14 pt-4">
                    <span className="font-telemetry text-[9px] text-white/60">
                      {springDawn.projectsCode} · KHỞI NGUYÊN
                    </span>
                    <WeatherLink
                      href={springDawn.href}
                      targetSeason={springDawn.seasonId}
                      className="season-focus font-telemetry text-[9.5px] text-[#F5A8BE] hover:text-white"
                    >
                      Mở lại hồ sơ →
                    </WeatherLink>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-4 font-telemetry text-[9.5px] text-white/65">
              <span>01 / 04 · XUÂN BÌNH MINH · 05:25 AM</span>
              <button
                type="button"
                onClick={() => jumpToStage(1)}
                className="season-focus inline-flex items-center gap-3 text-white/80 hover:text-white"
              >
                <span>CUỘN XUỐNG ĐÓN HẠ BÌNH MINH</span>
                <span className="relative h-6 w-[1.5px] overflow-hidden rounded-full bg-white/25">
                  <span className="scroll-cue-drop absolute inset-x-0 top-0 h-3 rounded-full bg-[#F5A8BE]" />
                </span>
              </button>
            </div>
          </section>

          {/* STAGE II · HẠ BÌNH MINH (05:12 AM) */}
          <section
            id={summerDawn.id}
            ref={(el) => {
              stageRefs.current[1] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div data-dawn-reveal className="max-w-2xl lg:ml-auto">
              <div
                data-dawn-item
                className="flex items-end justify-between gap-4"
              >
                <div>
                  <span
                    className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em]"
                    style={{ color: summerDawn.accentHex }}
                  >
                    BÌNH MINH II · {summerDawn.dawnTime} · {summerDawn.projectsCode}
                  </span>
                  <span className="font-telemetry mt-1 block text-[9.5px] text-white/70">
                    {summerDawn.temp} · BIỂN SỚM ĐÓN NẮNG
                  </span>
                </div>
                <span className="font-arch text-outline-ghost text-[clamp(3.6rem,6.5vw,5.8rem)] font-bold leading-none">
                  02
                </span>
              </div>

              <div
                data-dawn-rule
                className="my-5 h-[2px] w-full bg-gradient-to-r from-[#F5CE82] via-white/40 to-transparent"
              />

              <div data-dawn-item>
                <SunbeamShimmerHeading
                  as="h2"
                  className="text-[clamp(2.05rem,4vw,3.35rem)] font-bold leading-[1.12]"
                >
                  {summerDawn.label}
                </SunbeamShimmerHeading>
              </div>

              <p
                data-dawn-item
                className="font-poetic mt-4 text-[clamp(1.28rem,2vw,1.65rem)] italic text-[#FFF0CC]"
              >
                “{summerDawn.dawnPoetic}”
              </p>

              <div
                data-dawn-item
                className="mt-6 rounded-2xl border border-[#F5CE82]/28 bg-[#0A101B]/72 p-6 shadow-[0_22px_58px_rgba(0,0,0,0.48)] backdrop-blur-md"
              >
                <p className="text-[15px] leading-[1.85] text-white/88">
                  {summerDawn.highlight}
                </p>
                <p className="font-poetic mt-4 border-t border-white/14 pt-4 text-[21px] italic leading-[1.42] text-[#FFEBC2]">
                  “{summerDawn.lesson}”
                </p>
              </div>

              <div
                data-dawn-item
                className="mt-6 flex flex-wrap items-center justify-between gap-4 font-telemetry text-[9.5px]"
              >
                <WeatherLink
                  href={summerDawn.href}
                  targetSeason={summerDawn.seasonId}
                  className="season-focus text-[#F5CE82] hover:text-white"
                >
                  <HandDrawnInkText accentColor="#F5CE82">
                    Mở lại hồ sơ mùa Hạ ({summerDawn.projectsCode}) →
                  </HandDrawnInkText>
                </WeatherLink>

                <button
                  type="button"
                  onClick={() => jumpToStage(2)}
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-[#F5CE82]/45 bg-[#0A101B]/65 px-4 py-2 text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  <span>Tiếp tục sang THU Bình Minh ↓</span>
                </button>
              </div>
            </div>
          </section>

          {/* STAGE III · THU BÌNH MINH (05:40 AM) */}
          <section
            id={autumnDawn.id}
            ref={(el) => {
              stageRefs.current[2] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div
              data-dawn-reveal
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <span
                  data-dawn-item
                  className="font-telemetry block text-[10.5px] font-semibold tracking-[0.22em]"
                  style={{ color: autumnDawn.accentHex }}
                >
                  BÌNH MINH III · {autumnDawn.dawnTime} · {autumnDawn.projectsCode}
                </span>

                <div data-dawn-item>
                  <PoeticInkHeading
                    as="h2"
                    className="mt-3 text-[clamp(2.35rem,4.6vw,4rem)] font-medium leading-[1.08] text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.55)]"
                  >
                    {autumnDawn.label}
                  </PoeticInkHeading>
                </div>

                <div
                  data-dawn-rule
                  className="my-6 h-[1.5px] w-48 bg-gradient-to-r from-[#EDA06B] to-transparent"
                />

                <p
                  data-dawn-item
                  className="font-poetic text-[clamp(1.3rem,2vw,1.72rem)] italic leading-[1.45] text-[#FAD4B8]"
                >
                  “{autumnDawn.dawnPoetic}”
                </p>
              </div>

              <div data-dawn-item className="lg:col-span-5">
                <div className="rounded-2xl border border-[#EDA06B]/32 bg-[#140D09]/76 p-7 shadow-[0_24px_64px_rgba(0,0,0,0.52)] backdrop-blur-md">
                  <span className="font-telemetry block text-[9.5px] text-[#EDA06B]">
                    {autumnDawn.temp} · CỘNG TÁC & SÁNG TẠO
                  </span>
                  <p className="mt-3.5 text-[15px] leading-[1.85] text-[#FAF0E6]/90">
                    {autumnDawn.highlight}
                  </p>
                  <p className="font-poetic mt-4 border-t border-white/14 pt-4 text-[21px] italic leading-[1.42] text-white">
                    “{autumnDawn.lesson}”
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-white/14 pt-4">
                    <WeatherLink
                      href={autumnDawn.href}
                      targetSeason={autumnDawn.seasonId}
                      className="season-focus font-telemetry text-[9.5px] text-[#EDA06B] hover:text-white"
                    >
                      Mở lại hồ sơ →
                    </WeatherLink>
                    <button
                      type="button"
                      onClick={() => jumpToStage(3)}
                      className="season-focus font-telemetry text-[9.5px] text-white/85 hover:text-white"
                    >
                      ĐÔNG Bình Minh ↓
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STAGE IV · ĐÔNG BÌNH MINH (06:08 AM) */}
          <section
            id={winterDawn.id}
            ref={(el) => {
              stageRefs.current[3] = el;
            }}
            className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-5 py-24 sm:px-10 lg:pr-28"
          >
            <div data-dawn-reveal className="mx-auto max-w-3xl text-center">
              <span
                data-dawn-item
                className="font-telemetry inline-flex items-center gap-2 rounded-full border border-[#D5C0F5]/40 bg-[#0A101B]/68 px-4 py-1 text-[10px] text-[#E8DBFF] backdrop-blur-md"
              >
                BÌNH MINH IV · {winterDawn.dawnTime} · {winterDawn.temp}
              </span>

              <div data-dawn-item>
                <FrostCrystalHeading
                  as="h2"
                  className="mt-5 text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1.12]"
                >
                  {winterDawn.label}
                </FrostCrystalHeading>
              </div>

              <p
                data-dawn-item
                className="font-poetic mt-4 text-[clamp(1.25rem,2.1vw,1.7rem)] italic text-[#E7DDFA]"
              >
                “{winterDawn.dawnPoetic}”
              </p>

              <div
                data-dawn-rule
                className="mx-auto my-6 h-[1px] w-44 bg-gradient-to-r from-transparent via-[#D5C0F5] to-transparent"
              />

              <div
                data-dawn-item
                className="mx-auto max-w-2xl rounded-2xl border border-[#D5C0F5]/26 bg-[#090F1A]/74 p-7 text-left shadow-[0_24px_64px_rgba(0,0,0,0.52)] backdrop-blur-md sm:text-center"
              >
                <p className="text-[15.5px] leading-[1.88] text-[#EDF5FC]/90">
                  {winterDawn.highlight}
                </p>
                <p className="font-poetic mt-4 border-t border-white/14 pt-4 text-[22px] italic leading-[1.42] text-white">
                  “{winterDawn.lesson}”
                </p>
              </div>

              <div
                data-dawn-item
                className="mt-8 flex flex-wrap items-center justify-center gap-4"
              >
                <a
                  href="#chiem-nghiem-cuoi"
                  className="cta-sheen-btn season-focus inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-telemetry text-[10.5px] font-semibold text-[#0A101A] shadow-xl transition-transform duration-300 hover:scale-[1.04]"
                >
                  <span>Đọc Chiêm nghiệm Tổng kết ↓</span>
                </a>
                <WeatherLink
                  href={winterDawn.href}
                  targetSeason={winterDawn.seasonId}
                  className="season-focus inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#0A101B]/62 px-6 py-3 font-telemetry text-[10.5px] text-white backdrop-blur-md transition-colors hover:bg-white/18"
                >
                  <span>Mở lại hồ sơ mùa Đông →</span>
                </WeatherLink>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ================================================================= */}
      {/* CLOSING ACT: 3-COLUMN EDITORIAL TRIPTYCH & SIGNATURE              */}
      {/* ================================================================= */}
      <section
        id="chiem-nghiem-cuoi"
        className="relative z-30 border-t border-white/10 bg-[#0A101A]"
      >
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
                data-dawn-reveal
                className="flex flex-col border-t border-[#F5CE82]/35 pt-7"
              >
                <div data-dawn-item className="flex items-baseline justify-between">
                  <span className="font-telemetry text-[10px] font-semibold text-[#F5CE82]">
                    {col.tag}
                  </span>
                  <span className="font-arch text-outline-ghost text-3xl font-bold leading-none">
                    {col.num}
                  </span>
                </div>
                <h3
                  data-dawn-item
                  className="font-poetic mt-3 text-[28px] font-medium italic leading-tight text-white"
                >
                  {col.title}
                </h3>
                <p
                  data-dawn-item
                  className="mt-4 text-[15px] leading-[1.85] text-[#CBD6E2]"
                >
                  {col.body}
                </p>
              </article>
            ))}
          </div>

          <footer className="mt-20 flex flex-col items-center border-t border-white/12 pt-14 pb-10 text-center">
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

            <blockquote className="font-poetic mt-7 max-w-3xl text-[clamp(1.5rem,2.8vw,2.35rem)] italic leading-[1.38] text-[#FFF4E4]">
              {REFLECTION_CONTENT.closingQuote}
            </blockquote>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
              <WeatherLink
                href="/"
                targetSeason="spring-rain"
                className="cta-sheen-btn season-focus rounded-full bg-white px-6 py-2.5 font-telemetry text-[10.5px] font-semibold text-[#0A101A] transition-transform duration-300 hover:scale-105"
              >
                Mở lại vòng quay Mùa Xuân →
              </WeatherLink>

              <WeatherLink
                href="/projects"
                targetSeason="spring-rain"
                className="season-focus font-telemetry text-[10.5px] text-[#F5CE82]"
              >
                <HandDrawnInkText accentColor="#F5CE82">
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
