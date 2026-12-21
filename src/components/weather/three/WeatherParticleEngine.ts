import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SEASON_THEMES, type SeasonId } from "@/data/seasons";
import { withBasePath } from "@/lib/assetPath";

/* ============================================================================
 * 1. GPU RAIN STREAKS (Adapted from CK42BB/procedural-weather-threejs rain.vert/frag)
 * ============================================================================ */
const RAIN_VERTEX = /* glsl */ `
  attribute vec2 aRandom;
  attribute float aIsBottom;

  uniform float uTime;
  uniform float uIntensity;
  uniform float uWindX;
  uniform float uDropLength;

  varying float vAlpha;

  void main() {
    float seed = aRandom.x;
    float phase = aRandom.y;
    vec3 pos = position;

    float fallSpeed = 11.5 * (0.8 + seed * 0.45);
    float t = uTime + phase * 10.0;
    float h = 16.0;
    pos.y = mod(pos.y - fallSpeed * t + h * 0.5, h) - h * 0.5;

    float fallProgress = 1.0 - (pos.y + h * 0.5) / h;
    pos.x = mod(pos.x + uWindX * fallProgress * 2.2 + 12.0, 24.0) - 12.0;

    if (aIsBottom > 0.5) {
      pos.y -= uDropLength * (1.0 + abs(uWindX) * 0.25);
      pos.x -= uWindX * 0.14;
    }

    vAlpha = step(seed, uIntensity) * 0.42;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RAIN_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    if (vAlpha < 0.01 || uOpacity < 0.01) discard;
    gl_FragColor = vec4(uColor, vAlpha * uOpacity);
  }
`;

/* ============================================================================
 * 2. GPU SNOW / SAKURA PETALS / AUTUMN LEAVES (Figure-8 Flutter & Tumble)
 * Adapted from CK42BB/procedural-weather-threejs + SnowSystemThreeJS + falling-leaves
 * ============================================================================ */
const FLUTTER_VERTEX = /* glsl */ `
  attribute vec3 aSeed; // seed, phase, size

  uniform float uTime;
  uniform float uIntensity;
  uniform float uWindX;
  uniform float uFallSpeed;
  uniform float uFlutterAmp;
  uniform float uPointSize;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vPhase;
  varying float vSize;

  void main() {
    float seed = aSeed.x;
    float phase = aSeed.y;
    float sizeVar = aSeed.z;

    vec3 pos = position;
    float t = uTime + phase * 12.0;
    float h = 15.0;

    pos.y = mod(pos.y - uFallSpeed * (0.65 + seed * 0.7) * t + h * 0.5, h) - h * 0.5;
    float flutterX = sin(t * (1.3 + seed * 1.6) + phase) * uFlutterAmp;
    float flutterZ = cos(t * (0.9 + seed * 1.2) + phase * 1.7) * uFlutterAmp * 0.6;
    pos.x = mod(pos.x + flutterX + uWindX * t * 0.85 + 12.0, 24.0) - 12.0;
    pos.z += flutterZ;

    vAlpha = step(seed, uIntensity) * 0.88;
    vPhase = t * 2.1 + phase * 6.283;
    vSize = sizeVar;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(uPointSize * sizeVar * (9.5 / max(2.2, -mvPos.z)) * uPixelRatio, 2.0, 26.0);
  }
`;

const SNOW_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSize;
  void main() {
    if (vAlpha < 0.01 || uOpacity < 0.01) discard;
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.14, d);
    float sparkle = max(sin(d * 20.0 + vSize * 12.0) * 0.2, 0.0);
    gl_FragColor = vec4(vec3(0.95, 0.98, 1.0) + sparkle, soft * vAlpha * uOpacity);
  }
`;

const PETAL_LEAF_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vPhase;
  varying float vSize;

  void main() {
    if (vAlpha < 0.01 || uOpacity < 0.01) discard;
    vec2 p = gl_PointCoord - 0.5;
    float cs = cos(vPhase);
    float sn = sin(vPhase);
    p = mat2(cs, -sn, sn, cs) * p;
    // Organic elliptical petal / leaf silhouette with slight flutter squash
    float squash = 0.55 + 0.45 * abs(sin(vPhase * 0.7));
    vec2 ep = vec2(p.x * 1.45, p.y / max(0.35, squash));
    float d = length(ep);
    if (d > 0.48) discard;
    float edge = smoothstep(0.48, 0.26, d);
    vec3 col = mix(uColorA, uColorB, clamp(p.y + 0.5 + vSize * 0.2, 0.0, 1.0));
    gl_FragColor = vec4(col, edge * vAlpha * uOpacity);
  }
`;

/* ============================================================================
 * 3. GPU AURORA BOREALIS CURTAIN (From CK42BB/procedural-weather-threejs aurora.vert/frag)
 * ============================================================================ */
const AURORA_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vIntensity;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.45 + uTime * 0.55) * 0.75;
    float w2 = sin(pos.x * 0.95 + uTime * 0.95) * 0.32;
    float w3 = cos(pos.x * 0.65 + uTime * 0.35) * 0.48;
    pos.y += w1 + w2;
    pos.z += w3 + sin(pos.x * 1.4 + uTime * 1.5) * 0.2 * uv.y;

    vIntensity = smoothstep(0.0, 0.32, uv.y) * smoothstep(1.0, 0.58, uv.y);
    vIntensity *= 0.55 + 0.45 * sin(pos.x * 0.5 + uTime * 0.4);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vIntensity;

  void main() {
    if (uOpacity < 0.01) discard;
    vec3 c1 = vec3(0.24, 0.90, 0.72); // Emerald-teal
    vec3 c2 = vec3(0.18, 0.68, 0.88); // Arctic cyan
    vec3 c3 = vec3(0.46, 0.95, 0.82); // Pale mint
    vec3 col = vUv.y < 0.5
      ? mix(c2, c1, vUv.y * 2.0)
      : mix(c1, c3, (vUv.y - 0.5) * 2.0);

    float stripes = 0.82 + 0.18 * sin(vUv.x * 26.0);
    float alpha = vIntensity * stripes * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(col * 1.25, alpha * 0.58 * uOpacity);
  }
`;

/* ============================================================================
 * 4. VOLUMETRIC DRIFTING MIST / FOG (From CK42BB/procedural-weather-threejs ground_fog.frag)
 * ============================================================================ */
const FOG_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FOG_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uFogColor;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float s = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { s += noise(p) * a; p *= 2.0; a *= 0.5; }
    return s;
  }

  void main() {
    if (uOpacity < 0.01) discard;
    float n = fbm(vUv * vec2(4.2, 2.2) + vec2(uTime * 0.045, 0.0));
    float wisp = smoothstep(0.28, 0.72, n);
    float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
    gl_FragColor = vec4(uFogColor, wisp * vert * 0.34 * uOpacity);
  }
`;

interface LoadedBird {
  root: THREE.Group;
  seasonGroup: "spring" | "summer" | "winter";
  phase: number;
  baseY: number;
  speed: number;
}

export class WeatherParticleEngine {
  readonly group = new THREE.Group();

  private rainMat: THREE.ShaderMaterial;
  private snowMat: THREE.ShaderMaterial;
  private petalMat: THREE.ShaderMaterial;
  private leafMat: THREE.ShaderMaterial;
  private auroraMat: THREE.ShaderMaterial;
  private fogMat: THREE.ShaderMaterial;

  private birds: LoadedBird[] = [];
  private disposed = false;

  // Smoothed FX values
  private cur = {
    petals: 0.9,
    rain: 0.4,
    leaves: 0,
    snow: 0,
    fog: 0.1,
    aurora: 0,
  };
  private smoothWindX = -0.35;

  constructor(pixelRatio: number, reducedMotion: boolean) {
    const scale = reducedMotion ? 0.4 : 1.0;

    // 1. Rain Streaks (`LineSegments` GPU vertex-animated)
    const rainCount = Math.round(520 * scale);
    const rainPos = new Float32Array(rainCount * 2 * 3);
    const rainRand = new Float32Array(rainCount * 2 * 2);
    const rainBot = new Float32Array(rainCount * 2);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 16;
      const z = -2 - Math.random() * 8;
      const seed = Math.random();
      const phase = Math.random();
      for (let v = 0; v < 2; v++) {
        const idx = i * 2 + v;
        rainPos[idx * 3] = x;
        rainPos[idx * 3 + 1] = y;
        rainPos[idx * 3 + 2] = z;
        rainRand[idx * 2] = seed;
        rainRand[idx * 2 + 1] = phase;
        rainBot[idx] = v;
      }
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    rainGeo.setAttribute("aRandom", new THREE.BufferAttribute(rainRand, 2));
    rainGeo.setAttribute("aIsBottom", new THREE.BufferAttribute(rainBot, 1));
    this.rainMat = new THREE.ShaderMaterial({
      vertexShader: RAIN_VERTEX,
      fragmentShader: RAIN_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.4 },
        uWindX: { value: -0.4 },
        uDropLength: { value: 0.65 },
        uColor: { value: new THREE.Color("#b4cbe0") },
        uOpacity: { value: 0.5 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.group.add(new THREE.LineSegments(rainGeo, this.rainMat));

    // Helper for point-based flutter systems (Snow, Sakura Petals, Autumn Leaves)
    const makeFlutterPoints = (
      count: number,
      mat: THREE.ShaderMaterial
    ) => {
      const pos = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 24;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
        pos[i * 3 + 2] = -1.5 - Math.random() * 8.5;
        seeds[i * 3] = Math.random();
        seeds[i * 3 + 1] = Math.random();
        seeds[i * 3 + 2] = 0.65 + Math.random() * 0.9;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
      const pts = new THREE.Points(geo, mat);
      this.group.add(pts);
      return pts;
    };

    // 2. Winter Snowflakes
    this.snowMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: SNOW_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uWindX: { value: -0.3 },
        uFallSpeed: { value: 1.45 },
        uFlutterAmp: { value: 0.55 },
        uPointSize: { value: 7.5 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    makeFlutterPoints(Math.round(420 * scale), this.snowMat);

    // 3. Spring Sakura Petals
    this.petalMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: PETAL_LEAF_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.9 },
        uWindX: { value: -0.45 },
        uFallSpeed: { value: 1.2 },
        uFlutterAmp: { value: 0.82 },
        uPointSize: { value: 11.5 },
        uPixelRatio: { value: pixelRatio },
        uColorA: { value: new THREE.Color("#f6b4c6") },
        uColorB: { value: new THREE.Color("#fde3ea") },
        uOpacity: { value: 0.85 },
      },
      transparent: true,
      depthWrite: false,
    });
    makeFlutterPoints(Math.round(180 * scale), this.petalMat);

    // 4. Autumn Maple Leaves
    this.leafMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: PETAL_LEAF_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uWindX: { value: -0.5 },
        uFallSpeed: { value: 1.35 },
        uFlutterAmp: { value: 0.95 },
        uPointSize: { value: 13.5 },
        uPixelRatio: { value: pixelRatio },
        uColorA: { value: new THREE.Color("#c94c24") },
        uColorB: { value: new THREE.Color("#e89a3c") },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    makeFlutterPoints(Math.round(160 * scale), this.leafMat);

    // 5. Aurora Borealis Ribbon Curtain (Upper Sky)
    this.auroraMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERTEX,
      fragmentShader: AURORA_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const auroraMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 6.2, 64, 16),
      this.auroraMat
    );
    auroraMesh.position.set(0, 2.3, -9.5);
    this.group.add(auroraMesh);

    // 6. Volumetric Ground / Horizon Mist Plane
    this.fogMat = new THREE.ShaderMaterial({
      vertexShader: FOG_VERTEX,
      fragmentShader: FOG_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.1 },
        uFogColor: { value: new THREE.Color("#dde7ee") },
      },
      transparent: true,
      depthWrite: false,
    });
    const fogMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), this.fogMat);
    fogMesh.position.set(0, -1.6, -7.2);
    this.group.add(fogMesh);

    // 7. Load Real CC0 3D Seasonal Birds (Poly Pizza .glb models)
    if (!reducedMotion) {
      this.loadBirds();
    }
  }

  private loadBirds() {
    const loader = new GLTFLoader();
    const specs: {
      path: string;
      seasonGroup: "spring" | "summer" | "winter";
      baseY: number;
      phase: number;
      speed: number;
    }[] = [
      {
        path: withBasePath("/models/bird-spring.glb"),
        seasonGroup: "spring",
        baseY: 2.35,
        phase: 0.5,
        speed: 0.42,
      },
      {
        path: withBasePath("/models/bird-summer.glb"),
        seasonGroup: "summer",
        baseY: 2.6,
        phase: 2.4,
        speed: 0.36,
      },
      {
        path: withBasePath("/models/bird-winter.glb"),
        seasonGroup: "winter",
        baseY: 2.25,
        phase: 4.1,
        speed: 0.3,
      },
    ];

    for (const s of specs) {
      loader.load(
        s.path,
        (gltf) => {
          if (this.disposed) return;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const normScale = 0.85 / maxDim;
          model.scale.setScalar(normScale);
          model.position.copy(center).multiplyScalar(-normScale);

          const root = new THREE.Group();
          root.add(model);
          root.position.set(-10, s.baseY, -5.2);
          root.visible = false;
          this.group.add(root);
          this.birds.push({
            root,
            seasonGroup: s.seasonGroup,
            phase: s.phase,
            baseY: s.baseY,
            speed: s.speed,
          });
        },
        undefined,
        () => {
          // Gracefully ignore optional bird load failure
        }
      );
    }
  }

  setPixelRatio(dpr: number) {
    this.snowMat.uniforms.uPixelRatio.value = dpr;
    this.petalMat.uniforms.uPixelRatio.value = dpr;
    this.leafMat.uniforms.uPixelRatio.value = dpr;
  }

  update(params: {
    elapsed: number;
    delta: number;
    seasonId: SeasonId;
    horizontalVelocity: number;
    pointerX: number;
    reducedMotion: boolean;
  }) {
    const {
      elapsed,
      delta,
      seasonId,
      horizontalVelocity,
      pointerX,
      reducedMotion,
    } = params;

    const theme = SEASON_THEMES[seasonId];
    const lerp = Math.min(1, delta * 3.2);

    this.cur.petals += (theme.fx.petals - this.cur.petals) * lerp;
    this.cur.rain += (theme.fx.rain - this.cur.rain) * lerp;
    this.cur.leaves += (theme.fx.leaves - this.cur.leaves) * lerp;
    this.cur.snow += (theme.fx.snow - this.cur.snow) * lerp;
    this.cur.fog += (theme.fx.fog - this.cur.fog) * lerp;
    this.cur.aurora += (theme.fx.aurora - this.cur.aurora) * lerp;

    // Horizontal scrolling right -> blows weather right-to-left naturally!
    const targetWind = -0.35 - horizontalVelocity * 1.45 - pointerX * 0.45;
    this.smoothWindX += (targetWind - this.smoothWindX) * Math.min(1, delta * 5.0);

    const t = reducedMotion ? elapsed * 0.15 : elapsed;

    this.rainMat.uniforms.uTime.value = t;
    this.rainMat.uniforms.uIntensity.value = this.cur.rain;
    this.rainMat.uniforms.uOpacity.value = this.cur.rain;
    this.rainMat.uniforms.uWindX.value = this.smoothWindX;
    (this.rainMat.uniforms.uColor.value as THREE.Color).set(
      theme.isDark ? "#b9d7ee" : "#6c879c"
    );

    this.snowMat.uniforms.uTime.value = t;
    this.snowMat.uniforms.uIntensity.value = this.cur.snow;
    this.snowMat.uniforms.uOpacity.value = this.cur.snow;
    this.snowMat.uniforms.uWindX.value = this.smoothWindX * 0.7;

    this.petalMat.uniforms.uTime.value = t;
    this.petalMat.uniforms.uIntensity.value = this.cur.petals;
    this.petalMat.uniforms.uOpacity.value = this.cur.petals * 0.92;
    this.petalMat.uniforms.uWindX.value = this.smoothWindX * 0.8;

    this.leafMat.uniforms.uTime.value = t;
    this.leafMat.uniforms.uIntensity.value = this.cur.leaves;
    this.leafMat.uniforms.uOpacity.value = this.cur.leaves * 0.92;
    this.leafMat.uniforms.uWindX.value = this.smoothWindX * 0.85;

    this.auroraMat.uniforms.uTime.value = t;
    this.auroraMat.uniforms.uOpacity.value = this.cur.aurora;

    this.fogMat.uniforms.uTime.value = t;
    this.fogMat.uniforms.uOpacity.value = this.cur.fog;

    // Glide matching seasonal 3D bird smoothly across the upper horizon
    for (const b of this.birds) {
      const shouldShow =
        (b.seasonGroup === "spring" && theme.majorSeason === "spring") ||
        (b.seasonGroup === "summer" &&
          (theme.majorSeason === "summer" || theme.majorSeason === "autumn")) ||
        (b.seasonGroup === "winter" && theme.majorSeason === "winter");
      b.root.visible = shouldShow;
      if (!shouldShow) continue;

      const xLoop = ((elapsed * b.speed * 2.2 + b.phase * 4.0) % 24) - 12;
      b.root.position.x = xLoop;
      b.root.position.y = b.baseY + Math.sin(elapsed * 1.8 + b.phase) * 0.35;
      b.root.rotation.y = Math.PI * 0.48;
      b.root.rotation.z = Math.sin(elapsed * 2.6 + b.phase) * 0.12;
    }
  }

  dispose() {
    this.disposed = true;
    this.group.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Points ||
        obj instanceof THREE.LineSegments
      ) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
