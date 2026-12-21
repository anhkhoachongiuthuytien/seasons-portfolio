"use client";

import { useEffect, useRef } from "react";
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
 * 2. Condensation Mist Clear (`blur(7px) -> 0px`, `opacity: 0 -> 1`, `once: true`)
 * Protects Vietnamese diacritics with generous vertical padding.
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
        { opacity: 0, y: 22, filter: "blur(7px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.85,
          delay,
          ease: "power3.out",
          clearProps: "transform,filter",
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
 * 3. Hand-Drawn Ink Underline (draws an organic curved graphite/ink stroke on hover)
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
