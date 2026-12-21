"use client";

import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { SEASON_THEMES, type SeasonId } from "@/data/seasons";
import { getProjectBySlug } from "@/data/portfolio";
import { scrollMotion, triggerWindImpulse } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";

interface WeatherTransitionContextValue {
  navigate: (href: string, targetSeason?: SeasonId) => void;
  isSweeping: boolean;
}

const WeatherTransitionContext =
  createContext<WeatherTransitionContextValue | null>(null);

export function useWeatherTransition() {
  const ctx = useContext(WeatherTransitionContext);
  if (!ctx) {
    throw new Error(
      "useWeatherTransition must be used inside WeatherTransitionProvider"
    );
  }
  return ctx;
}

function inferSeasonFromPath(path: string): SeasonId {
  if (path === "/" || path === "") return "spring-rain";
  if (path.startsWith("/reflection")) return "dawn-rainbow";
  if (path.startsWith("/projects/")) {
    const slug = path.replace(/^\/projects\//, "").replace(/\/$/, "");
    const proj = getProjectBySlug(slug);
    if (proj) return proj.seasonId;
  }
  return "spring-rain";
}

/**
 * Cinema Seasonal Wind-Blade Route Transition:
 * Slanted architectural `clip-path` curtain backed by the destination season's softly blurred
 * Makoto Shinkai painting + rising calligraphic title + live 3D particle wind impulse.
 */
export function WeatherTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const bgImgRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const prevPathRef = useRef(pathname);
  const safetyRef = useRef<number | null>(null);

  const [isSweeping, setIsSweeping] = useState(false);
  const [curtainSeason, setCurtainSeason] = useState<SeasonId>("spring-rain");
  const setWeather = useWeatherStore((s) => s.setWeather);

  const clearCurtainOut = useCallback(() => {
    const el = curtainRef.current;
    if (scrollMotion.lenis) {
      scrollMotion.lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    if (!el) {
      setIsSweeping(false);
      pendingHrefRef.current = null;
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(el, {
          opacity: 0,
          pointerEvents: "none",
          clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
        });
        setIsSweeping(false);
        setWeather({ horizontalVelocity: 0, curtainSeason: null });
        pendingHrefRef.current = null;
      },
    });

    if (reduced) {
      tl.to(el, { opacity: 0, duration: 0.16, ease: "power2.out" });
      return;
    }

    if (labelRef.current) {
      tl.to(
        labelRef.current,
        { opacity: 0, y: -14, duration: 0.22, ease: "power2.in" },
        0
      );
    }
    if (bgImgRef.current) {
      tl.to(
        bgImgRef.current,
        { scale: 1.0, duration: 0.44, ease: "expo.inOut" },
        0
      );
    }
    tl.to(
      el,
      {
        clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
        duration: 0.44,
        ease: "expo.inOut",
      },
      0.06
    );
  }, [setWeather]);

  useEffect(() => {
    if (pathname !== prevPathRef.current) {
      prevPathRef.current = pathname;
      if (safetyRef.current) {
        window.clearTimeout(safetyRef.current);
        safetyRef.current = null;
      }
      if (pendingHrefRef.current) {
        const t = window.setTimeout(() => clearCurtainOut(), 60);
        return () => window.clearTimeout(t);
      }
    }
  }, [pathname, clearCurtainOut]);

  const navigate = useCallback(
    (href: string, targetSeason?: SeasonId) => {
      if (href === pathname || `${href}/` === pathname) {
        if (scrollMotion.lenis) {
          scrollMotion.lenis.scrollTo(0, { duration: 1.1 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const season = targetSeason ?? inferSeasonFromPath(href);
      setCurtainSeason(season);
      setIsSweeping(true);
      pendingHrefRef.current = href;
      triggerWindImpulse(5.2);
      setWeather({
        activeSeason: season,
        horizontalVelocity: 3.0,
        curtainSeason: season,
      });

      const el = curtainRef.current;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!el) {
        router.push(href);
        setIsSweeping(false);
        return;
      }

      gsap.killTweensOf([el, bgImgRef.current, labelRef.current, ruleRef.current]);

      if (reduced) {
        gsap.set(el, {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          opacity: 0,
          pointerEvents: "auto",
        });
        gsap.to(el, {
          opacity: 1,
          duration: 0.14,
          onComplete: () => {
            router.push(href);
            safetyRef.current = window.setTimeout(() => clearCurtainOut(), 750);
          },
        });
        return;
      }

      // Slanted diagonal wind-blade entry from right edge
      gsap.set(el, {
        opacity: 1,
        pointerEvents: "auto",
        clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 118% 100%)",
      });
      if (bgImgRef.current) {
        gsap.set(bgImgRef.current, { scale: 1.15 });
      }
      if (labelRef.current) {
        gsap.set(labelRef.current, { opacity: 0, y: 18 });
      }
      if (ruleRef.current) {
        gsap.set(ruleRef.current, { scaleX: 0, transformOrigin: "center" });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
          safetyRef.current = window.setTimeout(() => {
            clearCurtainOut();
          }, 950);
        },
      });

      tl.to(
        el,
        {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          duration: 0.38,
          ease: "expo.out",
        },
        0
      );
      if (bgImgRef.current) {
        tl.to(
          bgImgRef.current,
          { scale: 1.06, duration: 0.42, ease: "power3.out" },
          0
        );
      }
      if (labelRef.current) {
        tl.to(
          labelRef.current,
          { opacity: 1, y: 0, duration: 0.28, ease: "power3.out" },
          0.1
        );
      }
      if (ruleRef.current) {
        tl.to(
          ruleRef.current,
          { scaleX: 1, duration: 0.32, ease: "power3.out" },
          0.12
        );
      }
    },
    [pathname, router, setWeather, clearCurtainOut]
  );

  const theme = SEASON_THEMES[curtainSeason];

  return (
    <WeatherTransitionContext.Provider value={{ navigate, isSweeping }}>
      {children}

      {/* Slanted Cinema Seasonal Wind-Blade Curtain Overlay */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#070C14] opacity-0"
        style={{
          clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
        }}
      >
        <div
          ref={bgImgRef}
          className="pointer-events-none absolute -inset-4 will-change-transform"
        >
          <Image
            src={theme.sceneImage}
            alt=""
            fill
            sizes="100vw"
            className="object-cover blur-[6px] brightness-[0.42] saturate-[1.12]"
          />
        </div>

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 70% 55% at 50% 50%, ${theme.accentSoftCss}, rgba(6, 10, 18, 0.82) 72%)`,
          }}
        />

        <div
          ref={labelRef}
          className="relative z-10 flex flex-col items-center gap-2.5 px-6 text-center text-white"
        >
          <span
            className="font-telemetry text-[10.5px] font-semibold tracking-[0.26em]"
            style={{ color: theme.accentHex }}
          >
            CHUYỂN CẢNH · {theme.temperatureLabel}
          </span>
          <span className="font-poetic text-[clamp(2.2rem,5vw,4.2rem)] font-medium italic leading-none text-white">
            {theme.labelVi}
          </span>
          <div
            ref={ruleRef}
            className="mt-1 h-[1px] w-28"
            style={{
              background: `linear-gradient(90deg, transparent, ${theme.accentHex}, transparent)`,
            }}
          />
        </div>
      </div>
    </WeatherTransitionContext.Provider>
  );
}
