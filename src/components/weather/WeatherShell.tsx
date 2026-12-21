"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WeatherPanoramaCanvas } from "./WeatherPanoramaCanvas";
import { WeatherTransitionProvider } from "./WeatherTransitionProvider";
import { HorizonWeatherBar } from "./HorizonWeatherBar";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function WeatherShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";

  // Smooth Lenis scrolling on vertical pages (`/`, `/projects/[slug]`, `/reflection`).
  // Bypassed on `/projects` (which runs native Scroll-to-Horizontal Panorama panning!)
  // and inside `[data-lenis-prevent]` / `IFRAME`.
  useEffect(() => {
    if (
      pathname === "/projects" ||
      pathname === "/projects/" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      prevent: (node) =>
        Boolean(node.closest("[data-lenis-prevent]")) ||
        node.tagName === "IFRAME",
    });

    lenis.on("scroll", () => {
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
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
