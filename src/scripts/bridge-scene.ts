import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  EdgesGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

/*
 * The BRIDGE: your money, from anxiety to freedom.
 *
 * Progress `s` runs from 0 (intro) through 1–6 (one per step) to 7 (complete).
 * A swarm of particles stands for your money. At the start it is restless noise
 * over broken ground. At each step it flies to that step's pillar and takes the
 * step's shape. Once the bridge is complete it breaks loose into a free-flowing
 * flock over high, solid ground at sunrise. The bridge itself winds and climbs:
 * the road is never straight, but every step lifts you higher.
 */

const GOLD = 0xd8a649;
const GOLD_SOFT = 0xe1be7d;
const STEPS = 6;
const SPANS = STEPS + 1;
const PIER_BASE = -3.5;
const LETTERS = ['B', 'R', 'I', 'D', 'G', 'E'];
const UP = new Vector3(0, 1, 0);

const C = {
  cool: new Color('#a9bccb'),
  coral: new Color('#ec7a60'),
  mint: new Color('#8fe3bc'),
  cream: new Color('#f1ead9'),
  blue: new Color('#79aefc'),
  gold: new Color('#e1be7d'),
  goldDeep: new Color('#d8a649'),
  goldBright: new Color('#ffd98a'),
  pale: new Color('#a8dcff'),
  white: new Color('#ffffff'),
  warmWhite: new Color('#fff1d0'),
  bird: new Color('#3a2f1c'),
};
const ASSETS = [C.mint, C.cream, C.blue, C.goldDeep];

// Sky and light: misty blue dawn (anxiety) → rose → golden sunrise (freedom).
const SKY = {
  zenith: [new Color('#13293b'), new Color('#1c2b47'), new Color('#1f3554')],
  horizon: [new Color('#6d8fa3'), new Color('#c9907f'), new Color('#f3b866')],
  below: [new Color('#14303c'), new Color('#2a2833'), new Color('#3b2c1d')],
  water: [new Color('#8fb0c2'), new Color('#d9a08a'), new Color(GOLD)],
  hemi: [new Color('#b9cfe0'), new Color('#ffd9c8'), new Color('#fff0d2')],
  sun: [new Color('#c6d6e4'), new Color('#ffc7a8'), new Color('#ffd28a')],
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (s: number, start: number, len: number) => clamp01((s - start) / len);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (t: number) => t * t * (3 - 2 * t);
const tiny = (v: number) => Math.max(0.0001, v);
const fract = (v: number) => v - Math.floor(v);
const tri = (out: Color, set: Color[], w: number) =>
  w < 0.5 ? out.lerpColors(set[0], set[1], w * 2) : out.lerpColors(set[1], set[2], w * 2 - 1);

export interface BridgeScene {
  setProgress(s: number): void;
  /** Jump straight to a progress value, skipping the easing (used by ?s= for checks). */
  jump(s: number): void;
}

export interface BridgeOptions {
  reduced: boolean;
  labels: { anxiety: HTMLElement | null; freedom: HTMLElement | null };
}

interface Frame {
  C: Vector3;
  R: Vector3;
  F: Vector3;
}

interface Particle {
  p: Vector3;
  c: Color;
  size: number;
  a: number;
}

export function mountBridgeScene(canvas: HTMLCanvasElement, opts: BridgeOptions): BridgeScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const scene = new Scene();
  const fog = new FogExp2(SKY.horizon[0].getHex(), 0.02);
  scene.fog = fog;
  const camera = new PerspectiveCamera(50, 1, 0.1, 260);

  const hemi = new HemisphereLight(SKY.hemi[0].getHex(), 0x0b2a22, 1.15);
  scene.add(hemi);
  const sunLight = new DirectionalLight(SKY.sun[0].getHex(), 1.5);
  sunLight.position.set(6, 12, -40);
  scene.add(sunLight);
  const fill = new DirectionalLight(0xfff0d8, 0.8);
  fill.position.set(10, 16, 14);
  scene.add(fill);

  /* ================= The path: winding, and climbing ================= */
  const pathPts: Vector3[] = [];
  for (let j = 0; j <= 16; j++) {
    const u = j / 16;
    pathPts.push(
      new Vector3(4.6 * Math.sin(u * Math.PI * 2.1) * (1 - 0.25 * u), 1.5 + 5.2 * Math.pow(u, 1.25), 2 - u * 54),
    );
  }
  const curve = new CatmullRomCurve3(pathPts, false, 'centripetal');
  const pathLength = curve.getLength();
  const LUT = 720;
  const lutP: Vector3[] = [];
  const lutT: Vector3[] = [];
  const lutS: Vector3[] = [];
  for (let j = 0; j < LUT; j++) {
    const u = j / (LUT - 1);
    const t = curve.getTangentAt(u);
    lutP.push(curve.getPointAt(u));
    lutT.push(t);
    lutS.push(new Vector3().crossVectors(t, UP).normalize());
  }
  const sample = (u: number, out: Vector3, arr: Vector3[] = lutP) => {
    const x = clamp01(u) * (LUT - 1);
    const i = Math.min(LUT - 2, Math.floor(x));
    return out.lerpVectors(arr[i], arr[i + 1], x - i);
  };
  const endP = lutP[LUT - 1].clone();
  const endT = new Vector3(lutT[LUT - 1].x, 0, lutT[LUT - 1].z).normalize();
  // Beyond the end of the bridge, carry on across the plateau.
  const pathPoint = (u: number, out: Vector3) =>
    u <= 1 ? sample(u, out) : out.copy(endP).addScaledVector(endT, (u - 1) * pathLength);
  const pierU = (k: number) => k / SPANS;
  const pierP = Array.from({ length: STEPS + 1 }, (_, k) => sample(pierU(k), new Vector3()));
  const pierT = Array.from({ length: STEPS + 1 }, (_, k) => sample(pierU(k), new Vector3(), lutT).normalize());
  const pierS = Array.from({ length: STEPS + 1 }, (_, k) => sample(pierU(k), new Vector3(), lutS).normalize());

  /* ================= Sky dome ================= */
  const sky = {
    uZenith: { value: SKY.zenith[0].clone() },
    uHorizon: { value: SKY.horizon[0].clone() },
    uBelow: { value: SKY.below[0].clone() },
    uSunDir: { value: new Vector3(0.06, -0.05, -1).normalize() },
    uSunColor: { value: new Color('#ffd79a') },
    uSun: { value: 0.2 },
  };
  const skyMesh = new Mesh(
    new SphereGeometry(200, 32, 16),
    new ShaderMaterial({
      uniforms: sky,
      side: BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith, uHorizon, uBelow, uSunDir, uSunColor;
        uniform float uSun;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = h > 0.0
            ? mix(uHorizon, uZenith, smoothstep(0.0, 0.42, h))
            : mix(uHorizon, uBelow, smoothstep(0.0, 0.38, -h));
          float s = max(dot(d, uSunDir), 0.0);
          col += uSunColor * (pow(s, 5.0) * 0.35 + pow(s, 48.0) * 0.6 + smoothstep(0.9986, 0.9992, s) * 1.4) * uSun;
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  skyMesh.renderOrder = -1;
  scene.add(skyMesh);

  /* ================= Water: points riding slow waves ================= */
  const cols = small ? 64 : 110;
  const rows = small ? 120 : 180;
  const waterW = 90;
  const waterD = 150;
  const wPos = new Float32Array(cols * rows * 3);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = (i * cols + j) * 3;
      wPos[k] = -waterW / 2 + (j / (cols - 1)) * waterW + (i % 2) * (waterW / cols / 2);
      wPos[k + 1] = 0;
      wPos[k + 2] = 18 - (i / (rows - 1)) * waterD;
    }
  }
  const waterGeo = new BufferGeometry();
  waterGeo.setAttribute('position', new BufferAttribute(wPos, 3));
  const water = {
    uTime: { value: 0 },
    uAmp: { value: 0.3 },
    uSize: { value: (small ? 3.2 : 2.6) * dpr },
    uMax: { value: 7 * dpr },
    uColor: { value: SKY.water[0].clone() },
    uFog: { value: 0.02 },
  };
  scene.add(
    new Points(
      waterGeo,
      new ShaderMaterial({
        uniforms: water,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform float uTime, uAmp, uSize, uMax;
          varying float vH;
          varying float vDist;
          void main() {
            vec3 p = position;
            float w = sin(p.x * 0.32 + uTime * 0.9) * 0.5
                    + sin(p.z * 0.22 - uTime * 0.7) * 0.6
                    + sin((p.x + p.z) * 0.12 + uTime * 1.3) * 0.4;
            p.y += w * uAmp;
            vH = w;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vDist = -mv.z;
            gl_PointSize = clamp(uSize * (30.0 / vDist), 1.5, uMax);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uFog;
          varying float vH;
          varying float vDist;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.15, d);
            float fog = exp(-uFog * uFog * vDist * vDist);
            float glow = 0.4 + 0.8 * clamp(vH * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(uColor * glow, a * fog * 0.75);
          }`,
      }),
    ),
  );

  /* ================= Blueprint: the planned route in gold dots ================= */
  const bp: number[] = [];
  const tmpA = new Vector3();
  const tmpB = new Vector3();
  for (let j = 0; j <= 220; j++) {
    const u = j / 220;
    sample(u, tmpA);
    sample(u, tmpB, lutS);
    for (const side of [-1.3, 1.3]) bp.push(tmpA.x + tmpB.x * side, tmpA.y, tmpA.z + tmpB.z * side);
  }
  for (let k = 1; k <= STEPS; k++) {
    const p = pierP[k];
    for (let y = 0; y < p.y; y += 0.45) bp.push(p.x, y, p.z);
  }
  const bpGeo = new BufferGeometry();
  bpGeo.setAttribute('position', new BufferAttribute(new Float32Array(bp), 3));
  const bpMat = new PointsMaterial({
    color: GOLD_SOFT,
    size: 0.15,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  scene.add(new Points(bpGeo, bpMat));

  /* ================= The start: broken ground that locks into place ================= */
  const shardMat = new MeshStandardMaterial({ color: 0x6b7f8e, roughness: 0.85, metalness: 0.1, flatShading: true });
  const shardEdgeMat = new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 });
  const start = pierP[0];
  const startT = new Vector3(pierT[0].x, 0, pierT[0].z).normalize();
  const startS = pierS[0];
  const shardGeo = new BoxGeometry(2.05, 0.55, 2.05);
  const shardEdges = new EdgesGeometry(shardGeo);
  const shards = [] as { mesh: Mesh; home: Vector3; off: Vector3; rx: number; rz: number; ph: number }[];
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      const mesh = new Mesh(shardGeo, shardMat);
      mesh.add(new LineSegments(shardEdges, shardEdgeMat));
      const home = start
        .clone()
        .addScaledVector(startS, col * 2.1)
        .addScaledVector(startT, -0.9 - row * 2.1)
        .addScaledVector(UP, -0.45);
      mesh.rotation.y = Math.atan2(startT.x, startT.z);
      scene.add(mesh);
      shards.push({
        mesh,
        home,
        off: new Vector3((rnd() - 0.5) * 0.9, -0.3 - rnd() * 0.9, (rnd() - 0.5) * 0.9),
        rx: (rnd() - 0.5) * 0.7,
        rz: (rnd() - 0.5) * 0.7,
        ph: rnd() * 6,
      });
    }
  }
  const rockMat = new MeshStandardMaterial({ color: 0x3e4c57, roughness: 0.95, flatShading: true });
  const startRockH = start.y - 0.8 - PIER_BASE;
  const startRock = new Mesh(new CylinderGeometry(3.2, 4.2, startRockH, 7), rockMat);
  startRock.position.copy(start).addScaledVector(startT, -3).setY(PIER_BASE + startRockH / 2);
  scene.add(startRock);

  /* ================= The end: high, solid ground ================= */
  const plateauC = endP.clone().addScaledVector(endT, 6);
  const topY = endP.y - 0.25;
  const plateauH = topY - PIER_BASE;
  const stoneMat = new MeshStandardMaterial({ color: 0x8a7556, roughness: 0.9, flatShading: true });
  const grassMat = new MeshStandardMaterial({ color: 0x4f8a57, roughness: 0.85, flatShading: true });
  const plateauGeo = new CylinderGeometry(6.2, 9, plateauH, 14, 4);
  const pp = plateauGeo.attributes.position as BufferAttribute;
  for (let i = 0; i < pp.count; i++) {
    const y = pp.getY(i);
    if (y > plateauH / 2 - 0.01) continue;
    // Hash the position (not the index) so the seam's duplicate vertices move together.
    const h = Math.sin(Math.round(pp.getX(i) * 100) * 12.9898 + Math.round(y * 100) * 78.233 + Math.round(pp.getZ(i) * 100) * 37.719) * 43758.5453;
    const k = 1 + (h - Math.floor(h) - 0.5) * 0.28;
    pp.setX(i, pp.getX(i) * k);
    pp.setZ(i, pp.getZ(i) * k);
  }
  plateauGeo.computeVertexNormals();
  // The high ground rises out of the water as you approach it.
  const highGround = new Group();
  scene.add(highGround);
  const plateau = new Mesh(plateauGeo, stoneMat);
  plateau.position.set(plateauC.x, PIER_BASE + plateauH / 2, plateauC.z);
  highGround.add(plateau);
  const terraceEdgeMat = new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 });
  [
    [6.25, 0.3, 0.15],
    [4.3, 0.55, 0.55],
    [2.5, 0.55, 1.1],
  ].forEach(([r, h, y]) => {
    const geo = new CylinderGeometry(r, r, h, 10);
    const m = new Mesh(geo, grassMat);
    m.position.set(plateauC.x, topY + y - 0.1, plateauC.z);
    m.add(new LineSegments(new EdgesGeometry(geo, 20), terraceEdgeMat));
    highGround.add(m);
  });

  /* ================= Pillars ================= */
  const pierMat = new MeshStandardMaterial({ color: 0x14513a, roughness: 0.5, metalness: 0.35 });
  const goldMat = new MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.8 });
  const pierEdgeMats: LineBasicMaterial[] = [];
  const piers: { pier: Mesh; cap: Mesh }[] = [];
  const sprites: Sprite[] = [];
  const letterTextures = LETTERS.map((l) => letterTexture(l));
  for (let k = 1; k <= STEPS; k++) {
    const p = pierP[k];
    const height = p.y - 0.4 - PIER_BASE;
    const geo = new BoxGeometry(1.1, height, 1.4);
    geo.translate(0, height / 2, 0);
    const pier = new Mesh(geo, pierMat);
    pier.position.set(p.x, PIER_BASE, p.z);
    pier.rotation.y = Math.atan2(pierT[k].x, pierT[k].z);
    const edgeMat = new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.3 });
    pier.add(new LineSegments(new EdgesGeometry(geo), edgeMat));
    pierEdgeMats.push(edgeMat);
    scene.add(pier);
    const cap = new Mesh(new BoxGeometry(3, 0.16, 1.6), goldMat);
    cap.position.set(p.x, p.y - 0.42, p.z);
    cap.rotation.y = pier.rotation.y;
    scene.add(cap);
    piers.push({ pier, cap });
    const sprite = new Sprite(new SpriteMaterial({ map: letterTextures[k - 1], transparent: true, depthWrite: false, opacity: 0 }));
    sprite.scale.setScalar(1.35);
    sprite.position.copy(p).addScaledVector(UP, 4.5);
    scene.add(sprite);
    sprites.push(sprite);
  }

  /* ================= Deck and rails: ribbons along the curve, laid as you go ================= */
  const RIB = 320;
  const ribbon = (offset: number, width: number, thick: number, lift: number) => {
    const per = (RIB + 1) * 2;
    const pos = new Float32Array(per * 4 * 3);
    const p = new Vector3();
    const s = new Vector3();
    const put = (strip: number, j: number, k: number, vec: Vector3) => {
      const i = (strip * per + j * 2 + k) * 3;
      pos[i] = vec.x;
      pos[i + 1] = vec.y;
      pos[i + 2] = vec.z;
    };
    const lt = new Vector3();
    const rt = new Vector3();
    const lb = new Vector3();
    const rb = new Vector3();
    for (let j = 0; j <= RIB; j++) {
      const u = j / RIB;
      sample(u, p);
      sample(u, s, lutS).normalize();
      lt.copy(p).addScaledVector(s, offset - width / 2).addScaledVector(UP, lift);
      rt.copy(p).addScaledVector(s, offset + width / 2).addScaledVector(UP, lift);
      lb.copy(lt).addScaledVector(UP, -thick);
      rb.copy(rt).addScaledVector(UP, -thick);
      put(0, j, 0, lt);
      put(0, j, 1, rt);
      put(1, j, 0, rb);
      put(1, j, 1, lb);
      put(2, j, 0, lb);
      put(2, j, 1, lt);
      put(3, j, 0, rt);
      put(3, j, 1, rb);
    }
    // Indices go segment by segment, so a draw range reveals the ribbon from the start.
    const idx: number[] = [];
    for (let j = 0; j < RIB; j++) {
      for (let strip = 0; strip < 4; strip++) {
        const v0 = strip * per + j * 2;
        const v2 = strip * per + (j + 1) * 2;
        idx.push(v0, v2, v0 + 1, v0 + 1, v2, v2 + 1);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    geo.setDrawRange(0, 0);
    return geo;
  };
  const deckGeo = ribbon(0, 2.6, 0.34, 0);
  const deck = new Mesh(deckGeo, new MeshStandardMaterial({ color: 0x175a40, roughness: 0.45, metalness: 0.35, side: DoubleSide }));
  deck.frustumCulled = false;
  scene.add(deck);
  const railGeos = [ribbon(-1.25, 0.1, 0.12, 0.13), ribbon(1.25, 0.1, 0.12, 0.13)];
  const railMat = new MeshBasicMaterial({ color: GOLD, side: DoubleSide });
  railGeos.forEach((g) => {
    const m = new Mesh(g, railMat);
    m.frustumCulled = false;
    scene.add(m);
  });

  // Arches under each span, pillar to pillar.
  const arches: { geo: TubeGeometry; count: number }[][] = [];
  for (let j = 0; j < SPANS; j++) {
    const pair: { geo: TubeGeometry; count: number }[] = [];
    const u0 = j / SPANS;
    const u1 = (j + 1) / SPANS;
    const um = (u0 + u1) / 2;
    for (const side of [-1.05, 1.05]) {
      const a = sample(u0, new Vector3()).addScaledVector(sample(u0, new Vector3(), lutS), side).addScaledVector(UP, -2.7);
      const b = sample(u1, new Vector3()).addScaledVector(sample(u1, new Vector3(), lutS), side).addScaledVector(UP, -2.7);
      const m = sample(um, new Vector3()).addScaledVector(sample(um, new Vector3(), lutS), side).addScaledVector(UP, 1.0);
      const geo = new TubeGeometry(new QuadraticBezierCurve3(a, m, b), 40, 0.07, 6);
      const count = geo.index ? geo.index.count : 0;
      geo.setDrawRange(0, 0);
      scene.add(new Mesh(geo, goldMat));
      pair.push({ geo, count });
    }
    arches.push(pair);
  }

  /* ================= Ripple under the active pillar ================= */
  const ringGeo = new RingGeometry(1.5, 1.62, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ripples = [0, 0.5].map((phase) => {
    const mat = new MeshBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const ring = new Mesh(ringGeo, mat);
    ring.position.y = 0.4;
    scene.add(ring);
    return { ring, mat, phase };
  });

  /* ================= The swarm: your money ================= */
  const N = small || lowEnd ? 1100 : 1600;
  const R1 = new Float32Array(N);
  const R2 = new Float32Array(N);
  const R3 = new Float32Array(N);
  const R4 = new Float32Array(N);
  const R5 = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    R1[i] = rnd();
    R2[i] = rnd();
    R3[i] = rnd();
    R4[i] = rnd();
    R5[i] = rnd();
  }
  const sPos = new Float32Array(N * 3);
  const sCol = new Float32Array(N * 3);
  const sSize = new Float32Array(N);
  const sAlpha = new Float32Array(N);
  const swarmGeo = new BufferGeometry();
  const attr = (arr: Float32Array, n: number) => new BufferAttribute(arr, n).setUsage(DynamicDrawUsage);
  swarmGeo.setAttribute('position', attr(sPos, 3));
  swarmGeo.setAttribute('aColor', attr(sCol, 3));
  swarmGeo.setAttribute('aSize', attr(sSize, 1));
  swarmGeo.setAttribute('aAlpha', attr(sAlpha, 1));
  const swarmU = { uScale: { value: 400 } };
  const swarm = new Points(
    swarmGeo,
    new ShaderMaterial({
      uniforms: swarmU,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * uScale / -mv.z, 1.0, 48.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.18, d);
          vec3 col = vColor * (0.85 + 0.5 * smoothstep(0.22, 0.0, d));
          gl_FragColor = vec4(col, a * vAlpha);
          #include <colorspace_fragment>
        }`,
    }),
  );
  swarm.frustumCulled = false;
  scene.add(swarm);

  /* ================= Camera path ================= */
  let portrait = true;
  let width = 1;
  let height = 1;
  let shapeScale = 0.85;
  type Key = { pos: Vector3; target: Vector3 };
  const keyframe = (i: number): Key => {
    const far = portrait ? 1 : 1.2;
    if (i <= 0) {
      return portrait
        ? { pos: new Vector3(-0.5, 6, 11.5), target: new Vector3(0.8, 2.6, -20) }
        : { pos: new Vector3(-1.5, 6.5, 14), target: new Vector3(1, 3, -20) };
    }
    if (i >= STEPS + 1) {
      return portrait
        ? { pos: new Vector3(4, 17, 18), target: new Vector3(3, 6.5, -34) }
        : { pos: new Vector3(20, 17, 10), target: new Vector3(3, 6, -34) };
    }
    const p = pierP[i];
    const t = pierT[i];
    const s = pierS[i];
    return {
      pos: p.clone().addScaledVector(t, -12.5 * far).addScaledVector(s, 3.4 * far).addScaledVector(UP, 4.6 * far),
      target: p.clone().addScaledVector(t, 0.8).addScaledVector(UP, 1.6),
    };
  };
  let keys: Key[] = [];
  // Each stage's shape faces its own camera view.
  let frames: Frame[] = [];
  const freeCenter = plateauC.clone().addScaledVector(UP, 6.4);
  const buildFrames = () => {
    keys = Array.from({ length: STEPS + 2 }, (_, i) => keyframe(i));
    frames = keys.slice(0, STEPS + 1).map((k, i) => {
      const dir = new Vector3().subVectors(k.target, k.pos).normalize();
      const R = new Vector3().crossVectors(dir, UP).normalize();
      const F = new Vector3(dir.x, 0, dir.z).normalize();
      const center = i === 0 ? k.pos.clone().addScaledVector(dir, 9.5) : pierP[i].clone().addScaledVector(UP, 2.45);
      return { C: center, R, F };
    });
  };

  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    portrait = height >= width;
    shapeScale = portrait ? 0.85 : 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = portrait ? 56 : 42;
    const rtl = document.documentElement.dir === 'rtl';
    const shiftX = portrait ? 0 : (rtl ? 0.14 : -0.14) * width;
    const shiftY = (portrait ? 0.11 : 0.03) * height;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    camera.updateProjectionMatrix();
    swarmU.uScale.value = (height * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    buildFrames();
  };

  /* ================= Swarm shapes, one per stage ================= */
  const place = (o: Particle, f: Frame, a: number, b: number, c: number) => {
    const k = shapeScale;
    o.p.copy(f.C).addScaledVector(f.R, a * k).addScaledVector(UP, b * k).addScaledVector(f.F, c * k);
  };
  const vol = (a: number, t: number) =>
    0.55 * Math.sin(a * 1.9 - t * 1.6) + 0.28 * Math.sin(a * 4.7 + t * 1.1) + 0.12 * Math.sin(a * 10.3 - t * 2.4);
  const BAR_H = [2.1, 1.45, 0.8, 1.2];
  const BAR_X = [-1.35, -0.45, 0.45, 1.35];
  const BAR_C = [C.mint, C.cream, C.coral, C.goldDeep];
  const side = new Vector3();

  const shape = (k: number, i: number, t: number, o: Particle) => {
    const r1 = R1[i];
    const r2 = R2[i];
    const r3 = R3[i];
    const r4 = R4[i];
    switch (k) {
      case 0: {
        // Anxiety: restless noise, flickering red.
        place(
          o,
          frames[0],
          (r1 - 0.5) * 3.6 * Math.sqrt(r4 + 0.2) + Math.sin(t * 2.7 + i * 1.31) * 0.3 + Math.sin(t * 9.1 + i * 0.7) * 0.07,
          (r2 - 0.5) * 2.0 * Math.sqrt(r4 + 0.2) + Math.sin(t * 3.3 + i * 2.11) * 0.28 + Math.cos(t * 11.3 + i) * 0.06,
          (r3 - 0.5) * 2.6 + Math.cos(t * 2.9 + i * 1.77) * 0.3,
        );
        const hot = r4 < 0.16;
        o.c.copy(hot ? C.coral : C.cool);
        o.a = hot ? 0.45 + 0.55 * Math.max(0, Math.sin(t * 5 + i)) : 0.6 + 0.25 * Math.sin(t * 4 + i);
        o.size = 0.085;
        break;
      }
      case 1: {
        // Baseline: your numbers, measured. A chart of dots and a scanning line.
        const f = frames[1];
        const g = i % 9;
        if (g < 8) {
          const bar = g % 4;
          const h = BAR_H[bar];
          const b = -1.2 + Math.floor(r2 * (h / 0.13)) * 0.13 + 0.065;
          place(o, f, BAR_X[bar] - 0.2 + Math.floor(r1 * 4) * 0.133, b, (Math.floor(r3 * 3) - 1) * 0.133);
          const scan = -1.2 + fract(t * 0.45) * 2.4;
          const hit = Math.max(0, 1 - Math.abs(b - scan) / 0.12);
          o.c.copy(BAR_C[bar]).lerp(C.white, hit * 0.7);
          o.a = 0.9;
          o.size = 0.1 + hit * 0.04;
        } else {
          place(o, f, -2 + (Math.floor(r1 * 17) / 16) * 4, -1.3, -0.9 + (Math.floor(r2 * 7) / 6) * 1.8);
          o.c.copy(C.gold);
          o.a = 0.45;
          o.size = 0.07;
        }
        break;
      }
      case 2: {
        // Reserve: six months stacked, under a shield.
        const f = frames[2];
        if (i % 10 < 6) {
          // The shield: a dome drawn with meridians and a few rings, slowly turning.
          let th: number;
          let el: number;
          if (r3 < 0.62) {
            th = (Math.floor(r1 * 12) / 12) * Math.PI * 2 + t * 0.25;
            el = r2 * Math.PI * 0.5;
          } else {
            th = r1 * Math.PI * 2 + t * 0.25;
            el = (Math.floor(r2 * 3) + 0.5) * (Math.PI / 7);
          }
          const rad = 1.85 * Math.cos(el);
          const x = Math.cos(th) * rad;
          const z = Math.sin(th) * rad;
          place(o, f, x, -1.3 + 1.85 * Math.sin(el), z);
          o.c.copy(C.pale);
          o.a = (z < 0 ? 0.85 : 0.35) * (0.75 + 0.25 * Math.sin(el * 6 - t * 3));
          o.size = 0.075;
        } else {
          // Six months of expenses, stacked as coins.
          const coin = Math.floor(r1 * 6);
          const ang = r2 * Math.PI * 2;
          const rim = r3 < 0.6;
          const rad = rim ? 0.62 : 0.62 * Math.sqrt(r4);
          const lift = rim ? (r4 - 0.5) * 0.09 : 0.045;
          place(o, f, Math.cos(ang) * rad, -1.2 + coin * 0.27 + lift, Math.sin(ang) * rad * 0.95);
          o.c.copy(rim ? C.goldBright : C.goldDeep);
          o.a = 0.95;
          o.size = 0.085;
        }
        break;
      }
      case 3: {
        // Identify risk: a live, volatile line inside its range.
        const f = frames[3];
        const g = i % 10;
        if (g < 7) {
          const a = -2.2 + r1 * 4.4;
          const y = vol(a, t);
          place(o, f, a, y + (r2 - 0.5) * 0.05, (r3 - 0.5) * 0.08);
          o.c.copy(vol(a + 0.04, t) > y ? C.mint : C.coral);
          o.a = 0.95;
          o.size = 0.095;
        } else if (g < 9) {
          place(o, f, -2.2 + (Math.floor(r1 * 34) / 33) * 4.4, g === 7 ? 1.2 : -1.2, 0);
          o.c.copy(C.cream);
          o.a = 0.3;
          o.size = 0.07;
        } else {
          if (r2 < 0.6) place(o, f, -2.2 + r1 * 4.4, -1.55, 0);
          else place(o, f, -2.3, -1.55 + r1 * 3.1, 0);
          o.c.copy(C.gold);
          o.a = 0.4;
          o.size = 0.06;
        }
        break;
      }
      case 4: {
        // Define goals: a target, hit.
        const f = frames[4];
        const g = i % 10;
        if (g < 8) {
          const ring = g < 3 ? 0 : g < 6 ? 1 : 2;
          const R = [1.55, 1.02, 0.5][ring];
          const th = r1 * Math.PI * 2;
          const rr = R * (1 + 0.035 * Math.sin(t * 3 - ring * 1.2)) + (r2 - 0.5) * 0.06;
          place(o, f, Math.cos(th) * rr, Math.sin(th) * rr, (r3 - 0.5) * 0.05);
          o.c.copy(ring === 1 ? C.goldDeep : C.cream);
          o.a = 0.85;
          o.size = 0.09;
        } else if (g === 8) {
          const rr = 0.2 * Math.sqrt(r1);
          const th = r2 * Math.PI * 2;
          place(o, f, Math.cos(th) * rr, Math.sin(th) * rr, 0);
          o.c.copy(C.coral);
          o.a = 1;
          o.size = 0.11;
        } else {
          // The arrow, from the upper left into the bullseye, with fletching at its tail.
          const q = r1;
          let a = -2.3 * q;
          let b = 1.7 * q;
          if (q > 0.84) {
            const sgn = r2 < 0.5 ? 1 : -1;
            const spread = (q - 0.84) * 2.6;
            a += 0.59 * sgn * spread;
            b += 0.81 * sgn * spread;
          }
          place(o, f, a, b, -0.35 * q);
          o.c.copy(q > 0.84 ? C.goldBright : C.cream);
          o.a = 1;
          o.size = 0.09;
        }
        break;
      }
      case 5: {
        // Generate portfolio: four assets, each on its own orbit.
        const f = frames[5];
        if (i % 14 === 0) {
          const th = r1 * Math.PI * 2;
          const z = r2 * 2 - 1;
          const rr = Math.sqrt(1 - z * z) * 0.32;
          place(o, f, Math.cos(th) * rr, z * 0.32, Math.sin(th) * rr);
          o.c.copy(C.goldBright);
          o.a = 1;
          o.size = 0.1;
        } else {
          const orbit = i % 4;
          const th = r1 * Math.PI * 2 + t * (0.55 + orbit * 0.12);
          const tilt = 1.2;
          const x = Math.cos(th) * 1.6;
          const y = Math.sin(th) * 1.6 * Math.cos(tilt);
          const z = Math.sin(th) * 1.6 * Math.sin(tilt);
          const al = (orbit * Math.PI) / 4;
          place(o, f, x * Math.cos(al) - y * Math.sin(al), x * Math.sin(al) + y * Math.cos(al), z);
          o.c.copy(ASSETS[orbit]);
          o.a = 0.55 + 0.45 * r2;
          o.size = 0.095;
        }
        break;
      }
      case 6: {
        // Execute cash flow: monthly pulses moving along the bridge, on to the high ground.
        const pulse = i % 12;
        const span = 0.4;
        const u = 0.72 + fract(pulse / 12 + t * 0.055 + (r1 - 0.5) * 0.012) * span;
        pathPoint(u, o.p);
        sample(Math.min(u, 1), side, lutS);
        o.p.addScaledVector(side, (r2 - 0.5) * 1.5).addScaledVector(UP, 0.45 + r3 * 0.5);
        o.c.copy(r4 < 0.7 ? C.goldBright : C.warmWhite);
        o.a = Math.min(1, (u - 0.72) / 0.04) * Math.min(1, (0.72 + span - u) / 0.05);
        o.size = 0.1;
        break;
      }
      default: {
        // Freedom: a murmuration folding over the high ground, dark against the sunrise.
        const th = r1 * Math.PI * 2;
        const ph = Math.acos(2 * r2 - 1);
        const rad = Math.cbrt(r4);
        const x0 = Math.sin(ph) * Math.cos(th) * rad * 8;
        const y0 = Math.cos(ph) * rad * 1.9;
        const z0 = Math.sin(ph) * Math.sin(th) * rad * 4.5;
        o.p.set(
          freeCenter.x + x0 + Math.sin(y0 * 0.9 + t * 0.8) * 1.6 + Math.sin(t * 0.3) * 2.5,
          freeCenter.y + y0 + Math.sin(x0 * 0.35 + t * 1.1) * 1.4 + Math.sin(t * 0.45) * 0.8,
          freeCenter.z + z0 + Math.cos(x0 * 0.3 - t * 0.7) * 1.6,
        );
        o.c.copy(C.bird);
        o.a = 0.85;
        o.size = 0.17;
      }
    }
  };

  const pa: Particle = { p: new Vector3(), c: new Color(), size: 0, a: 0 };
  const pb: Particle = { p: new Vector3(), c: new Color(), size: 0, a: 0 };
  const write = (i: number, q: Particle) => {
    const o = i * 3;
    sPos[o] = q.p.x;
    sPos[o + 1] = q.p.y;
    sPos[o + 2] = q.p.z;
    sCol[o] = q.c.r;
    sCol[o + 1] = q.c.g;
    sCol[o + 2] = q.c.b;
    sSize[i] = q.size;
    sAlpha[i] = q.a;
  };
  const updateSwarm = (s: number, t: number) => {
    const k0 = Math.min(STEPS, Math.floor(s));
    const f = clamp01((s - k0 - 0.12) / 0.76);
    for (let i = 0; i < N; i++) {
      // Each particle leaves at its own moment, so the swarm streams across rather than jumping.
      const e = smooth(clamp01(f * 1.4 - R5[i] * 0.4));
      if (e <= 0) {
        shape(k0, i, t, pa);
        write(i, pa);
      } else if (e >= 1) {
        shape(k0 + 1, i, t, pb);
        write(i, pb);
      } else {
        shape(k0, i, t, pa);
        shape(k0 + 1, i, t, pb);
        pa.p.lerp(pb.p, e).addScaledVector(UP, Math.sin(Math.PI * e) * 1.4);
        pa.c.lerp(pb.c, e);
        pa.size += (pb.size - pa.size) * e;
        pa.a = Math.max(0.35, pa.a + (pb.a - pa.a) * e);
        write(i, pa);
      }
    }
    swarmGeo.attributes.position.needsUpdate = true;
    swarmGeo.attributes.aColor.needsUpdate = true;
    swarmGeo.attributes.aSize.needsUpdate = true;
    swarmGeo.attributes.aAlpha.needsUpdate = true;
  };

  /* ================= Labels at each end (HTML, crisp at any size) ================= */
  const proj = new Vector3();
  const placeLabel = (el: HTMLElement | null, anchor: Vector3, opacity: number) => {
    if (!el) return;
    proj.copy(anchor).project(camera);
    if (opacity <= 0.01 || proj.z > 1) {
      el.style.opacity = '0';
      return;
    }
    const x = ((proj.x + 1) / 2) * width;
    const y = ((1 - proj.y) / 2) * height;
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
  };
  const anxietyAnchor = new Vector3();
  const freedomAnchor = plateauC.clone().addScaledVector(UP, 1.3);

  /* ================= Input: drag or tilt for parallax ================= */
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!opts.reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        parallax.tx = (e.clientX / window.innerWidth) * 2 - 1;
        parallax.ty = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (e.gamma == null || e.beta == null) return;
        parallax.tx = Math.max(-1, Math.min(1, e.gamma / 25));
        parallax.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      },
      { passive: true },
    );
  }

  /* ================= Per-frame update ================= */
  let target = opts.reduced ? STEPS + 1 : 0;
  let s = target;
  let time = 0;
  const pos = new Vector3();
  const look = new Vector3();
  const tmpC = new Color();

  const update = (dt: number) => {
    // Camera
    const i0 = Math.min(STEPS, Math.floor(s));
    const f = smooth(clamp01(s - i0));
    const a = keys[i0];
    const b = keys[Math.min(STEPS + 1, i0 + 1)];
    pos.lerpVectors(a.pos, b.pos, f);
    look.lerpVectors(a.target, b.target, f);
    // The last move is a crane shot: rise up and back over the finished bridge, never through it.
    if (i0 === STEPS) pos.y += Math.sin(Math.PI * f) * 9;
    if (!opts.reduced) {
      parallax.x += (parallax.tx - parallax.x) * Math.min(1, dt * 2.5);
      parallax.y += (parallax.ty - parallax.y) * Math.min(1, dt * 2.5);
      pos.x += Math.sin(time * 0.25) * 0.4 + parallax.x * 1.2;
      pos.y += Math.sin(time * 0.33) * 0.22 - parallax.y * 0.6;
    }
    camera.position.copy(pos);
    camera.lookAt(look);
    skyMesh.position.copy(pos);

    // Dawn → sunrise as the bridge is built.
    const warm = smooth(ramp(s, 0.3, 6.5));
    tri(sky.uZenith.value, SKY.zenith, warm);
    tri(sky.uHorizon.value, SKY.horizon, warm);
    tri(sky.uBelow.value, SKY.below, warm);
    sky.uSunDir.value.set(0.06, -0.06 + 0.17 * warm, -1).normalize();
    sky.uSun.value = 0.15 + 0.85 * warm;
    fog.color.copy(tri(tmpC, SKY.horizon, warm));
    fog.density = 0.028 - 0.016 * warm;
    water.uFog.value = fog.density;
    tri(water.uColor.value, SKY.water, warm);
    tri(hemi.color, SKY.hemi, warm);
    tri(sunLight.color, SKY.sun, warm);
    sunLight.intensity = 1.3 + 1.1 * warm;

    // Water: calm, rough during "Identify risk", calm again after.
    water.uTime.value = time;
    water.uAmp.value = 0.28 + 0.95 * Math.exp(-((s - 3) ** 2) / 0.22);
    bpMat.opacity = 0.7 * (1 - ramp(s, 5.6, 1.2));

    // Broken ground locks into a solid platform once you know where you stand.
    const settle = easeOut(ramp(s, 0.45, 0.8));
    const shake = 1 - settle;
    shards.forEach((sh, n) => {
      sh.mesh.position.copy(sh.home).addScaledVector(sh.off, shake);
      sh.mesh.position.y += Math.sin(time * 1.6 + sh.ph) * 0.07 * shake;
      sh.mesh.rotation.x = (sh.rx + Math.sin(time * 1.3 + n) * 0.05) * shake;
      sh.mesh.rotation.z = (sh.rz + Math.cos(time * 1.1 + n) * 0.05) * shake;
    });
    shardEdgeMat.opacity = 0.55 * settle;
    const arrive = easeOut(ramp(s, 4.5, 1.7));
    highGround.position.y = -(topY + 4.5) * (1 - arrive);
    highGround.visible = arrive > 0.001;

    const active = Math.round(s);
    const activeWeight = active >= 1 && active <= STEPS ? 1 - Math.min(1, Math.abs(s - active) * 2) : 0;

    // Pillars and letters
    piers.forEach((p, idx) => {
      const k = idx + 1;
      const rise = easeOut(ramp(s, k - 0.9, 0.55));
      p.pier.scale.y = tiny(rise);
      p.cap.visible = rise > 0.98;
      const glow = k === active ? activeWeight : 0;
      pierEdgeMats[idx].opacity = (0.2 + 0.5 * rise) * (1 - glow) + glow;
      const sp = sprites[idx];
      // Fade letters the camera passes close to on the curves.
      const near = clamp01((sp.position.distanceTo(camera.position) - 7) / 4);
      sp.material.opacity = ramp(s, k - 0.35, 0.3) * near;
      sp.position.y = pierP[k].y + 4.5 + Math.sin(time * 1.3 + k) * 0.08;
      sp.scale.setScalar(1.05 + 0.2 * glow);
    });

    // Deck, rails and arches, span by span
    let builtU = 0;
    for (let j = 1; j <= SPANS; j++) {
      const lay = j <= STEPS ? easeOut(ramp(s, j - 0.55, 0.5)) : easeOut(ramp(s, 6.2, 0.6));
      if (lay > 0) builtU = (j - 1 + lay) / SPANS;
      for (const arch of arches[j - 1]) arch.geo.setDrawRange(0, Math.floor((arch.count / 6) * lay) * 6);
    }
    const count = Math.floor(builtU * RIB) * 24;
    deckGeo.setDrawRange(0, count);
    railGeos.forEach((g) => g.setDrawRange(0, count));

    ripples.forEach(({ ring, mat, phase }) => {
      const p = fract(time * 0.6 + phase);
      const k = Math.max(1, Math.min(STEPS, active));
      ring.position.x = pierP[k].x;
      ring.position.z = pierP[k].z;
      ring.scale.setScalar(1 + p * 2.2);
      mat.opacity = (1 - p) * 0.7 * activeWeight;
    });

    updateSwarm(s, time);
    goldMat.emissiveIntensity = 0.35 + 0.35 * ramp(s, 6.3, 0.7);

    anxietyAnchor.copy(frames[0].C).addScaledVector(UP, 1.55);
    placeLabel(opts.labels.anxiety, anxietyAnchor, 1 - ramp(s, 0.3, 0.45));
    placeLabel(opts.labels.freedom, freedomAnchor, ramp(s, 6.15, 0.6));
  };

  /* ================= Loop ================= */
  let raf = 0;
  let last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    s += (target - s) * (1 - Math.exp(-dt * 4.5));
    update(dt);
    renderer.render(scene, camera);
  };
  const renderStatic = () => {
    s = STEPS + 1;
    time = 2;
    update(0);
    renderer.render(scene, camera);
  };
  const run = () => {
    if (raf || opts.reduced) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  new ResizeObserver(() => {
    resize();
    if (opts.reduced) renderStatic();
  }).observe(canvas);
  resize();
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
  if (opts.reduced) renderStatic();
  else run();

  // Letters look best in Fraunces; redraw once it's ready.
  if (document.fonts) {
    void document.fonts.load('600 150px Fraunces').then(() => {
      letterTextures.forEach((tex, i) => {
        drawLetter(tex.image as HTMLCanvasElement, LETTERS[i]);
        tex.needsUpdate = true;
      });
      if (opts.reduced) renderStatic();
    });
  }

  return {
    setProgress(next: number) {
      target = opts.reduced ? STEPS + 1 : Math.max(0, Math.min(STEPS + 1, next));
    },
    jump(next: number) {
      target = s = Math.max(0, Math.min(STEPS + 1, next));
      time += 1;
      update(1 / 60);
      renderer.render(scene, camera);
    },
  };
}

/* ================= Letter badges ================= */

function drawLetter(c: HTMLCanvasElement, letter: string) {
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const size = c.width;
  ctx.clearRect(0, 0, size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0, 45, 30, 0.95)');
  g.addColorStop(0.78, 'rgba(0, 26, 17, 0.9)');
  g.addColorStop(1, 'rgba(0, 26, 17, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = size * 0.025;
  ctx.strokeStyle = '#d8a649';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e1be7d';
  ctx.font = `600 ${size * 0.5}px Fraunces, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, size / 2, size / 2 + size * 0.03);
}

function letterTexture(letter: string): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  drawLetter(c, letter);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
