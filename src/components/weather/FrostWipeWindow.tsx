"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { WeatherLink } from "./WeatherLink";
import { type SeasonId } from "@/data/seasons";

interface FrostWipeWindowProps {
  imageSrc: string;
  alt: string;
  code: string;
  label: string;
  href: string;
  seasonId: SeasonId;
}

/**
 * Interactive Frosted-Glass Wipe Window (for Stage IV Winter on `/`)
 * Renders a real semi-opaque crystalline frost canvas over the crisp Winter artwork.
 * Sweeping cursor/finger genuinely melts & clears the frost (`destination-out`),
 * revealing the glowing winter landscape beneath!
 */
export function FrostWipeWindow({
  imageSrc,
  alt,
  code,
  label,
  href,
  seasonId,
}: FrostWipeWindowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const [wipedPct, setWipedPct] = useState(0);
  const strokesCountRef = useRef(0);

  const paintFrost = useCallback(() => {
    const canvas = canvasRef.current;
    const box = containerRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const r = box.getBoundingClientRect();
    const w = Math.max(1, Math.floor(r.width));
    const h = Math.max(1, Math.floor(r.height));
    canvas.width = w;
    canvas.height = h;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    // Base icy frost veil (soft translucent glacial silver-blue)
    const baseGrad = ctx.createLinearGradient(0, 0, w, h);
    baseGrad.addColorStop(0, "rgba(218, 236, 252, 0.78)");
    baseGrad.addColorStop(0.5, "rgba(196, 222, 245, 0.68)");
    baseGrad.addColorStop(1, "rgba(212, 232, 250, 0.82)");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Fine frosted crystalline grain & edge rime veins
    for (let i = 0; i < 420; i++) {
      const x = ((i * 197.3) % 1000) / 1000 * w;
      const y = ((i * 311.7) % 1000) / 1000 * h;
      const rad = 1 + (i % 5) * 1.4;
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(255, 255, 255, 0.36)"
          : "rgba(175, 208, 236, 0.28)";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate etched ice-fern crystals around corners
    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 1;
    for (let k = 0; k < 22; k++) {
      const cx = (k % 2 === 0 ? 0.08 + (k % 7) * 0.06 : 0.92 - (k % 7) * 0.06) * w;
      const cy = ((k * 73) % 100) / 100 * h;
      const len = 12 + (k % 4) * 7;
      for (let arm = 0; arm < 6; arm++) {
        const a = (Math.PI / 3) * arm;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        ctx.stroke();
      }
    }

    // Leave a tiny poetic half-melted peephole near the upper-center to invite wiping
    ctx.globalCompositeOperation = "destination-out";
    const peep = ctx.createRadialGradient(
      w * 0.52,
      h * 0.42,
      8,
      w * 0.52,
      h * 0.42,
      Math.min(w, h) * 0.24
    );
    peep.addColorStop(0, "rgba(0,0,0,0.88)");
    peep.addColorStop(0.65, "rgba(0,0,0,0.35)");
    peep.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = peep;
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.42, Math.min(w, h) * 0.24, 0, Math.PI * 2);
    ctx.fill();

    strokesCountRef.current = 0;
    setWipedPct(12);
  }, []);

  useEffect(() => {
    paintFrost();
    const onResize = () => paintFrost();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [paintFrost]);

  const meltAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;

    ctx.globalCompositeOperation = "destination-out";

    const drawMeltBrush = (bx: number, by: number) => {
      const radius = 44;
      const grad = ctx.createRadialGradient(bx, by, 4, bx, by, radius);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.96)");
      grad.addColorStop(0.55, "rgba(0, 0, 0, 0.55)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    if (lastPosRef.current) {
      const dx = x - lastPosRef.current.x;
      const dy = y - lastPosRef.current.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.min(12, Math.ceil(dist / 12)));
      for (let s = 1; s <= steps; s++) {
        drawMeltBrush(
          lastPosRef.current.x + (dx * s) / steps,
          lastPosRef.current.y + (dy * s) / steps
        );
      }
    } else {
      drawMeltBrush(x, y);
    }

    lastPosRef.current = { x, y };
    strokesCountRef.current += 1;
    if (strokesCountRef.current % 4 === 0) {
      setWipedPct((p) => Math.min(100, p + 4));
    }
  };

  return (
    <div className="group/frost relative w-full">
      {/* Architectural Window Frame */}
      <div
        ref={containerRef}
        onPointerMove={(e) => meltAt(e.clientX, e.clientY)}
        onPointerDown={(e) => meltAt(e.clientX, e.clientY)}
        onPointerLeave={() => {
          lastPosRef.current = null;
        }}
        className="relative aspect-[16/11] w-full cursor-crosshair overflow-hidden rounded-[22px] border border-[#CBE4FF]/45 shadow-[0_32px_90px_rgba(4,12,24,0.62)] select-none"
      >
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 92vw, 620px"
          className="pointer-events-none object-cover"
        />

        {/* Interactive Meltable Frost Layer */}
        <canvas
          ref={canvasRef}
          aria-label="Mặt kính băng tương tác — rê chuột để lau tan lớp băng"
          className="absolute inset-0 z-10 h-full w-full touch-none"
        />

        {/* Architectural Hairline Window Mullion Cross (subtle Japanese sliding window) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
        >
          <span className="absolute top-0 bottom-0 left-1/2 w-px bg-white/25" />
          <span className="absolute right-0 bottom-[28%] left-0 h-px bg-white/22" />
        </div>

        {/* Top-left subtle interaction badge */}
        <div className="pointer-events-none absolute top-4 left-4 z-30 inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#091422]/62 px-3.5 py-1 font-telemetry text-[9px] text-[#E6F2FF] backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9BD2FF]" />
          <span>
            {wipedPct < 45
              ? "RÊ CHUỘT LAU LỚP BĂNG TRÊN KÍNH"
              : `ĐÃ TAN BĂNG · ${wipedPct}%`}
          </span>
        </div>

        {/* Reset Frost Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            paintFrost();
          }}
          className="season-focus absolute top-4 right-4 z-30 rounded-full border border-white/30 bg-[#091422]/65 px-3 py-1 font-telemetry text-[8.5px] text-white/90 backdrop-blur-md transition-colors hover:bg-white hover:text-[#091422]"
        >
          Đóng băng lại
        </button>
      </div>

      {/* Clean Frameless Caption Hairline Below Window */}
      <div className="mt-3.5 flex items-center justify-between gap-4 border-t border-white/18 pt-3 font-telemetry text-[9.5px] text-[#D4ECFF]/85">
        <span>
          {code} · {label}
        </span>
        <WeatherLink
          href={href}
          targetSeason={seasonId}
          className="season-focus text-white transition-colors hover:text-[#9BD2FF]"
        >
          Mở hồ sơ Mùa Đông →
        </WeatherLink>
      </div>
    </div>
  );
}
