"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { type ProjectEntry } from "@/data/portfolio";
import { SEASON_THEMES } from "@/data/seasons";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherLink } from "@/components/weather/WeatherLink";
import {
  HandDrawnInkText,
  KineticMaskHeading,
  PoeticInkHeading,
  ScrambleTelemetry,
} from "@/components/weather/WeatherTypography";

interface SeasonWindowDetailClientProps {
  project: ProjectEntry;
  prevProject: ProjectEntry | null;
  nextProject: ProjectEntry | null;
}

/**
 * `/projects/[slug]` — Scroll-Parallax 64vh Season Window Hero + Live Top Reading Progress Hairline
 * + Scramble Meteorological Instrumentation + Editorial Drop-Cap + Focus-Expand White Archival Desk.
 */
export function SeasonWindowDetailClient({
  project,
  prevProject,
  nextProject,
}: SeasonWindowDetailClientProps) {
  const [scrollY, setScrollY] = useState(0);
  const [readProgress, setReadProgress] = useState(0);
  const [expandedDoc, setExpandedDoc] = useState(false);

  const theme = SEASON_THEMES[project.seasonId];
  const accentForPaper = theme.isDark ? "#0F766E" : theme.accentHex;
  const setWeather = useWeatherStore((s) => s.setWeather);

  useEffect(() => {
    setWeather({
      activeSeason: project.seasonId,
      horizontalVelocity: 0,
    });
  }, [project.seasonId, setWeather]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrollY(y);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setReadProgress(Math.min(100, (y / maxScroll) * 100));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const heroParallaxY = Math.min(90, scrollY * 0.22);
  const heroScale = 1 + Math.min(0.12, scrollY * 0.00022);

  return (
    <article className="relative w-full bg-[#FAF8F5]">
      {/* Live Top Seasonal Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-50 h-[3px] transition-[width] duration-100"
        style={{
          width: `${readProgress}%`,
          backgroundColor: theme.accentHex,
        }}
      />

      {/* 64vh FULL-BLEED SCROLL-PARALLAX SEASON WINDOW BANNER */}
      <header
        className="relative flex min-h-[64vh] w-full flex-col justify-between overflow-hidden px-5 pt-7 pb-12 sm:px-10"
        style={{ backgroundColor: theme.bgHex }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            transform: `translate3d(0, ${heroParallaxY.toFixed(1)}px, 0) scale(${heroScale.toFixed(3)})`,
          }}
        >
          <Image
            src={theme.sceneImage}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/58 via-black/30 to-black/84"
        />

        {/* Oversized Outline Project Code Watermark */}
        <span
          aria-hidden="true"
          className="font-arch text-outline-ghost pointer-events-none absolute right-6 bottom-6 hidden select-none text-[clamp(4.5rem,11vw,9.5rem)] font-bold leading-none opacity-45 md:block"
        >
          {project.code}
        </span>

        <div className="relative z-30 mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-3 text-white">
          <WeatherLink
            href="/projects"
            targetSeason={project.seasonId}
            className="season-focus inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/32 px-4 py-1.5 font-telemetry text-[10px] text-white backdrop-blur-md transition-colors hover:bg-black/55"
          >
            ← Quay lại Sân khấu 07 Mùa
          </WeatherLink>

          <span className="rounded-full border border-white/25 bg-black/32 px-3.5 py-1.5 text-white/95 backdrop-blur-md">
            <ScrambleTelemetry
              text={`${project.code} · ${theme.labelVi} · ${theme.temperatureLabel} · ${theme.windLabel}`}
              className="text-[10px]"
            />
          </span>
        </div>

        <div className="relative z-30 mx-auto mt-16 w-full max-w-[1160px] text-white">
          <span className="font-telemetry block text-[10.5px] text-white/85">
            {project.shortSubtitle}
          </span>

          <KineticMaskHeading
            as="h1"
            text={project.title}
            scrollTriggered={false}
            className="font-arch mt-2.5 max-w-4xl text-[clamp(2rem,4.3vw,3.6rem)] font-bold text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.42)]"
          />

          <p className="mt-4 max-w-3xl text-[16.5px] leading-[1.75] text-white/90">
            {project.summary}
          </p>
        </div>
      </header>

      {/* CRISP ARCHIVAL READING DESK (`pb-36` so Bottom Horizon Bar NEVER covers content!) */}
      <section className="relative z-30 w-full bg-[#FAF8F5] px-5 pt-14 pb-36 text-[#1A212B] sm:px-10">
        <div className="mx-auto max-w-[1160px]">
          <div className="grid grid-cols-1 gap-8 border-b border-[#1A212B]/14 pb-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span
                className="font-telemetry text-[10px] font-semibold"
                style={{ color: accentForPaper }}
              >
                GHI CHÉP QUAN SÁT & BÀI HỌC RÚT RA
              </span>
              <p className="drop-cap-editorial mt-3 text-[16px] leading-[1.86] text-[#2F3A46]">
                {project.extendedNotes}
              </p>
              <blockquote
                className="mt-5 border-l-2 pl-5"
                style={{ borderColor: accentForPaper }}
              >
                <PoeticInkHeading
                  as="h3"
                  className="text-[clamp(1.35rem,2.2vw,1.8rem)] font-medium leading-[1.42] text-[#111922]"
                >
                  “{project.lesson}”
                </PoeticInkHeading>
              </blockquote>
            </div>

            <dl className="space-y-3 border-t border-[#1A212B]/12 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-telemetry text-[9.5px] text-[#5B6876]">
                  Khung mùa
                </dt>
                <dd className="text-[14px] font-medium">
                  {theme.labelVi} ({theme.temperatureLabel})
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-telemetry text-[9.5px] text-[#5B6876]">
                  Khí tượng
                </dt>
                <dd className="text-[14px] text-[#2F3A46]">
                  {theme.humidityLabel}
                </dd>
              </div>
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="flex items-baseline justify-between gap-3"
                >
                  <dt className="font-telemetry text-[9.5px] text-[#5B6876]">
                    {m.label}
                  </dt>
                  <dd className="text-[14px] font-medium">{m.value}</dd>
                </div>
              ))}
              <div className="pt-2">
                <dt className="font-telemetry text-[9.5px] text-[#5B6876]">
                  Từ khóa
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {project.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="border border-[#1A212B]/14 bg-white px-2 py-0.5 font-telemetry text-[9.5px] text-[#354352]"
                    >
                      {kw}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* Embedded White Archival Document Frame (`data-lenis-prevent`) */}
          <div className="mt-12">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span
                  className="font-telemetry text-[10px] font-semibold"
                  style={{ color: accentForPaper }}
                >
                  HỒ SƠ TÀI LIỆU GỐC · NỀN GIẤY TRẮNG
                </span>
                <h2 className="font-arch mt-1 text-2xl font-bold text-[#111922]">
                  {project.deliverableType}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedDoc((v) => !v)}
                  className="season-focus rounded-full border border-[#1A212B]/25 bg-white px-3.5 py-1.5 font-telemetry text-[10px] text-[#1A212B] transition-colors hover:border-[#1A212B]"
                >
                  {expandedDoc ? "Thu gọn khung" : "Phóng rộng khung đọc"}
                </button>

                <a
                  href={project.embedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="season-focus font-telemetry text-[10.5px] text-[#1A212B]"
                >
                  <HandDrawnInkText accentColor={accentForPaper}>
                    Đọc toàn màn hình ↗
                  </HandDrawnInkText>
                </a>

                {project.externalUrl !== project.embedUrl && (
                  <a
                    href={project.externalUrl}
                    download
                    className="season-focus rounded-full border border-[#1A212B] bg-[#1A212B] px-4 py-1.5 font-telemetry text-[10px] text-white transition-opacity hover:opacity-85"
                  >
                    {project.externalLabel}
                  </a>
                )}
              </div>
            </div>

            <div
              data-lenis-prevent
              className="overflow-hidden rounded-xl border border-[#1A212B]/16 bg-white shadow-[0_20px_60px_rgba(16,32,48,0.1)]"
            >
              <iframe
                src={project.embedUrl}
                title={`Tài liệu gốc — ${project.title}`}
                className={`w-full border-0 bg-white transition-[height] duration-300 ${
                  expandedDoc ? "h-[92vh]" : "h-[78vh] min-h-[580px]"
                }`}
              />
            </div>
          </div>

          {/* Visual Thumbnail Prev / Next Season Windows */}
          <div className="mt-14 grid grid-cols-1 gap-5 border-t border-[#1A212B]/14 pt-10 sm:grid-cols-2">
            {prevProject && (
              <WeatherLink
                href={`/projects/${prevProject.slug}`}
                targetSeason={prevProject.seasonId}
                className="season-focus group relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border border-[#1A212B]/15 p-5 text-white"
              >
                <Image
                  src={SEASON_THEMES[prevProject.seasonId].sceneImage}
                  alt={prevProject.title}
                  fill
                  sizes="540px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/38 to-black/30"
                />
                <span className="relative z-10 font-telemetry text-[9.5px] text-white/85">
                  ← {prevProject.code} ·{" "}
                  {SEASON_THEMES[prevProject.seasonId].labelVi}
                </span>
                <span className="font-display relative z-10 text-xl font-medium text-white">
                  {prevProject.title}
                </span>
              </WeatherLink>
            )}
            {nextProject && (
              <WeatherLink
                href={`/projects/${nextProject.slug}`}
                targetSeason={nextProject.seasonId}
                className="season-focus group relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border border-[#1A212B]/15 p-5 text-right text-white"
              >
                <Image
                  src={SEASON_THEMES[nextProject.seasonId].sceneImage}
                  alt={nextProject.title}
                  fill
                  sizes="540px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/38 to-black/30"
                />
                <span className="relative z-10 font-telemetry text-[9.5px] text-white/85">
                  {nextProject.code} ·{" "}
                  {SEASON_THEMES[nextProject.seasonId].labelVi} →
                </span>
                <span className="font-display relative z-10 text-xl font-medium text-white">
                  {nextProject.title}
                </span>
              </WeatherLink>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
