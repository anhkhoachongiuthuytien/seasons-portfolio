"use client";

import { useEffect, useRef } from "react";
import { type SeasonId } from "@/data/seasons";
import { scrollMotion } from "@/lib/scrollMotion";

interface SeasonAtmosphericFXProps {
  seasonId: SeasonId;
  className?: string;
  interactive?: boolean;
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
  depth: number; // 0.45..1.4
  tone: number;
  extraVx: number;
  extraVy: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
  tone: number;
  kind: "sakura" | "sun" | "maple" | "crystal";
}

/**
 * Dedicated 60fps Signature Per-Season Atmospheric Canvas Engine:
 * - spring-rain:   3D tumbling notched sakura petals + silver drizzle + soft cherry bokeh + cursor breeze & click sakura bloom
 * - summer-clouds: Volumetric cursor-tilting golden god-rays + Makoto Shinkai hexagonal lens flare + warm rising sun-motes
 * - summer-storm:  Heavy slanted rainstorm sheets + periodic distant sheet-lightning flash
 * - autumn-gold:   Swirling crimson/amber/gold maple leaves with cursor wind-vortex + golden-hour dusk embers
 * - autumn-mist:   Undulating silver-blue valley fog ribbons + sparse ochre leaves
 * - winter-snow:   3-depth parallax bokeh snowflakes + rotating 6-pointed crystalline ice stars + cursor swirl
 * - aurora-night:  Flowing vertical emerald/teal/violet aurora borealis silk curtains + crisp stars
 * - dawn-rainbow:  Minimal fine golden-hour morning dust specks (serene, never noisy)
 */
export function SeasonAtmosphericFX({
  seasonId,
  className = "",
  interactive = true,
}: SeasonAtmosphericFXProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seasonRef = useRef<SeasonId>(seasonId);
  const interactiveRef = useRef<boolean>(interactive);

  useEffect(() => {
    seasonRef.current = seasonId;
  }, [seasonId]);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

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

    const count = reduced ? 24 : 84;
    const particles: Particle[] = [];
    const bursts: BurstParticle[] = [];
    const r0 = canvas.getBoundingClientRect();
    const w0 = r0.width || 1440;
    const h0 = r0.height || 900;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w0,
        y: Math.random() * h0,
        vx: (Math.random() - 0.3) * 35,
        vy: 30 + Math.random() * 55,
        size: 4 + Math.random() * 7.8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.4,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 1.6 + Math.random() * 2.2,
        swayPhase: Math.random() * Math.PI * 2,
        depth: 0.45 + Math.random() * 0.95,
        tone: i % 4,
        extraVx: 0,
        extraVy: 0,
      });
    }

    // Rain streaks pool for spring drizzle & summer storm
    const rainCount = reduced ? 30 : 124;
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

    // Soft ambient bokeh orbs for spring & autumn glow
    const bokehOrbs = Array.from({ length: 12 }, (_, i) => ({
      x: ((i * 97.3 + 17) % 100) / 100,
      y: ((i * 43.1 + 11) % 85) / 100,
      r: 22 + (i % 4) * 16,
      phase: i * 1.15,
    }));

    // Cursor tracking for wind-wake physics & lens flare
    const mouse = {
      x: w0 * 0.5,
      y: h0 * 0.45,
      smoothX: w0 * 0.5,
      smoothY: h0 * 0.45,
      vx: 0,
      vy: 0,
      active: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current || reduced) return;
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (mouse.active) {
        mouse.vx = Math.max(-42, Math.min(42, nx - mouse.x));
        mouse.vy = Math.max(-42, Math.min(42, ny - mouse.y));
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactiveRef.current || reduced) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, nav")) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return;

      const cur = seasonRef.current;
      let kind: BurstParticle["kind"] = "sakura";
      if (cur === "summer-clouds" || cur === "dawn-rainbow") kind = "sun";
      else if (cur === "autumn-gold" || cur === "autumn-mist") kind = "maple";
      else if (cur === "winter-snow" || cur === "aurora-night") kind = "crystal";

      const spawnCount = kind === "sun" ? 12 : 14;
      for (let i = 0; i < spawnCount; i++) {
        const angle = (Math.PI * 2 * i) / spawnCount + (Math.random() - 0.5) * 0.35;
        const speed = 55 + Math.random() * 110;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === "sun" ? 28 : 14),
          size: kind === "sun" ? 3 + Math.random() * 4 : 5.5 + Math.random() * 5.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5.5,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.75,
          tone: i % 4,
          kind,
        });
      }
      if (bursts.length > 72) {
        bursts.splice(0, bursts.length - 72);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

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

    const drawIceCrystal = (s: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.9, s * 0.12);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        const a = (Math.PI / 3) * arm;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cosA * s, sinA * s);
        const bx = cosA * s * 0.58;
        const by = sinA * s * 0.58;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * s * 0.32, by + Math.sin(a + 0.65) * s * 0.32);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * s * 0.32, by + Math.sin(a - 0.65) * s * 0.32);
      }
      ctx.stroke();
    };

    const drawHexagon = (cx: number, cy: number, r: number, fill: string, stroke?: string) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const applyCursorForce = (p: Particle, radius: number, strength: number, dt: number) => {
      if (!interactiveRef.current || !mouse.active || reduced) {
        p.extraVx *= Math.pow(0.08, dt);
        p.extraVy *= Math.pow(0.08, dt);
        return;
      }
      const dx = p.x - mouse.smoothX;
      const dy = p.y - mouse.smoothY;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius && distSq > 4) {
        const dist = Math.sqrt(distSq);
        const influence = (1 - dist / radius) * strength * p.depth;
        p.extraVx += (mouse.vx * 11 + (dx / dist) * 48) * influence * dt;
        p.extraVy += (mouse.vy * 11 + (dy / dist) * 32) * influence * dt;
      }
      // Smooth aerodynamic damping
      const damp = Math.pow(0.14, dt);
      p.extraVx *= damp;
      p.extraVy *= damp;
      p.x += p.extraVx * dt;
      p.y += p.extraVy * dt;
    };

    const renderBursts = (dt: number) => {
      const petalColors = ["#FAD1E0", "#F59EBC", "#FFE8F0", "#E97BA3"];
      const leafColors = ["#D13B22", "#E87A24", "#F2B43A", "#A82A1A"];

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        const progress = b.life / b.maxLife;
        const alpha = Math.sin(Math.min(1, progress * 5) * (Math.PI / 2)) * (1 - progress);
        const drag = Math.pow(0.24, dt);
        b.vx *= drag;
        b.vy = b.vy * drag + (b.kind === "sun" ? -18 : 34) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vRot * dt;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.max(0, alpha * 0.92);

        if (b.kind === "sakura") {
          const flip = 0.4 + 0.6 * Math.abs(Math.cos(b.life * 5.2 + b.tone));
          ctx.scale(flip, 1);
          drawSakuraPetal(b.size, petalColors[b.tone]);
        } else if (b.kind === "maple") {
          const flip = 0.35 + 0.65 * Math.abs(Math.cos(b.life * 4.5 + b.tone));
          ctx.scale(flip, 1);
          drawMapleLeaf(b.size, leafColors[b.tone]);
        } else if (b.kind === "crystal") {
          drawIceCrystal(b.size * 0.95, "rgba(224, 242, 255, 0.92)");
        } else {
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, b.size * 2.4);
          g.addColorStop(0, "rgba(255, 248, 210, 0.95)");
          g.addColorStop(1, "rgba(255, 224, 130, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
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

      // Physical wind & vertical lift driven by Lenis scroll velocity + card-flip wind impulses!
      const scrollWindX = Math.max(
        -220,
        Math.min(220, scrollMotion.velocity * 4.8 + scrollMotion.impulseWind * 58)
      );
      const scrollLiftY = Math.max(-140, Math.min(140, -scrollMotion.velocity * 3.2));

      // Smooth cursor interpolation & velocity decay
      mouse.smoothX += (mouse.x - mouse.smoothX) * Math.min(1, dt * 10);
      mouse.smoothY += (mouse.y - mouse.smoothY) * Math.min(1, dt * 10);
      mouse.vx *= Math.pow(0.04, dt);
      mouse.vy *= Math.pow(0.04, dt);

      ctx.clearRect(0, 0, w, h);

      // -------------------------------------------------------------------
      // 1. SPRING RAIN: Soft cherry bokeh + diagonal drizzle + 3D sakura petals
      // -------------------------------------------------------------------
      if (cur === "spring-rain") {
        // Dreamy floating soft sakura light bokeh orbs
        for (const orb of bokehOrbs) {
          const ox = orb.x * w + Math.sin(t * 0.35 + orb.phase) * 28;
          const oy = orb.y * h + Math.cos(t * 0.28 + orb.phase) * 18;
          const pulse = 0.05 + 0.04 * Math.sin(t * 0.9 + orb.phase);
          const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r);
          g.addColorStop(0, `rgba(255, 224, 236, ${pulse.toFixed(3)})`);
          g.addColorStop(1, "rgba(255, 224, 236, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, orb.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Gentle silver drizzle streaks
        ctx.strokeStyle = "rgba(232, 242, 250, 0.32)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < Math.floor(rainCount * 0.45); i++) {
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

        // Fluttering 3D pink sakura petals reacting to cursor breeze + scroll wind!
        const petalColors = ["#FAD1E0", "#F59EBC", "#FFE8F0", "#E97BA3"];
        for (let i = 0; i < count; i++) {
          const p = particles[i];
          const wind = 36 + Math.sin(t * 0.9 + p.swayPhase) * 28 + scrollWindX * 0.65;
          p.x += wind * p.depth * dt;
          p.y += (p.vy * 0.72 + scrollLiftY * 0.45) * p.depth * dt;
          p.rot += (p.vRot + p.extraVx * 0.015 + scrollWindX * 0.008) * dt;
          applyCursorForce(p, 190, 2.6, dt);

          if (p.y > h + 24 || p.x > w + 42) {
            p.y = -18;
            p.x = Math.random() * w - 120;
            p.extraVx = 0;
            p.extraVy = 0;
          } else if (p.y < -28) {
            p.y = h + 16;
            p.x = Math.random() * w;
          } else if (p.x < -46) {
            p.x = w + 28;
          }
          const flip = 0.35 + 0.65 * Math.abs(Math.cos(t * p.flipSpeed + p.flipPhase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(flip, 1);
          ctx.globalAlpha = 0.56 + p.depth * 0.32;
          drawSakuraPetal(p.size * p.depth, petalColors[p.tone]);
          ctx.restore();
        }
        renderBursts(dt);
        return;
      }

      // -------------------------------------------------------------------
      // 2. SUMMER CLOUDS: Volumetric god-rays + Makoto Shinkai lens flare + sun-motes
      // -------------------------------------------------------------------
      if (cur === "summer-clouds") {
        const cursorShift = ((mouse.smoothX / Math.max(1, w)) - 0.5) * 90;

        // Diagonal volumetric golden sunbeams gently tilting with cursor
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const pulse = 0.065 + 0.045 * Math.sin(t * 0.75 + i * 1.4);
          const xStart = w * (0.1 + i * 0.22) + Math.sin(t * 0.3 + i) * 28 + cursorShift * 0.35;
          const beamW = 92 + i * 36;
          const grad = ctx.createLinearGradient(xStart, 0, xStart + 260, h * 0.88);
          grad.addColorStop(0, `rgba(255, 244, 200, ${(pulse * 1.55).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(255, 232, 165, ${pulse.toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 241, 194, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(xStart, 0);
          ctx.lineTo(xStart + beamW, 0);
          ctx.lineTo(xStart + beamW + 320 + cursorShift * 0.55, h);
          ctx.lineTo(xStart + 220 + cursorShift * 0.55, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Subtle Makoto Shinkai hexagonal prismatic lens-flare along sun-to-cursor axis
        if (!reduced) {
          const sunX = w * 0.18;
          const sunY = h * 0.14;
          const axisX = mouse.smoothX - sunX;
          const axisY = mouse.smoothY - sunY;
          const flareStops = [
            { f: 0.32, r: 24, c: "rgba(255, 242, 196, 0.08)", s: "rgba(255, 245, 210, 0.18)" },
            { f: 0.54, r: 14, c: "rgba(164, 224, 255, 0.09)", s: "rgba(186, 234, 255, 0.2)" },
            { f: 0.78, r: 34, c: "rgba(255, 220, 155, 0.06)", s: "rgba(255, 230, 180, 0.14)" },
            { f: 1.12, r: 18, c: "rgba(255, 198, 175, 0.07)", s: "rgba(255, 214, 194, 0.15)" },
          ];
          ctx.save();
          for (const fs of flareStops) {
            drawHexagon(sunX + axisX * fs.f, sunY + axisY * fs.f, fs.r, fs.c, fs.s);
          }
          ctx.restore();
        }

        // Warm golden sunlit motes drifting gently upward
        for (let i = 0; i < Math.floor(count * 0.78); i++) {
          const p = particles[i];
          p.y -= p.vy * 0.32 * p.depth * dt;
          p.x += Math.sin(t * 0.9 + p.swayPhase) * 18 * dt;
          applyCursorForce(p, 160, 1.5, dt);

          if (p.y < -16) {
            p.y = h + 16;
            p.x = Math.random() * w;
          }
          const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + p.flipPhase);
          const rad = p.size * 0.52 * p.depth;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.2);
          grad.addColorStop(0, "rgba(255, 248, 210, 0.92)");
          grad.addColorStop(1, "rgba(255, 232, 150, 0)");
          ctx.save();
          ctx.globalAlpha = twinkle * 0.78;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        renderBursts(dt);
        return;
      }

      // -------------------------------------------------------------------
      // 3. SUMMER STORM: Slanted heavy rainstorm + distant sheet-lightning
      // -------------------------------------------------------------------
      if (cur === "summer-storm") {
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
      // 4. AUTUMN GOLD: Swirling crimson/amber maple leaves + dusk embers
      // -------------------------------------------------------------------
      if (cur === "autumn-gold") {
        // Warm amber dusk light orbs
        for (let i = 0; i < 8; i++) {
          const orb = bokehOrbs[i];
          const ox = orb.x * w + Math.cos(t * 0.32 + orb.phase) * 32;
          const oy = orb.y * h + Math.sin(t * 0.26 + orb.phase) * 20;
          const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r * 1.15);
          g.addColorStop(0, "rgba(255, 178, 96, 0.08)");
          g.addColorStop(1, "rgba(255, 148, 66, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, orb.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        const leafColors = ["#D13B22", "#E87A24", "#F2B43A", "#A82A1A"];
        for (let i = 0; i < Math.floor(count * 0.75); i++) {
          const p = particles[i];
          const gust = 62 + Math.sin(t * 1.25 + p.swayPhase) * 44 + scrollWindX * 0.82;
          p.x += gust * p.depth * dt;
          p.y += (p.vy * 0.85 + Math.cos(t * 1.6 + p.swayPhase) * 18 + scrollLiftY * 0.5) * p.depth * dt;
          p.rot += (p.vRot * 1.35 + p.extraVx * 0.02 + scrollWindX * 0.01) * dt;
          applyCursorForce(p, 210, 3.0, dt);

          if (p.y > h + 28 || p.x > w + 46) {
            p.y = -24;
            p.x = Math.random() * w - 180;
            p.extraVx = 0;
            p.extraVy = 0;
          } else if (p.y < -30) {
            p.y = h + 18;
          } else if (p.x < -52) {
            p.x = w + 32;
          }
          const flip = 0.3 + 0.7 * Math.abs(Math.cos(t * p.flipSpeed + p.flipPhase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(flip, 1);
          ctx.globalAlpha = 0.62 + p.depth * 0.32;
          drawMapleLeaf(p.size * 1.08 * p.depth, leafColors[p.tone]);
          ctx.restore();
        }
        renderBursts(dt);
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
        renderBursts(dt);
        return;
      }

      // -------------------------------------------------------------------
      // 6. WINTER SNOW: 3-depth parallax bokeh + crystalline 6-pointed ice stars
      // -------------------------------------------------------------------
      if (cur === "winter-snow") {
        for (let i = 0; i < count; i++) {
          const p = particles[i];
          const sway = Math.sin(t * 1.1 + p.swayPhase) * 24 * p.depth;
          p.x += (sway - 12 * p.depth + scrollWindX * 0.55 * p.depth) * dt;
          p.y += (p.vy * 0.62 + scrollLiftY * 0.42) * p.depth * dt;
          p.rot += p.vRot * 0.45 * dt;
          applyCursorForce(p, 175, 2.2, dt);

          if (p.y > h + 18) {
            p.y = -18;
            p.x = Math.random() * w;
            p.extraVx = 0;
            p.extraVy = 0;
          } else if (p.y < -22) {
            p.y = h + 14;
          }
          if (p.x < -20) p.x = w + 18;
          if (p.x > w + 20) p.x = -18;

          // Every 6th foreground flake renders as a crisp rotating 6-pointed crystal star
          if (i % 6 === 0 && p.depth > 0.85) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            const glint = 0.55 + 0.45 * Math.sin(t * 2.8 + p.flipPhase);
            ctx.globalAlpha = glint * 0.78;
            drawIceCrystal(p.size * 0.88 * p.depth, "rgba(235, 247, 255, 0.95)");
            ctx.restore();
            continue;
          }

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
        renderBursts(dt);
        return;
      }

      // -------------------------------------------------------------------
      // 7. AURORA NIGHT: Flowing emerald/teal/violet aurora silk + crisp stars
      // -------------------------------------------------------------------
      if (cur === "aurora-night") {
        for (const s of stars) {
          const tw = 0.35 + 0.65 * Math.sin(t * 2.1 + s.p);
          ctx.fillStyle = `rgba(235, 250, 255, ${(tw * 0.8).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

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
        renderBursts(dt);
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
      renderBursts(dt);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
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
