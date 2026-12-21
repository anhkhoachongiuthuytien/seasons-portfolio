"use client";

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
 * Weather Curtain Sweep Transition (`0.65s` horizontal right -> left wind sweep):
 * Distinct from Ocean fade and Zodiac circular iris.
 */
export function WeatherTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const prevPathRef = useRef(pathname);
  const safetyRef = useRef<number | null>(null);

  const [isSweeping, setIsSweeping] = useState(false);
  const [curtainSeason, setCurtainSeason] = useState<SeasonId>("spring-rain");
  const setWeather = useWeatherStore((s) => s.setWeather);

  const clearCurtainOut = useCallback(() => {
    const el = curtainRef.current;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!el) {
      setIsSweeping(false);
      pendingHrefRef.current = null;
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    gsap.to(el, {
      xPercent: -105,
      opacity: reduced ? 0 : 1,
      duration: reduced ? 0.14 : 0.34,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.set(el, {
          xPercent: 105,
          opacity: 0,
          pointerEvents: "none",
        });
        setIsSweeping(false);
        setWeather({ horizontalVelocity: 0, curtainSeason: null });
        pendingHrefRef.current = null;
      },
    });
  }, [setWeather]);

  useEffect(() => {
    if (pathname !== prevPathRef.current) {
      prevPathRef.current = pathname;
      if (safetyRef.current) {
        window.clearTimeout(safetyRef.current);
        safetyRef.current = null;
      }
      if (pendingHrefRef.current) {
        const t = window.setTimeout(() => clearCurtainOut(), 40);
        return () => window.clearTimeout(t);
      }
    }
  }, [pathname, clearCurtainOut]);

  const navigate = useCallback(
    (href: string, targetSeason?: SeasonId) => {
      if (href === pathname || `${href}/` === pathname) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const season = targetSeason ?? inferSeasonFromPath(href);
      setCurtainSeason(season);
      setIsSweeping(true);
      pendingHrefRef.current = href;
      setWeather({
        activeSeason: season,
        horizontalVelocity: 3.2,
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

      gsap.killTweensOf(el);
      gsap.set(el, {
        xPercent: 105,
        opacity: 1,
        pointerEvents: "auto",
      });

      gsap.to(el, {
        xPercent: 0,
        duration: reduced ? 0.12 : 0.31,
        ease: "power3.out",
        onComplete: () => {
          router.push(href);
          safetyRef.current = window.setTimeout(() => {
            clearCurtainOut();
          }, 950);
        },
      });
    },
    [pathname, router, setWeather, clearCurtainOut]
  );

  const theme = SEASON_THEMES[curtainSeason];

  return (
    <WeatherTransitionContext.Provider value={{ navigate, isSweeping }}>
      {children}

      {/* Horizontal Weather Curtain Sweep Overlay */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center opacity-0 will-change-transform"
        style={{
          transform: "translateX(105%)",
          background: theme.curtainGradient,
        }}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <span
            className="font-telemetry text-[11px]"
            style={{ color: theme.accentHex }}
          >
            CHUYỂN MÙA · {theme.temperatureLabel}
          </span>
          <span
            className="font-display text-3xl italic sm:text-5xl"
            style={{ color: theme.inkHex }}
          >
            {theme.labelVi}
          </span>
        </div>
      </div>
    </WeatherTransitionContext.Provider>
  );
}
