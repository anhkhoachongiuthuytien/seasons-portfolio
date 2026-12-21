import * as THREE from "three";
import { SEASON_THEMES, type SeasonId } from "@/data/seasons";

/* ============================================================================
 * 1. CINEMATIC GPU RAIN STREAKS (CK42BB/procedural-weather-threejs)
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

    float fallSpeed = 12.5 * (0.78 + seed * 0.45);
    float t = uTime + phase * 10.0;
    float h = 16.0;
    pos.y = mod(pos.y - fallSpeed * t + h * 0.5, h) - h * 0.5;

    float fallProgress = 1.0 - (pos.y + h * 0.5) / h;
    pos.x = mod(pos.x + uWindX * fallProgress * 2.4 + 13.0, 26.0) - 13.0;

    if (aIsBottom > 0.5) {
      pos.y -= uDropLength * (1.0 + abs(uWindX) * 0.22);
      pos.x -= uWindX * 0.15;
    }

    vAlpha = step(seed, uIntensity) * (0.18 + seed * 0.24);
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
 * 2. GPU FLUTTER SYSTEM: SNOW, SAKURA PETALS, AUTUMN LEAVES & GOLDEN SUN-MOTES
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
    float t = uTime + phase * 14.0;
    float h = 15.0;

    pos.y = mod(pos.y - uFallSpeed * (0.6 + seed * 0.75) * t + h * 0.5, h) - h * 0.5;
    float flutterX = sin(t * (1.15 + seed * 1.4) + phase) * uFlutterAmp;
    float flutterZ = cos(t * (0.85 + seed * 1.1) + phase * 1.7) * uFlutterAmp * 0.55;
    pos.x = mod(pos.x + flutterX + uWindX * t * 0.8 + 13.0, 26.0) - 13.0;
    pos.z += flutterZ;

    vAlpha = step(seed, uIntensity) * (0.55 + seed * 0.35);
    vPhase = t * 1.85 + phase * 6.283;
    vSize = sizeVar;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(uPointSize * sizeVar * (9.2 / max(2.4, -mvPos.z)) * uPixelRatio, 1.8, 22.0);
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
    float soft = pow(smoothstep(0.5, 0.05, d), 1.4);
    float sparkle = max(sin(d * 18.0 + vSize * 12.0) * 0.18, 0.0);
    gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) + sparkle, soft * vAlpha * uOpacity * 0.88);
  }
`;

const SUNMOTE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vPhase;
  void main() {
    if (vAlpha < 0.01 || uOpacity < 0.01) discard;
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, d), 2.1);
    float twinkle = 0.65 + 0.35 * sin(vPhase * 1.4);
    gl_FragColor = vec4(vec3(1.0, 0.94, 0.78), glow * twinkle * vAlpha * uOpacity * 0.65);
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
    float squash = 0.5 + 0.5 * abs(sin(vPhase * 0.65));
    vec2 ep = vec2(p.x * 1.5, p.y / max(0.32, squash));
    float d = length(ep);
    if (d > 0.46) discard;
    float edge = smoothstep(0.46, 0.22, d);
    vec3 col = mix(uColorA, uColorB, clamp(p.y + 0.5 + vSize * 0.18, 0.0, 1.0));
    gl_FragColor = vec4(col, edge * vAlpha * uOpacity * 0.84);
  }
`;

/* ============================================================================
 * 3. GPU AURORA BOREALIS CURTAIN (CK42BB/procedural-weather-threejs)
 * ============================================================================ */
const AURORA_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vIntensity;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.42 + uTime * 0.5) * 0.72;
    float w2 = sin(pos.x * 0.92 + uTime * 0.85) * 0.3;
    float w3 = cos(pos.x * 0.6 + uTime * 0.32) * 0.44;
    pos.y += w1 + w2;
    pos.z += w3 + sin(pos.x * 1.3 + uTime * 1.3) * 0.18 * uv.y;

    vIntensity = smoothstep(0.0, 0.32, uv.y) * smoothstep(1.0, 0.58, uv.y);
    vIntensity *= 0.55 + 0.45 * sin(pos.x * 0.48 + uTime * 0.35);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vIntensity;

  void main() {
    if (uOpacity < 0.01) discard;
    vec3 c1 = vec3(0.24, 0.90, 0.72);
    vec3 c2 = vec3(0.18, 0.66, 0.88);
    vec3 c3 = vec3(0.48, 0.95, 0.84);
    vec3 col = vUv.y < 0.5
      ? mix(c2, c1, vUv.y * 2.0)
      : mix(c1, c3, (vUv.y - 0.5) * 2.0);
    float stripes = 0.84 + 0.16 * sin(vUv.x * 24.0);
    float alpha = vIntensity * stripes * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(col * 1.2, alpha * 0.48 * uOpacity);
  }
`;

/* ============================================================================
 * 4. VOLUMETRIC DRIFTING MIST / FOG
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
    float n = fbm(vUv * vec2(4.0, 2.0) + vec2(uTime * 0.04, 0.0));
    float wisp = smoothstep(0.3, 0.72, n);
    float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
    gl_FragColor = vec4(uFogColor, wisp * vert * 0.28 * uOpacity);
  }
`;

export class WeatherParticleEngine {
  readonly group = new THREE.Group();

  private rainMat: THREE.ShaderMaterial;
  private snowMat: THREE.ShaderMaterial;
  private petalMat: THREE.ShaderMaterial;
  private leafMat: THREE.ShaderMaterial;
  private moteMat: THREE.ShaderMaterial;
  private auroraMat: THREE.ShaderMaterial;
  private fogMat: THREE.ShaderMaterial;

  private cur = {
    petals: 0.85,
    rain: 0.35,
    leaves: 0,
    snow: 0,
    sunbeam: 0.3,
    fog: 0.1,
    aurora: 0,
  };
  private smoothWindX = -0.35;

  constructor(pixelRatio: number, reducedMotion: boolean) {
    const scale = reducedMotion ? 0.38 : 1.0;

    // 1. Rain Streaks
    const rainCount = Math.round(460 * scale);
    const rainPos = new Float32Array(rainCount * 2 * 3);
    const rainRand = new Float32Array(rainCount * 2 * 2);
    const rainBot = new Float32Array(rainCount * 2);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 26;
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
        uIntensity: { value: 0.35 },
        uWindX: { value: -0.35 },
        uDropLength: { value: 0.62 },
        uColor: { value: new THREE.Color("#dbeafe") },
        uOpacity: { value: 0.4 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.group.add(new THREE.LineSegments(rainGeo, this.rainMat));

    const makePoints = (count: number, mat: THREE.ShaderMaterial) => {
      const pos = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 26;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
        pos[i * 3 + 2] = -1.6 - Math.random() * 8.4;
        seeds[i * 3] = Math.random();
        seeds[i * 3 + 1] = Math.random();
        seeds[i * 3 + 2] = 0.6 + Math.random() * 0.9;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
      this.group.add(new THREE.Points(geo, mat));
    };

    // 2. Winter Snowflakes
    this.snowMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: SNOW_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uWindX: { value: -0.3 },
        uFallSpeed: { value: 1.35 },
        uFlutterAmp: { value: 0.55 },
        uPointSize: { value: 7.2 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    makePoints(Math.round(380 * scale), this.snowMat);

    // 3. Spring Sakura Petals
    this.petalMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: PETAL_LEAF_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.85 },
        uWindX: { value: -0.4 },
        uFallSpeed: { value: 1.05 },
        uFlutterAmp: { value: 0.8 },
        uPointSize: { value: 10.5 },
        uPixelRatio: { value: pixelRatio },
        uColorA: { value: new THREE.Color("#f7b8ca") },
        uColorB: { value: new THREE.Color("#fff0f5") },
        uOpacity: { value: 0.78 },
      },
      transparent: true,
      depthWrite: false,
    });
    makePoints(Math.round(140 * scale), this.petalMat);

    // 4. Autumn Maple Leaves
    this.leafMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: PETAL_LEAF_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
        uWindX: { value: -0.48 },
        uFallSpeed: { value: 1.2 },
        uFlutterAmp: { value: 0.9 },
        uPointSize: { value: 12.5 },
        uPixelRatio: { value: pixelRatio },
        uColorA: { value: new THREE.Color("#c84d23") },
        uColorB: { value: new THREE.Color("#eca246") },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    makePoints(Math.round(135 * scale), this.leafMat);

    // 5. Golden Sun-Motes (for Summer Clouds & Dawn Rainbow!)
    this.moteMat = new THREE.ShaderMaterial({
      vertexShader: FLUTTER_VERTEX,
      fragmentShader: SUNMOTE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.3 },
        uWindX: { value: -0.15 },
        uFallSpeed: { value: -0.28 },
        uFlutterAmp: { value: 0.65 },
        uPointSize: { value: 8.8 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0.3 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    makePoints(Math.round(120 * scale), this.moteMat);

    // 6. Aurora Borealis Ribbon Curtain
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

    // 7. Volumetric Mist
    this.fogMat = new THREE.ShaderMaterial({
      vertexShader: FOG_VERTEX,
      fragmentShader: FOG_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.1 },
        uFogColor: { value: new THREE.Color("#e3ecf2") },
      },
      transparent: true,
      depthWrite: false,
    });
    const fogMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), this.fogMat);
    fogMesh.position.set(0, -1.7, -7.2);
    this.group.add(fogMesh);
  }

  setPixelRatio(dpr: number) {
    this.snowMat.uniforms.uPixelRatio.value = dpr;
    this.petalMat.uniforms.uPixelRatio.value = dpr;
    this.leafMat.uniforms.uPixelRatio.value = dpr;
    this.moteMat.uniforms.uPixelRatio.value = dpr;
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
    const lerp = Math.min(1, delta * 3.4);

    this.cur.petals += (theme.fx.petals - this.cur.petals) * lerp;
    this.cur.rain += (theme.fx.rain - this.cur.rain) * lerp;
    this.cur.leaves += (theme.fx.leaves - this.cur.leaves) * lerp;
    this.cur.snow += (theme.fx.snow - this.cur.snow) * lerp;
    this.cur.sunbeam += (theme.fx.sunbeam - this.cur.sunbeam) * lerp;
    this.cur.fog += (theme.fx.fog - this.cur.fog) * lerp;
    this.cur.aurora += (theme.fx.aurora - this.cur.aurora) * lerp;

    const targetWind = -0.35 - horizontalVelocity * 1.45 - pointerX * 0.4;
    this.smoothWindX += (targetWind - this.smoothWindX) * Math.min(1, delta * 5.0);

    const t = reducedMotion ? elapsed * 0.15 : elapsed;

    this.rainMat.uniforms.uTime.value = t;
    this.rainMat.uniforms.uIntensity.value = this.cur.rain;
    this.rainMat.uniforms.uOpacity.value = this.cur.rain;
    this.rainMat.uniforms.uWindX.value = this.smoothWindX;
    (this.rainMat.uniforms.uColor.value as THREE.Color).set(
      theme.isDark ? "#c8e1f5" : "#dce7f0"
    );

    this.snowMat.uniforms.uTime.value = t;
    this.snowMat.uniforms.uIntensity.value = this.cur.snow;
    this.snowMat.uniforms.uOpacity.value = this.cur.snow;
    this.snowMat.uniforms.uWindX.value = this.smoothWindX * 0.65;

    this.petalMat.uniforms.uTime.value = t;
    this.petalMat.uniforms.uIntensity.value = this.cur.petals;
    this.petalMat.uniforms.uOpacity.value = this.cur.petals * 0.85;
    this.petalMat.uniforms.uWindX.value = this.smoothWindX * 0.78;

    this.leafMat.uniforms.uTime.value = t;
    this.leafMat.uniforms.uIntensity.value = this.cur.leaves;
    this.leafMat.uniforms.uOpacity.value = this.cur.leaves * 0.88;
    this.leafMat.uniforms.uWindX.value = this.smoothWindX * 0.82;

    this.moteMat.uniforms.uTime.value = t;
    this.moteMat.uniforms.uIntensity.value = this.cur.sunbeam;
    this.moteMat.uniforms.uOpacity.value = this.cur.sunbeam;
    this.moteMat.uniforms.uWindX.value = this.smoothWindX * 0.35;

    this.auroraMat.uniforms.uTime.value = t;
    this.auroraMat.uniforms.uOpacity.value = this.cur.aurora;

    this.fogMat.uniforms.uTime.value = t;
    this.fogMat.uniforms.uOpacity.value = this.cur.fog;
  }

  dispose() {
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
