"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Tree } from "@/lib/ez-tree/tree";
import { withBasePath } from "@/lib/assetPath";

interface FourSeasonSakuraTreeProps {
  /** Continuous seasonal progress: 0 = Xuân, 1 = Hạ, 2 = Thu, 3 = Đông */
  progress: number;
  /** Signed scroll velocity boost to accelerate wind & particle burst */
  scrollBoost?: number;
  /** Click handler to jump smoothly to a season chapter */
  onSelectSeason?: (seasonIdx: number) => void;
}

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToCss(rgb: RGB, alpha = 1): string {
  const r = Math.round(rgb[0]);
  const g = Math.round(rgb[1]);
  const b = Math.round(rgb[2]);
  return alpha >= 0.999
    ? `rgb(${r},${g},${b})`
    : `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

export function sampleHexStops(
  stops: [string, string, string, string],
  progress: number,
  alpha = 1
): string {
  const clamped = Math.max(0, Math.min(3, progress));
  const idx = Math.min(2, Math.floor(clamped));
  const t = clamped - idx;
  const a = hexToRgb(stops[idx]);
  const b = hexToRgb(stops[idx + 1]);
  return rgbToCss(
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    alpha
  );
}

function sampleThreeColor(
  stops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color],
  progress: number,
  out: THREE.Color
): THREE.Color {
  const clamped = Math.max(0, Math.min(3, progress));
  const idx = Math.min(2, Math.floor(clamped));
  const t = clamped - idx;
  return out.copy(stops[idx]).lerp(stops[idx + 1], t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

const SEASON_PILLS = [
  { idx: 0, roman: "I", name: "Xuân", label: "Hoa Anh Đào Nở", temp: "18°C", accent: "#C25170" },
  { idx: 1, roman: "II", name: "Hạ", label: "Tán Lá Xanh Nắng", temp: "31°C", accent: "#0F8599" },
  { idx: 2, roman: "III", name: "Thu", label: "Phong Đỏ Hoàng Hôn", temp: "19°C", accent: "#BD4B24" },
  { idx: 3, roman: "IV", name: "Đông", label: "Cành Tuyết Bạc", temp: "-2°C", accent: "#3B6EA8" },
];

// Optimized Japanese Sakura Tree architecture preset for dgreenheck/ez-tree (silky 60fps on all GPUs)
const SAKURA_TREE_PRESET = {
  seed: 42198,
  type: "deciduous",
  bark: {
    type: "Bark004",
    tint: 0x6b4d47,
    flatShading: false,
    textured: true,
    textureScale: { x: 1, y: 6 },
  },
  branch: {
    levels: 3,
    angle: { 1: 58, 2: 52, 3: 44 },
    children: { 0: 5, 1: 4, 2: 3 },
    force: { direction: { x: 0.08, y: 0.68, z: 0 }, strength: 0.015 },
    gnarliness: { 0: 0.14, 1: 0.18, 2: 0.16, 3: 0.1 },
    length: { 0: 19.5, 1: 14.5, 2: 10.5, 3: 5.8 },
    radius: { 0: 1.6, 1: 0.74, 2: 0.64, 3: 0.56 },
    sections: { 0: 8, 1: 5, 2: 4, 3: 2 },
    segments: { 0: 6, 1: 5, 2: 4, 3: 3 },
    start: { 1: 0.44, 2: 0.22, 3: 0.2 },
    taper: { 0: 0.68, 1: 0.62, 2: 0.68, 3: 0.72 },
    twist: { 0: 0.14, 1: -0.18, 2: 0.12, 3: 0 },
  },
  leaves: {
    type: "sakura",
    billboard: "double",
    angle: 38,
    count: 10,
    start: 0.16,
    size: 5.4,
    sizeVariance: 0.6,
    tint: 0xffffff,
    alphaTest: 0.34,
    roundedNormals: true,
  },
  trellis: { enabled: false },
};

/** Build a soft circular glowing petal/snow sprite texture for 3D falling particles */
function createParticleSprite(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 30, 3, 32, 32, 28);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,245,248,0.88)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(32, 32, 24, 16, -0.35, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function FourSeasonSakuraTree({
  progress,
  scrollBoost = 0,
  onSelectSeason,
}: FourSeasonSakuraTreeProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);
  const boostRef = useRef(scrollBoost);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    boostRef.current = scrollBoost;
  }, [scrollBoost]);

  // Mount real 3D WebGL Procedural Cherry Blossom Tree powered by dgreenheck/ez-tree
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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(240, host.clientWidth || 400);
    const height = Math.max(280, host.clientHeight || 470);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 220);
    camera.position.set(0, 22.5, 58);
    camera.lookAt(0, 18.5, 0);

    // Dynamic 4-Season Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xffe6f0, 0x5c4650, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e8, 2.15);
    keyLight.position.set(-22, 36, 28);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb5d0, 1.15);
    rimLight.position.set(26, 22, -26);
    scene.add(rimLight);

    // Load optimized PBR Bark + Dual Foliage Textures (Sakura Blossom + Neutral Botanical Leaves)
    const loader = new THREE.TextureLoader();
    const barkColorTex = loader.load(withBasePath("/textures/tree/bark_color.jpg"));
    barkColorTex.colorSpace = THREE.SRGBColorSpace;
    barkColorTex.wrapS = barkColorTex.wrapT = THREE.RepeatWrapping;

    const barkNormalTex = loader.load(withBasePath("/textures/tree/bark_normal.jpg"));
    barkNormalTex.wrapS = barkNormalTex.wrapT = THREE.RepeatWrapping;

    const barkRoughTex = loader.load(withBasePath("/textures/tree/bark_roughness.jpg"));
    barkRoughTex.wrapS = barkRoughTex.wrapT = THREE.RepeatWrapping;

    const sakuraTex = loader.load(withBasePath("/textures/tree/sakura_blossom.png"));
    sakuraTex.colorSpace = THREE.SRGBColorSpace;

    const foliageTex = loader.load(withBasePath("/textures/tree/foliage_neutral.png"));
    foliageTex.colorSpace = THREE.SRGBColorSpace;

    // Build Procedural 3D Sakura Tree via vendored dgreenheck/ez-tree
    const treePivot = new THREE.Group();
    scene.add(treePivot);

    const ezTree = new Tree();
    ezTree.options.copy(SAKURA_TREE_PRESET);
    ezTree.options.bark.maps.color = barkColorTex;
    ezTree.options.bark.maps.normal = barkNormalTex;
    ezTree.options.bark.maps.roughness = barkRoughTex;
    ezTree.options.leaves.map = sakuraTex;
    ezTree.generate();

    // Single zero-overdraw foliage mesh: smoothly swaps Sakura Blossoms (Xuân) -> Neutral Leaves (Hạ/Thu/Đông)
    const foliageMat = ezTree.leavesMesh.material as THREE.MeshStandardMaterial;
    foliageMat.transparent = false;
    foliageMat.depthWrite = true;
    foliageMat.roughness = 0.84;
    foliageMat.emissive = new THREE.Color(0x702344);
    foliageMat.emissiveIntensity = 0.24;
    let usingSakuraMap = true;

    const barkMat = ezTree.branchesMesh.material as THREE.MeshStandardMaterial;
    barkMat.roughness = 0.92;
    barkMat.emissive = new THREE.Color(0x120a0a);
    barkMat.emissiveIntensity = 0.14;

    treePivot.add(ezTree);

    // Sculpted 3D Seasonal Island Mound beneath the Tree Roots
    const moundGeo = new THREE.SphereGeometry(13.5, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.45);
    moundGeo.scale(1.18, 0.32, 1.18);
    const moundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x88b88c),
      roughness: 0.95,
      metalness: 0,
    });
    const moundMesh = new THREE.Mesh(moundGeo, moundMat);
    moundMesh.position.y = -2.8;
    treePivot.add(moundMesh);

    // 180 real 3D orbiting & falling petals / sun-motes / autumn leaves / snowflakes
    const particleCount = reducedMotion ? 60 : 180;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount * 3);
    const pPhases = new Float32Array(particleCount);

    const resetParticle = (i: number, initial = false) => {
      const r = 3 + Math.random() * 16.5;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = initial ? 1 + Math.random() * 34 : 18 + Math.random() * 19;
      pPositions[i * 3 + 2] = Math.sin(theta) * r;
      pSpeeds[i * 3] = (Math.random() - 0.35) * 2.8;
      pSpeeds[i * 3 + 1] = 2.6 + Math.random() * 3.8;
      pSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      pPhases[i] = Math.random() * Math.PI * 2;
    };
    for (let i = 0; i < particleCount; i++) resetParticle(i, true);

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pSprite = createParticleSprite();
    const pMat = new THREE.PointsMaterial({
      map: pSprite,
      color: new THREE.Color(0xffbfd6),
      size: 1.85,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const particlePoints = new THREE.Points(pGeo, pMat);
    scene.add(particlePoints);

    // Pre-allocated seasonal Three.js color stops [Xuân, Hạ, Thu, Đông]
    const foliageStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0xffb4cf), // Xuân: Sakura Pink tint
      new THREE.Color(0x45bc68), // Hạ: Sunlit Emerald Green
      new THREE.Color(0xee6420), // Thu: Molten Maple Orange/Red
      new THREE.Color(0xf2f9ff), // Đông: Pure Frosted Snow-White
    ];
    const foliageEmissiveStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0x702344),
      new THREE.Color(0x1f5c2a),
      new THREE.Color(0x7a2408),
      new THREE.Color(0x5288be),
    ];
    const barkStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0x825f58),
      new THREE.Color(0x7c5f4c),
      new THREE.Color(0x784b3a),
      new THREE.Color(0x9fb5cb), // Frost-rimmed winter bark
    ];
    const moundStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0x9bc49e), // Spring moss
      new THREE.Color(0x4ca362), // Summer meadow
      new THREE.Color(0xc86b32), // Autumn fallen leaf hill
      new THREE.Color(0xe9f3fc), // Winter snow mound
    ];
    const particleStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0xffc2d8), // Sakura petals
      new THREE.Color(0xfff4a8), // Summer golden motes
      new THREE.Color(0xf06d24), // Autumn maple leaves
      new THREE.Color(0xf5faff), // Winter snowflakes
    ];
    const keyLightStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0xfff0f5),
      new THREE.Color(0xfff7d6),
      new THREE.Color(0xffbc78),
      new THREE.Color(0xcce4ff),
    ];
    const rimLightStops: [THREE.Color, THREE.Color, THREE.Color, THREE.Color] = [
      new THREE.Color(0xff9ec2),
      new THREE.Color(0x7be0ff),
      new THREE.Color(0xff7733),
      new THREE.Color(0x8ec5ff),
    ];

    const tmpColor = new THREE.Color();

    // Pointer hover parallax inside the arch window
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (Math.abs(nx) <= 1.2 && Math.abs(ny) <= 1.2) {
        pointerX = Math.max(-1, Math.min(1, nx));
        pointerY = Math.max(-1, Math.min(1, ny));
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(200, host.clientWidth);
      const h = Math.max(240, host.clientHeight);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(host);

    // Pause 3D rendering when tree portal is completely off-screen
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "200px" }
    );
    io.observe(host);

    const timer = new THREE.Timer();
    let rafId = 0;
    let smoothProgress = progressRef.current;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !isVisible) {
        timer.update();
        return;
      }

      timer.update();
      const dt = Math.min(0.05, timer.getDelta());
      const elapsed = timer.getElapsed();
      const targetP = Math.max(0, Math.min(3, progressRef.current));
      const diff = Math.abs(targetP - smoothProgress);
      const lerpRate = diff > 0.5 ? 16 : 11;
      smoothProgress += (targetP - smoothProgress) * Math.min(1, dt * lerpRate);
      if (Math.abs(targetP - smoothProgress) < 0.004) smoothProgress = targetP;
      const p = smoothProgress;
      const boost = Math.max(-2.5, Math.min(2.5, boostRef.current));

      // 1. Update ez-tree GPU Simplex Wind Shader
      ezTree.update(elapsed * (1 + Math.abs(boost) * 0.45));

      // 2. Smooth 3D rotation driven by scroll progress (Xuân -> Đông = ~230° scenic turn) + gentle breeze sway
      const targetRotY = p * 1.38 + (reducedMotion ? 0 : elapsed * 0.14) + pointerX * 0.22;
      treePivot.rotation.y += (targetRotY - treePivot.rotation.y) * Math.min(1, dt * 5);
      treePivot.rotation.z = Math.sin(elapsed * 0.9) * 0.015 + boost * 0.016;
      camera.position.y = lerp(22.5, 21.0, p / 3) - pointerY * 1.6;
      camera.lookAt(0, 18.2, 0);

      // 3. Swap Spring 5-Petal Sakura Blossoms -> Summer/Autumn/Winter Botanical Leaves + Physical Winter Shedding
      const shouldUseSakura = p < 0.52;
      if (shouldUseSakura !== usingSakuraMap) {
        usingSakuraMap = shouldUseSakura;
        foliageMat.map = shouldUseSakura ? sakuraTex : foliageTex;
        foliageMat.needsUpdate = true;
      }

      if (shouldUseSakura) {
        // Pure vibrant pink cherry blossom bouquet in Spring
        foliageMat.color.setHex(0xffffff).lerp(foliageStops[0], 0.25);
        foliageMat.emissive.copy(foliageEmissiveStops[0]);
      } else {
        sampleThreeColor(foliageStops, p, foliageMat.color);
        sampleThreeColor(foliageEmissiveStops, p, foliageMat.emissive);
      }

      // Physical Winter Leaf Shedding: ramp alphaTest up & slightly tighten scale so bare sculpted 3D branches emerge cleanly!
      const winterShed = smoothstep(2.05, 2.92, p);
      foliageMat.alphaTest = lerp(0.34, 0.85, winterShed);
      const leafScale = p <= 1 ? lerp(1.0, 1.06, p) : p <= 2 ? lerp(1.06, 0.96, p - 1) : lerp(0.96, 0.78, p - 2);
      ezTree.leavesMesh.scale.setScalar(leafScale);

      // 4. Bark, Ground Mound & Dynamic Studio Lights
      sampleThreeColor(barkStops, p, barkMat.color);
      barkMat.emissiveIntensity = lerp(0.14, 0.34, winterShed);
      sampleThreeColor(moundStops, p, moundMat.color);
      sampleThreeColor(keyLightStops, p, keyLight.color);
      sampleThreeColor(rimLightStops, p, rimLight.color);
      keyLight.position.x = lerp(-24, 24, p / 3);
      keyLight.position.y = p <= 1.5 ? lerp(28, 44, p / 1.5) : lerp(44, 24, (p - 1.5) / 1.5);
      hemiLight.color.copy(sampleThreeColor(keyLightStops, p, tmpColor));

      // 5. Update 3D Falling Petals / Summer Sun-Motes / Autumn Leaves / Winter Snowflakes
      sampleThreeColor(particleStops, p, pMat.color);
      const isSummerMotes = p > 0.65 && p < 1.55;
      pMat.size = isSummerMotes ? 1.55 : p > 2.35 ? 1.35 : 2.05;
      const posAttr = pGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const windPush = 1 + Math.abs(boost) * 1.4;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const swayX = Math.sin(elapsed * 1.35 + pPhases[i]) * 2.4;
        const swayZ = Math.cos(elapsed * 1.15 + pPhases[i]) * 2.0;

        if (isSummerMotes) {
          arr[i3] += (pSpeeds[i3] * 0.4 + swayX * 0.45) * dt;
          arr[i3 + 1] += pSpeeds[i3 + 1] * 0.42 * dt; // warm golden sun-motes rise gently
          arr[i3 + 2] += (pSpeeds[i3 + 2] * 0.4 + swayZ * 0.45) * dt;
          if (arr[i3 + 1] > 38) {
            resetParticle(i, false);
            arr[i3 + 1] = 2 + Math.random() * 14;
          }
        } else {
          arr[i3] += (pSpeeds[i3] + swayX + boost * 4.5) * dt;
          arr[i3 + 1] -= pSpeeds[i3 + 1] * windPush * (p > 2.35 ? 0.65 : 1.0) * dt;
          arr[i3 + 2] += (pSpeeds[i3 + 2] + swayZ) * dt;
          if (arr[i3 + 1] < -2.5) {
            resetParticle(i, false);
          }
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      io.disconnect();
      pGeo.dispose();
      pMat.dispose();
      pSprite.dispose();
      moundGeo.dispose();
      moundMat.dispose();
      barkColorTex.dispose();
      barkNormalTex.dispose();
      barkRoughTex.dispose();
      sakuraTex.dispose();
      foliageTex.dispose();
      ezTree.branchesMesh.geometry.dispose();
      ezTree.leavesMesh.geometry.dispose();
      barkMat.dispose();
      foliageMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Derived continuous values for sky backdrop, sun/moon orb & telemetry pill
  const clamped = Math.max(0, Math.min(3, progress));
  const activeIdx = Math.min(3, Math.round(clamped));
  const activeMeta = SEASON_PILLS[activeIdx];

  const skyTop = sampleHexStops(["#F8D7E5", "#4EAEE8", "#C8552E", "#0F1E34"], clamped);
  const skyMid = sampleHexStops(["#FDECF3", "#AEE0FB", "#F1A65E", "#284468"], clamped);
  const skyBot = sampleHexStops(["#FFF8FB", "#EFFAF0", "#FBE4C1", "#93B7DB"], clamped);

  const orbLeftPct = clamped <= 1 ? lerp(22, 48, clamped) : clamped <= 2 ? lerp(48, 76, clamped - 1) : lerp(76, 78, clamped - 2);
  const orbTopPct = clamped <= 1 ? lerp(24, 14, clamped) : clamped <= 2 ? lerp(14, 28, clamped - 1) : lerp(28, 17, clamped - 2);
  const orbColor = sampleHexStops(["#FFF3F7", "#FFF6B8", "#FFD17A", "#EDF6FF"], clamped);
  const orbGlow = sampleHexStops(["#F6A4C2", "#FFE066", "#F48A3B", "#8FC4F5"], clamped);
  const winterOpacity = smoothstep(2.15, 2.85, clamped);
  const isWinterMode = clamped > 2.45;

  const tempVal =
    clamped <= 1
      ? Math.round(lerp(18, 31, clamped))
      : clamped <= 2
      ? Math.round(lerp(31, 19, clamped - 1))
      : Math.round(lerp(19, -2, clamped - 2));

  return (
    <div className="relative flex w-full flex-col">
      {/* Arched Living 3D Sakura Botanical Window */}
      <div
        className="relative overflow-hidden rounded-t-[200px] rounded-b-2xl border p-2.5 shadow-[0_30px_76px_rgba(18,26,34,0.18)] transition-colors duration-500"
        style={{
          background: isWinterMode
            ? "rgba(224,238,252,0.55)"
            : "rgba(255,255,255,0.68)",
          borderColor: sampleHexStops(
            ["#E89FB9", "#5FBBE0", "#E3975C", "#78A4D6"],
            clamped,
            0.5
          ),
          backdropFilter: "blur(14px)",
        }}
      >
        <div
          className="relative aspect-[11/11.5] w-full overflow-hidden rounded-t-[192px] rounded-b-xl lg:max-h-[60vh]"
          style={{
            background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 58%, ${skyBot} 100%)`,
          }}
        >
          {/* Celestial Sun -> Sunset -> Winter Full Snow Moon Orb behind the 3D Tree */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
            style={{
              left: `${orbLeftPct}%`,
              top: `${orbTopPct}%`,
              width: "52px",
              height: "52px",
              backgroundColor: orbColor,
              boxShadow: `0 0 56px 22px ${orbGlow}`,
            }}
          />

          {/* Winter Twinkling Stars Overlay */}
          {winterOpacity > 0.05 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ opacity: winterOpacity }}
            >
              {[
                [18, 16], [30, 11], [44, 18], [62, 12], [82, 22],
                [24, 30], [72, 32], [86, 12], [54, 26], [14, 26],
              ].map(([lx, ty], i) => (
                <span
                  key={i}
                  className="absolute h-1 w-1 animate-pulse rounded-full bg-white"
                  style={{
                    left: `${lx}%`,
                    top: `${ty}%`,
                    animationDelay: `${i * 0.32}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* REAL 3D WebGL Procedural Cherry Blossom Tree (`dgreenheck/ez-tree`) */}
          <div
            ref={hostRef}
            className="relative z-10 h-full w-full"
            aria-label={`Cây Hoa Anh Đào 3D chuyển 4 mùa — hiện tại: ${activeMeta.name}`}
          />

          {/* Top Floating Atmospheric Readout */}
          <div className="pointer-events-none absolute top-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/45 bg-black/32 px-3.5 py-1 text-white backdrop-blur-md">
            <span
              className="h-2 w-2 rounded-full shadow-sm"
              style={{ backgroundColor: activeMeta.accent }}
            />
            <span className="font-telemetry text-[9.5px] tracking-[0.14em]">
              3D SAKURA · {activeMeta.name.toUpperCase()} · {tempVal}°C
            </span>
          </div>

          {/* Bottom Poetic Caption & Continuous 4-Season Spectrum Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/75 via-black/32 to-transparent px-5 pt-10 pb-4 text-white">
            <div className="flex items-end justify-between gap-3">
              <div>
                <span className="font-telemetry block text-[8.5px] tracking-[0.16em] text-white/80">
                  CÂY ANH ĐÀO 3D · CUỘN ĐỂ ĐỔI MÙA
                </span>
                <span className="font-display text-lg italic leading-tight">
                  {activeMeta.name} — {activeMeta.label}
                </span>
              </div>
              <span className="font-telemetry rounded-md border border-white/30 bg-white/14 px-2 py-0.5 text-[10px]">
                {Math.round((clamped / 3) * 100)}%
              </span>
            </div>

            <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full transition-[width] duration-150"
                style={{
                  width: `${Math.max(6, (clamped / 3) * 100)}%`,
                  background:
                    "linear-gradient(90deg, #F48FB1 0%, #4BC270 36%, #EE7C2B 70%, #9FD0FA 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Interactive Season Medallions */}
      <div className="mt-4 grid grid-cols-4 gap-2">
        {SEASON_PILLS.map((pill) => {
          const isActive = pill.idx === activeIdx;
          return (
            <button
              key={pill.idx}
              type="button"
              onClick={() => onSelectSeason?.(pill.idx)}
              className="season-focus group flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all duration-150"
              style={{
                backgroundColor: isActive ? pill.accent : "rgba(255,255,255,0.72)",
                borderColor: isActive ? pill.accent : "rgba(30,36,33,0.14)",
                color: isActive ? "#ffffff" : "#25302B",
                transform: isActive ? "translateY(-3px) scale(1.03)" : "translateY(0)",
                boxShadow: isActive ? `0 12px 26px ${pill.accent}44` : "none",
              }}
            >
              <span className="font-telemetry text-[8.5px] opacity-80">{pill.roman}</span>
              <span className="font-display mt-0.5 text-sm font-semibold">{pill.name}</span>
              <span className="font-telemetry mt-0.5 text-[8.5px] opacity-75">{pill.temp}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
