import type Lenis from "lenis";

/**
 * Zero-React-rerender 60fps Scroll Motion Bus:
 * Pipes Lenis inertial scroll velocity, page progress, and card-flip wind impulses
 * directly into WebGL (`WeatherPanoramaCanvas`), 2D Canvas (`SeasonAtmosphericFX`),
 * and GSAP velocity-skew galleries without triggering React re-renders!
 */
export const scrollMotion = {
  velocity: 0, // smoothed vertical scroll velocity (px/frame equivalent)
  rawVelocity: 0,
  progress: 0, // 0..1 page scroll progress
  impulseWind: 0, // decaying directional gust (e.g. from 3D card flips on /projects)
  lenis: null as Lenis | null,
};

export function triggerWindImpulse(strength: number) {
  scrollMotion.impulseWind = Math.max(
    -7,
    Math.min(7, scrollMotion.impulseWind + strength)
  );
}

/**
 * Cinema-grade smooth scroll using active Lenis instance (avoids native scrollIntoView fighting Lenis!)
 */
export function smoothScrollTo(
  target: HTMLElement | string | number,
  options?: { offset?: number; duration?: number }
) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (scrollMotion.lenis && !reduced) {
    scrollMotion.lenis.scrollTo(target, {
      offset: options?.offset ?? 0,
      duration: options?.duration ?? 1.35,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
    return;
  }
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (el instanceof HTMLElement) {
    el.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }
}
