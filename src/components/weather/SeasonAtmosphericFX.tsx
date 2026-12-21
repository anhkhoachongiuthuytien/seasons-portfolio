"use client";

import { useEffect, useRef } from "react";
import { type SeasonId } from "@/data/seasons";

interface SeasonAtmosphericFXProps {
  seasonId: SeasonId;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  depth: number; // 0.4..1.4
  tone: number;
}

/**
 * Dedicated 60fps Signature Per-Season Atmospheric Canvas Engine:
 * - spring-rain:   Detailed notched pink sakura petals with 3D flutter + silver drizzle
 * - summer-clouds: Volumetric diagonal golden god-rays + warm rising sunlit dust motes
 * - summer-storm:  Heavy slanted rainstorm sheets + periodic distant sheet-lightning flash
 * - autumn-gold:   Swirling crimson/amber/gold maple leaves with brisk wind gusts
 * - autumn-mist:   Undulating silver-blue valley fog ribbons + sparse ochre leaves
 * - winter-snow:   3-depth parallax bokeh snowflakes + crystalline starlight glints
 * - aurora-night:  Flowing vertical emerald/teal/violet aurora borealis silk curtains + crisp stars
 * - dawn-rainbow:  Minimal fine golden-hour morning dust specks (serene, never noisy)
 */
export function SeasonAtmosphericFX({
  seasonId,
  className = "",
}: SeasonAtmosphericFXProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seasonRef = useRef<SeasonId>(seasonId);

  useEffect(() => {
    seasonRef.current = seasonId;
  }, [seasonId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const count = reduced ? 24 : 78;
    const particles: Particle[] = [];
    const r0 = canvas.getBoundingClientRect();
    const w0 = r0.width || 1440;
    const h0 = r0.height || 900;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: (Math.random() - 0.3) * 35,
        vy: 30 + Math.random() * 55,
        size: 4 + Math.random() * 7.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.4,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 1.6 + Math.random() * 2.2,
        swayPhase: Math.random() * Math.PI * 2,
        depth: 0.45 + Math.random() * 0.95,
        tone: i % 4,
      });
    }

    // Rain streaks pool for spring drizzle & summer storm
    const rainCount = reduced ? 30 : 120;
    const rainDrops = Array.from({ length: rainCount }, () => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      len: 16 + Math.random() * 28,
      spd: 520 + Math.random() * 440,
      alpha: 0.16 + Math.random() * 0.34,
    }));

    // Deterministic starfield for aurora-night
    const stars = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 173.7) % 100) / 100,
      y: ((i * 61.3) % 58) / 100,
      r: 0.7 + (i % 3) * 0.55,
      p: i * 0.85,
    }));

    let rafId = 0;
    let last = performance.now();

    const drawSakuraPetal = (s: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.88);
      ctx.bezierCurveTo(s * 0.95, s * 0.35, s * 0.86, -s * 0.65, s * 0.18, -s * 0.92);
      ctx.lineTo(0, -s * 0.58);
      ctx.lineTo(-s * 0.18, -s * 0.92);
      ctx.bezierCurveTo(-s * 0.86, -s * 0.65, -s * 0.95, s * 0.35, 0, s * 0.88);
      ctx.fill();
    };

    const drawMapleLeaf = (s: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.lineTo(s * 0.32, -s * 0.45);
      ctx.lineTo(s * 1.05, -s * 0.35);
      ctx.lineTo(s * 0.52, s * 0.12);
      ctx.lineTo(s * 0.72, s * 0.78);
      ctx.lineTo(0, s * 0.46);
      ctx.lineTo(-s * 0.72, s * 0.78);
      ctx.lineTo(-s * 0.52, s * 0.12);
      ctx.lineTo(-s * 1.05, -s * 0.35);
      ctx.lineTo(-s * 0.32, -s * 0.45);
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.001;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cur = seasonRef.current;

      ctx.clearRect(0, 0, w, h);

      // -------------------------------------------------------------------
      // 1. SPRING RAIN: Delicate diagonal drizzle + notched 3D sakura petals
      // -------------------------------------------------------------------
      if (cur === "spring-rain") {
        // Gentle silver drizzle streaks
        ctx.strokeStyle = "rgba(230, 240, 248, 0.34)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < Math.floor(rainCount * 0.48); i++) {
          const d = rainDrops[i];
          d.y += d.spd * 0.65 * dt;
          d.x -= d.spd * 0.14 * dt;
          if (d.y > h + 20) {
            d.y = -24;
            d.x = Math.random() * (w + 180);
          }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.2, d.y + d.len);
        }
        ctx.stroke();

        // Fluttering 3D pink sakura petals
        const petalColors = ["#FAD1E0", "#F59EBC", "#FFE8F0", "#E97BA3"];
        for (let i = 0; i < count; i++) {
          const p = particles[i];
          const wind = 36 + Math.sin(t * 0.9 + p.swayPhase) * 28;
          p.x += wind * p.depth * dt;
          p.y += p.vy * 0.72 * p.depth * dt;
          p.rot += p.vRot * dt;
          if (p.y > h + 24 || p.x > w + 32) {
            p.y = -18;
            p.x = Math.random() * w - 120;
          }
          const flip = 0.35 + 0.65 * Math.abs(Math.cos(t * p.flipSpeed + p.flipPhase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(flip, 1);
          ctx.globalAlpha = 0.55 + p.depth * 0.3;
          drawSakuraPetal(p.size * p.depth, petalColors[p.tone]);
          ctx.restore();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 2. SUMMER CLOUDS: Volumetric golden god-rays + rising warm sun-motes
      // -------------------------------------------------------------------
      if (cur === "summer-clouds") {
        // Diagonal volumetric golden sunbeams from top-left sky
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const pulse = 0.06 + 0.045 * Math.sin(t * 0.75 + i * 1.4);
          const xStart = w * (0.12 + i * 0.21) + Math.sin(t * 0.3 + i) * 30;
          const beamW = 90 + i * 35;
          const grad = ctx.createLinearGradient(xStart, 0, xStart + 260, h * 0.85);
          grad.addColorStop(0, `rgba(255, 241, 194, ${(pulse * 1.5).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(255, 232, 165, ${pulse.toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 241, 194, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(xStart, 0);
          ctx.lineTo(xStart + beamW, 0);
          ctx.lineTo(xStart + beamW + 320, h);
          ctx.lineTo(xStart + 220, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Warm golden sunlit motes drifting gently upward
        for (let i = 0; i < Math.floor(count * 0.75); i++) {
          const p = particles[i];
          p.y -= p.vy * 0.32 * p.depth * dt;
          p.x += Math.sin(t * 0.9 + p.swayPhase) * 18 * dt;
          if (p.y < -16) {
            p.y = h + 16;
            p.x = Math.random() * w;
          }
          const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + p.flipPhase);
          const rad = p.size * 0.52 * p.depth;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.2);
          grad.addColorStop(0, "rgba(255, 248, 210, 0.9)");
          grad.addColorStop(1, "rgba(255, 232, 150, 0)");
          ctx.save();
          ctx.globalAlpha = twinkle * 0.75;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 3. SUMMER STORM: Slanted heavy rainstorm + distant sheet-lightning
      // -------------------------------------------------------------------
      if (cur === "summer-storm") {
        // Subtle distant sheet lightning pulse every ~5.8s
        const cycle = t % 5.8;
        const flash =
          cycle < 0.14
            ? Math.sin((cycle / 0.14) * Math.PI) * 0.22
            : cycle > 0.22 && cycle < 0.34
            ? Math.sin(((cycle - 0.22) / 0.12) * Math.PI) * 0.14
            : 0;
        if (flash > 0.005) {
          const lg = ctx.createRadialGradient(w * 0.68, h * 0.18, 10, w * 0.68, h * 0.18, w * 0.55);
          lg.addColorStop(0, `rgba(210, 235, 255, ${flash.toFixed(3)})`);
          lg.addColorStop(1, "rgba(140, 195, 240, 0)");
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, w, h);
        }

        // Fast slanted heavy rain sheets
        ctx.lineWidth = 1.25;
        for (let i = 0; i < rainCount; i++) {
          const d = rainDrops[i];
          d.y += d.spd * 1.45 * dt;
          d.x -= d.spd * 0.42 * dt;
          if (d.y > h + 30 || d.x < -40) {
            d.y = -32;
            d.x = Math.random() * (w + 340);
          }
          ctx.strokeStyle = `rgba(204, 228, 246, ${d.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.38, d.y + d.len * 1.35);
          ctx.stroke();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 4. AUTUMN GOLD: Swirling crimson, burnt-orange & gold maple leaves
      // -------------------------------------------------------------------
      if (cur === "autumn-gold") {
        const leafColors = ["#D13B22", "#E87A24", "#F2B43A", "#A82A1A"];
        for (let i = 0; i < Math.floor(count * 0.72); i++) {
          const p = particles[i];
          const gust = 62 + Math.sin(t * 1.25 + p.swayPhase) * 44;
          p.x += gust * p.depth * dt;
          p.y += (p.vy * 0.85 + Math.cos(t * 1.6 + p.swayPhase) * 18) * p.depth * dt;
          p.rot += p.vRot * 1.35 * dt;
          if (p.y > h + 28 || p.x > w + 40) {
            p.y = -24;
            p.x = Math.random() * w - 180;
          }
          const flip = 0.3 + 0.7 * Math.abs(Math.cos(t * p.flipSpeed + p.flipPhase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(flip, 1);
          ctx.globalAlpha = 0.6 + p.depth * 0.32;
          drawMapleLeaf(p.size * 1.05 * p.depth, leafColors[p.tone]);
          ctx.restore();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 5. AUTUMN MIST: Layered silver valley mist ribbons + sparse leaves
      // -------------------------------------------------------------------
      if (cur === "autumn-mist") {
        for (let i = 0; i < 4; i++) {
          const mx = ((t * (14 + i * 6) + i * 380) % (w + 680)) - 340;
          const my = h * (0.48 + i * 0.13);
          const mg = ctx.createRadialGradient(mx, my, 20, mx, my, 340);
          mg.addColorStop(0, "rgba(228, 238, 245, 0.22)");
          mg.addColorStop(1, "rgba(228, 238, 245, 0)");
          ctx.fillStyle = mg;
          ctx.fillRect(0, my - 260, w, 520);
        }
        for (let i = 0; i < 18; i++) {
          const p = particles[i];
          p.x += 22 * p.depth * dt;
          p.y += p.vy * 0.45 * p.depth * dt;
          p.rot += p.vRot * 0.7 * dt;
          if (p.y > h + 20 || p.x > w + 30) {
            p.y = -18;
            p.x = Math.random() * w - 100;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = 0.45;
          drawMapleLeaf(p.size * 0.85, "#C97D42");
          ctx.restore();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 6. WINTER SNOW: 3-depth parallax bokeh & crystal snowflakes
      // -------------------------------------------------------------------
      if (cur === "winter-snow") {
        for (let i = 0; i < count; i++) {
          const p = particles[i];
          const sway = Math.sin(t * 1.1 + p.swayPhase) * 24 * p.depth;
          p.x += (sway - 12 * p.depth) * dt;
          p.y += p.vy * 0.62 * p.depth * dt;
          if (p.y > h + 18) {
            p.y = -18;
            p.x = Math.random() * w;
          }
          if (p.x < -20) p.x = w + 18;
          if (p.x > w + 20) p.x = -18;

          const r = p.size * 0.44 * p.depth;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.0);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
          grad.addColorStop(0.5, "rgba(220, 240, 255, 0.55)");
          grad.addColorStop(1, "rgba(220, 240, 255, 0)");
          ctx.save();
          ctx.globalAlpha = 0.48 + p.depth * 0.38;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 7. AURORA NIGHT: Flowing emerald/teal/violet aurora silk + crisp stars
      // -------------------------------------------------------------------
      if (cur === "aurora-night") {
        // Twinkling arctic stars
        for (const s of stars) {
          const tw = 0.35 + 0.65 * Math.sin(t * 2.1 + s.p);
          ctx.fillStyle = `rgba(235, 250, 255, ${(tw * 0.8).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing vertical aurora curtains across upper sky
        const ribbonColors = [
          "rgba(58, 226, 178, 0.16)",
          "rgba(72, 198, 238, 0.14)",
          "rgba(154, 128, 245, 0.11)",
        ];
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          ctx.save();
          for (let x = 0; x < w; x += 28) {
            const waveY =
              h * (0.14 + rIdx * 0.06) +
              Math.sin(x * 0.0045 + t * (0.45 + rIdx * 0.12) + rIdx) * 46;
            const curtainH = 140 + Math.sin(x * 0.008 - t * 0.6 + rIdx) * 52;
            const grad = ctx.createLinearGradient(x, waveY, x, waveY + curtainH);
            grad.addColorStop(0, "rgba(58,226,178,0)");
            grad.addColorStop(0.35, ribbonColors[rIdx]);
            grad.addColorStop(1, "rgba(58,226,178,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(x, waveY, 32, curtainH);
          }
          ctx.restore();
        }

        // Sparse slow diamond snow dust
        for (let i = 0; i < 34; i++) {
          const p = particles[i];
          p.y += p.vy * 0.35 * dt;
          p.x += Math.sin(t + p.swayPhase) * 10 * dt;
          if (p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
          ctx.fillStyle = "rgba(218, 248, 242, 0.68)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 * p.depth, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      // -------------------------------------------------------------------
      // 8. DAWN RAINBOW: Ultra-delicate fine golden-hour morning air specks
      // -------------------------------------------------------------------
      for (let i = 0; i < 28; i++) {
        const p = particles[i];
        p.y -= p.vy * 0.2 * dt;
        p.x += (10 + Math.sin(t * 0.8 + p.swayPhase) * 10) * dt;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x > w + 12) p.x = -12;
        const tw = 0.35 + 0.65 * Math.sin(t * 1.8 + p.flipPhase);
        ctx.fillStyle = `rgba(255, 242, 206, ${(tw * 0.62).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4 + p.depth * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-20 h-full w-full ${className}`}
    />
  );
}
