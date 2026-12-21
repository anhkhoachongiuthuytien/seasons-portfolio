"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useWeatherStore } from "@/store/weatherStore";
import { WeatherParticleEngine } from "./three/WeatherParticleEngine";

/**
 * Persistent Root 3D Weather Engine (`fixed inset-0 z-10 pointer-events-none`)
 * Never unmounts across route changes — smoothly morphs Rain, Snow, Sakura Petals,
 * Autumn Leaves, Volumetric Fog, Aurora Curtain & 3D Seasonal Birds in real time.
 */
export function WeatherPanoramaCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);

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

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x6b7c8f, 1.35);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.2);
    dirLight.position.set(5, 7, 6);
    scene.add(dirLight);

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

      engine.update({
        elapsed,
        delta,
        seasonId: state.activeSeason,
        horizontalVelocity: state.horizontalVelocity,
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
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    />
  );
}
