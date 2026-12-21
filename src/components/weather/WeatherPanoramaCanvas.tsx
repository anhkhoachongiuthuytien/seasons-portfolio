"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import { scrollMotion } from "@/lib/scrollMotion";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherParticleEngine } from "./three/WeatherParticleEngine";

/**
 * Persistent Root 3D Weather Engine (`fixed inset-0 z-20 pointer-events-none`)
 * Smartly dims to a gentle whisper when scrolling onto paper reading surfaces
 * so rain/petals enhance atmospheric scenes without ever cluttering readable prose!
 */
export function WeatherPanoramaCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname() || "/";
  const [canvasOpacity, setCanvasOpacity] = useState(1);

  useEffect(() => {
    const onScroll = () => {
      // Full strength on `/projects` cinema panorama; keep rich ambient particles on `/` 4-season Sakura story;
      // soften gently when reading long white archival documents on `/projects/[slug]` or `/reflection`
      if (pathname === "/projects" || pathname === "/projects/") {
        setCanvasOpacity(1);
        return;
      }
      if (pathname === "/" || pathname === "/seasons-portfolio" || pathname === "/seasons-portfolio/") {
        setCanvasOpacity(1);
        return;
      }
      if (pathname.startsWith("/reflection") || pathname.startsWith("/seasons-portfolio/reflection")) {
        const finale = document.getElementById("dau-an-binh-minh");
        if (finale) {
          const top = finale.getBoundingClientRect().top;
          const fade = Math.max(0, Math.min(1, 1 - top / Math.max(1, window.innerHeight * 0.7)));
          setCanvasOpacity(0.85 - fade * 0.65);
          return;
        }
        setCanvasOpacity(0.85);
        return;
      }
      const threshold = window.innerHeight * 0.55;
      const ratio = Math.max(0, Math.min(1, window.scrollY / Math.max(1, threshold)));
      setCanvasOpacity(1 - ratio * 0.84);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(0, 0, 7.5);

    const engine = new WeatherParticleEngine(dpr, reducedMotion);
    scene.add(engine.group);

    let pointerX = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      engine.setPixelRatio(nextDpr);
    };
    window.addEventListener("resize", onResize, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        clock.getDelta();
        return;
      }
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const state = useWeatherStore.getState();
      // Decay card-flip wind impulse even on pages where Lenis is bypassed (`/projects`)
      scrollMotion.impulseWind *= Math.pow(0.08, delta);
      const scrollGust = Math.max(-4.5, Math.min(4.5, scrollMotion.velocity * 0.12));
      const combinedWind =
        state.horizontalVelocity + scrollGust + scrollMotion.impulseWind;

      engine.update({
        elapsed,
        delta,
        seasonId: state.activeSeason,
        horizontalVelocity: combinedWind,
        pointerX,
        reducedMotion,
      });

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      engine.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden transition-opacity duration-500"
      style={{ opacity: canvasOpacity }}
    />
  );
}
