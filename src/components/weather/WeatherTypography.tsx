"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * 1. Variable Font Wind-Breath (`Fraunces` SOFT + opsz + WONK)
 */
export function WindBreathHeading({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag className={`font-display wind-breath diacritic-safe ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * 2. Kinetic Silk Mask Reveal (Spring & Editorial Titles)
 * Each word rises smoothly from a clean baseline without ever clipping Vietnamese diacritics.
 */
export function KineticMaskHeading({
  text,
  as: Tag = "h2",
  className = "",
  scrollTriggered = true,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  scrollTriggered?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const spans = el.querySelectorAll<HTMLElement>("[data-kword]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { opacity: 0.35, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.038,
          ease: "power3.out",
          clearProps: "transform,opacity",
          ...(scrollTriggered
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 86%",
                  once: true,
                },
              }
            : {}),
        }
      );
    }, el);
    return () => ctx.revert();
  }, [text, scrollTriggered]);

  return (
    <Tag ref={ref} className={`diacritic-safe ${className}`}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="mr-[0.26em] inline-block">
          <span data-kword className="inline-block will-change-transform">
            {w}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * 3. Sunbeam Shimmer Heading (Summer Architectural Display — Space Grotesk + Golden Light Sweep)
 */
export function SunbeamShimmerHeading({
  children,
  as: Tag = "h2",
  className = "",
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag className={`font-arch sunbeam-shimmer diacritic-safe tracking-tight ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * 4. Poetic Letterpress Heading (Autumn & Dawn — Cormorant Garamond Italic with breathing tracking)
 */
export function PoeticInkHeading({
  children,
  as: Tag = "h2",
  className = "",
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.4, letterSpacing: "0.045em", y: 18 },
        {
          opacity: 1,
          letterSpacing: "0em",
          y: 0,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "transform,letterSpacing,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <Tag ref={ref} className={`font-poetic italic diacritic-safe ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * 5. Frost Crystal Heading (Winter — Glacial Silver Shimmer + Crystalline Reveal)
 */
export function FrostCrystalHeading({
  children,
  as: Tag = "h2",
  className = "",
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag className={`font-display frost-shimmer diacritic-safe ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * 6. Meteorological Scramble Telemetry (Decodes instrument strings on change — /projects & Detail)
 */
const GLYPHS = "0123456789°·/ABCDEF";

export function ScrambleTelemetry({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [scrambled, setScrambled] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const start = performance.now();
    const duration = 360;
    let rafId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      if (ratio >= 1) {
        setScrambled(null);
        return;
      }
      const locked = Math.floor(ratio * text.length);
      const step = Math.floor((now - start) / 36);
      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < locked || ch === " " || ch === "·") {
          next += ch;
        } else {
          next += GLYPHS[(i * 7 + step * 3) % GLYPHS.length];
        }
      }
      setScrambled(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [text]);

  return <span className={`font-telemetry ${className}`}>{scrambled ?? text}</span>;
}

/**
 * 7. Condensation Mist Clear (`blur(6px) -> 0px`, `opacity: 0 -> 1`, `once: true`)
 */
export function CondensationReveal({
  children,
  className = "",
  delay = 0,
  scrollTriggered = true,
  triggerKey = "static",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  scrollTriggered?: boolean;
  triggerKey?: string | number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.25, y: 18, filter: "blur(5px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.72,
          delay,
          ease: "power3.out",
          clearProps: "transform,filter,opacity",
          ...(scrollTriggered
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  once: true,
                },
              }
            : {}),
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, scrollTriggered, triggerKey]);

  return (
    <div ref={ref} className={`diacritic-safe ${className}`}>
      {children}
    </div>
  );
}

/**
 * 8. Hand-Drawn Ink Underline (draws an organic curved ink stroke on hover)
 */
export function HandDrawnInkText({
  children,
  accentColor = "currentColor",
  className = "",
}: {
  children: React.ReactNode;
  accentColor?: string;
  className?: string;
}) {
  return (
    <span className={`group/ink relative inline-block pb-1 ${className}`}>
      <span>{children}</span>
      <svg
        viewBox="0 0 180 12"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-2.5 w-full overflow-visible"
      >
        <path
          d="M 2 8 C 44 2, 118 11, 178 5"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="190"
          className="[stroke-dashoffset:190] transition-[stroke-dashoffset] duration-500 ease-out group-hover/ink:[stroke-dashoffset:0]"
        />
      </svg>
    </span>
  );
}
