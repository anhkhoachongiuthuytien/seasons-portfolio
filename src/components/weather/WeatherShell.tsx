"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollMotion } from "@/lib/scrollMotion";
import { WeatherPanoramaCanvas } from "./WeatherPanoramaCanvas";
import { WeatherTransitionProvider } from "./WeatherTransitionProvider";
import { HorizonWeatherBar } from "./HorizonWeatherBar";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function WeatherShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";

  // Smooth inertial Lenis scrolling on vertical pages (`/`, `/projects/[slug]`, `/reflection`).
  // Pipes smooth velocity & scroll progress directly into `scrollMotion` (0 React re-renders!)
  // so 3D weather wind, sakura/maple gusts, and gallery velocity-skew respond physically to scrolling!
  useEffect(() => {
    const isProjectsDeck =
      pathname === "/projects" ||
      pathname === "/projects/" ||
      pathname === "/seasons-portfolio/projects" ||
      pathname === "/seasons-portfolio/projects/";

    if (
      isProjectsDeck ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      scrollMotion.lenis = null;
      scrollMotion.velocity = 0;
      scrollMotion.rawVelocity = 0;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      smoothWheel: true,
      prevent: (node) =>
        Boolean(node.closest("[data-lenis-prevent]")) ||
        node.tagName === "IFRAME",
    });

    scrollMotion.lenis = lenis;

    lenis.on("scroll", (e: { velocity: number; progress: number }) => {
      scrollMotion.rawVelocity = e.velocity;
      scrollMotion.progress = Number.isFinite(e.progress) ? e.progress : 0;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
      // Smoothly damp velocity & card-flip wind impulses every frame
      scrollMotion.velocity +=
        (scrollMotion.rawVelocity - scrollMotion.velocity) * 0.14;
      scrollMotion.rawVelocity *= 0.88;
      scrollMotion.impulseWind *= 0.92;
      if (Math.abs(scrollMotion.impulseWind) < 0.01) {
        scrollMotion.impulseWind = 0;
      }
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger measurements once layout/images finish painting
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      if (scrollMotion.lenis === lenis) {
        scrollMotion.lenis = null;
      }
      scrollMotion.velocity = 0;
      scrollMotion.rawVelocity = 0;
    };
  }, [pathname]);

  return (
    <div className="relative min-h-screen w-full">
      <WeatherPanoramaCanvas />
      <WeatherTransitionProvider>
        <main className="relative z-10 min-h-screen w-full">{children}</main>
        <HorizonWeatherBar />
      </WeatherTransitionProvider>
    </div>
  );
}
