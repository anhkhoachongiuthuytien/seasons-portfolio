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
  HandDrawnInkText,
  PoeticInkHeading,
  ScrambleTelemetry,
  SunbeamShimmerHeading,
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

interface DawnWisp {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  phase: number;
  alpha: number;
  color: string;
}

/**
 * `/reflection` — Cinematic 4-Act Dawn Finale (`Bình Minh Sau Bão`):
 * Signature FX unique to this page:
 * - Interactive Dawn Sky Canvas: click anywhere to release glowing golden light-petals rising skyward
 *   and cycle through the 07 core lessons learned across B1 → B7!
 * - Mouse-bending prismatic rainbow arc across the golden-hour clouds
 * - High-contrast Cormorant Garamond Italic calligraphy paired with hollow Space Grotesk chapter numerals
 */
export function DawnReflectionClient() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [focusedSeason, setFocusedSeason] = useState<SeasonId>("dawn-rainbow");
  const [lessonIdx, setLessonIdx] = useState(0);
  const [releasedWisps, setReleasedWisps] = useState(7);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wispsRef = useRef<DawnWisp[]>([]);
  const setWeather = useWeatherStore((s) => s.setWeather);
  const dawnTheme = SEASON_THEMES["dawn-rainbow"];

  useEffect(() => {
    setWeather({
      activeSeason: focusedSeason,
      horizontalVelocity: 0,
      seasonProgress: 1,
    });
  }, [focusedSeason, setWeather]);

  // Interactive Golden Light-Petal Sky Canvas in Act 1
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const r0 = canvas.getBoundingClientRect();
    const colors = ["#FFE4A3", "#FFD1DC", "#FFF6DB", "#BFE6FF"];
    const list: DawnWisp[] = [];
    for (let i = 0; i < 20; i++) {
      list.push({
        x: Math.random() * (r0.width || 1200),
        y: Math.random() * (r0.height || 680),
        vy: 14 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 10,
        size: 3.5 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.45,
        color: colors[i % colors.length],
      });
    }
    wispsRef.current = list;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      const items = wispsRef.current;
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(now * 0.0014 + p.phase) * 14) * dt;
        if (p.y < -20) {
          p.y = h + 16;
          p.x = Math.random() * w;
        }
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.2);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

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
          { opacity: 0.2, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.82,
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

  const releaseGoldenPetals = (clientX?: number, clientY?: number) => {
    const canvas = skyCanvasRef.current;
    if (canvas) {
      const r = canvas.getBoundingClientRect();
      const bx = clientX !== undefined ? clientX - r.left : r.width * 0.5;
      const by = clientY !== undefined ? clientY - r.top : r.height * 0.65;
      const colors = ["#FFE4A3", "#FFD1DC", "#FFF6DB", "#BFE6FF"];
      for (let i = 0; i < 6; i++) {
        wispsRef.current.push({
          x: bx + (Math.random() - 0.5) * 34,
          y: by + (Math.random() - 0.5) * 20,
          vy: 26 + Math.random() * 26,
          vx: (Math.random() - 0.5) * 24,
          size: 4.5 + Math.random() * 4.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.9,
          color: colors[i % colors.length],
        });
      }
      if (wispsRef.current.length > 64) {
        wispsRef.current.splice(0, wispsRef.current.length - 64);
      }
    }
    setReleasedWisps((c) => c + 1);
    setLessonIdx((i) => (i + 1) % PROJECTS.length);
  };

  const activeLessonProj = PROJECTS[lessonIdx];

  return (
    <div ref={bodyRef} className="relative w-full bg-[#FAF6F0] text-[#1E2229]">
      {/* ================================================================= */}
      {/* ACT 1 (90vh): INTERACTIVE GOLDEN-HOUR PRISMATIC DAWN HERO         */}
      {/* Click sky to release golden dawn light-petals & cycle 07 lessons! */}
      {/* ================================================================= */}
      <header
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          releaseGoldenPetals(e.clientX, e.clientY);
        }}
        className="relative flex min-h-[88vh] w-full cursor-pointer flex-col justify-between overflow-hidden px-5 pt-7 pb-16 sm:px-10"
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

        {/* Mouse-Reactive Prismatic Rainbow Arc & Golden Sunbeam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 transition-transform duration-500"
          style={{
            transform: `translate3d(${tilt.x * 1.6}px, ${tilt.y * 1.1}px, 0)`,
            background:
              "radial-gradient(ellipse 68% 52% at 50% 42%, rgba(255,224,166,0.34), rgba(248,184,208,0.18) 42%, rgba(154,210,242,0.22) 60%, transparent 80%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-black/18 to-black/82"
        />

        {/* Interactive Golden Wishing Petals Canvas */}
        <canvas
          ref={skyCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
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

          <span className="rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 text-white/90 backdrop-blur-md">
            <ScrambleTelemetry
              text={`21°C · BÌNH MINH SAU BÃO · ${releasedWisps} ĐỐM SÁNG`}
              className="text-[10px]"
            />
          </span>
        </div>

        {/* Hero Headline + Interactive Cycling 07-Lesson Dawn Ribbon */}
        <div className="relative z-30 mx-auto mt-auto w-full max-w-[1260px] pt-20 text-white">
          <span className="font-telemetry block text-[10.5px] text-[#FFE2A8]">
            CHƯƠNG CUỐI · CHẠM BẦU TRỜI ĐỂ THẢ ÁNH SÁNG & ĐỌC 07 ĐÚC KẾT
          </span>

          <PoeticInkHeading
            as="h1"
            className="mt-3 max-w-4xl text-[clamp(2.8rem,6.2vw,5.4rem)] font-medium leading-[1.04] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.45)]"
          >
            Đi qua Bốn Mùa, đón Ánh Bình Minh Mới
          </PoeticInkHeading>

          {/* Interactive 07-Lesson Cycling Ribbon */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-black/34 px-6 py-4 backdrop-blur-md">
            <div className="max-w-2xl">
              <span className="font-telemetry block text-[9.5px] text-[#FFE2A8]">
                ĐÚC KẾT {activeLessonProj.code} / 07 · {activeLessonProj.title}
              </span>
              <p className="font-poetic mt-1 text-[clamp(1.2rem,2vw,1.55rem)] italic text-white/95">
                “{activeLessonProj.lesson}”
              </p>
            </div>

            <button
              type="button"
              onClick={() => releaseGoldenPetals()}
              className="season-focus shrink-0 rounded-full bg-white px-5 py-2.5 font-telemetry text-[10px] font-semibold text-[#111922] shadow-lg transition-transform hover:scale-105"
            >
              Thả ánh sáng · Đọc đúc kết tiếp →
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ACT 2: INTERACTIVE 4-SEASON VISUAL WINDOW GALLERY                 */}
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
                  <h3 className="font-poetic text-3xl font-medium italic text-white">
                    {recap.seasonName}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.68] text-white/90">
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
          <aside className="lg:sticky lg:top-12 lg:col-span-5">
            <span className="font-telemetry text-[10px] text-[#C96A32]">
              TỰ SỰ SAU 07 CHẶNG · QUỐC TẾ HỌC VNU-USSH
            </span>
            <h2 className="font-arch mt-2 text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold text-[#1E2229]">
              Chiêm nghiệm & Chân trời Mới
            </h2>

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

          <div className="space-y-14 lg:col-span-7">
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
                title: "Công cụ AI & Dấu ấn con người",
                body: REFLECTION_CONTENT.coreInsight,
              },
              {
                num: "03",
                tag: "ĐỊNH HƯỚNG CHẶNG TIẾP THEO",
                title: "Vươn ra chân trời Quốc tế học",
                body: REFLECTION_CONTENT.futureDirection,
              },
            ].map((ch) => (
              <article
                key={ch.num}
                data-dawn-reveal
                className="border-t border-[#1E2229]/20 pt-8"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-arch text-3xl font-bold text-[#C96A32]/35">
                    {ch.num}
                  </span>
                  <span className="font-telemetry text-[10px] font-semibold text-[#C96A32]">
                    {ch.tag}
                  </span>
                </div>
                <PoeticInkHeading
                  as="h3"
                  className="mt-2 text-[clamp(1.8rem,2.9vw,2.45rem)] font-medium text-[#1E2229]"
                >
                  {ch.title}
                </PoeticInkHeading>
                <p className="mt-4 text-[16.5px] leading-[1.85] text-[#353E49]">
                  {ch.body}
                </p>
              </article>
            ))}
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

          <SunbeamShimmerHeading
            as="h2"
            className="mt-5 text-[clamp(1.65rem,3.3vw,2.75rem)] font-bold leading-[1.32]"
          >
            {REFLECTION_CONTENT.closingQuote}
          </SunbeamShimmerHeading>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <WeatherLink
              href="/"
              targetSeason="spring-rain"
              className="season-focus font-poetic text-2xl italic text-white"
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
