import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  EdgesGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
} from 'three';

/*
 * The BRIDGE, built as you scroll: from financial anxiety to financial freedom.
 *
 * Progress `s` runs from 0 (intro) through 1–6 (one per step) to 7 (complete).
 * The bridge runs away from the camera along -z: a stormy cliff behind you,
 * a golden city at sunrise ahead. Each pillar carries a floating hint of what
 * its step does, and a traveller walks across as you go.
 */

const GOLD = 0xd8a649;
const GOLD_SOFT = 0xe1be7d;
const SPAN = 7;
const STEPS = 6;
const DECK_Y = 2.2;
const DECK_TOP = DECK_Y + 0.16;
const PIER_BASE = -4;
const FAR_Z = -(STEPS + 1) * SPAN;
const LETTERS = ['B', 'R', 'I', 'D', 'G', 'E'];
const ASSET_COLORS = ['#9be7c4', '#ece6d8', '#6fa8ff', '#d8a649'];

// Cold (anxiety) and warm (freedom) palettes, blended as you cross.
const COLD = { fog: new Color(0x08161d), water: new Color(0x6d8c9b), hemi: new Color(0x8fa6bd), sun: new Color(0x9fb4c8) };
const WARM = { fog: new Color(0x3a2913), water: new Color(GOLD), hemi: new Color(0xfff0d2), sun: new Color(0xffd28a) };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (s: number, start: number, len: number) => clamp01((s - start) / len);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeBack = (t: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return t <= 0 ? 0 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const tiny = (v: number) => Math.max(0.0001, v);

export interface BridgeScene {
  setProgress(s: number): void;
  /** Jump straight to a progress value, skipping the easing (used by ?s= for checks). */
  jump(s: number): void;
}

export interface BridgeOptions {
  reduced: boolean;
  labels: { anxiety: string; freedom: string };
  rtl: boolean;
}

interface Pier {
  pier: Mesh;
  pierEdges: LineBasicMaterial;
  cap: Mesh;
  mast: Mesh;
  cables: LineBasicMaterial;
  sprite: Sprite;
  height: number;
}

export function mountBridgeScene(canvas: HTMLCanvasElement, opts: BridgeOptions): BridgeScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const stage = canvas.parentElement;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const scene = new Scene();
  const fog = new FogExp2(COLD.fog.getHex(), 0.022);
  scene.fog = fog;
  const camera = new PerspectiveCamera(50, 1, 0.1, 220);

  const hemi = new HemisphereLight(COLD.hemi.getHex(), 0x00281a, 1.0);
  scene.add(hemi);
  const sunLight = new DirectionalLight(COLD.sun.getHex(), 1.4);
  sunLight.position.set(4, 10, -30);
  scene.add(sunLight);
  const fill = new DirectionalLight(0xffe2a8, 0.7);
  fill.position.set(8, 14, 10);
  scene.add(fill);

  /* ================= Water: points riding slow waves ================= */
  const cols = small ? 64 : 110;
  const rows = small ? 120 : 180;
  const waterW = 80;
  const waterD = 140;
  const wPos = new Float32Array(cols * rows * 3);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = (i * cols + j) * 3;
      wPos[k] = -waterW / 2 + (j / (cols - 1)) * waterW + (i % 2) * (waterW / cols / 2);
      wPos[k + 1] = 0;
      wPos[k + 2] = 16 - (i / (rows - 1)) * waterD;
    }
  }
  const waterGeo = new BufferGeometry();
  waterGeo.setAttribute('position', new BufferAttribute(wPos, 3));
  const water = {
    uTime: { value: 0 },
    uAmp: { value: 0.3 },
    uSize: { value: (small ? 3.2 : 2.6) * dpr },
    uMax: { value: 7 * dpr },
    uColor: { value: COLD.water.clone() },
    uFog: { value: 0.022 },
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
            float glow = 0.45 + 0.85 * clamp(vH * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(uColor * glow, a * fog * 0.9);
          }`,
      }),
    ),
  );

  /* ================= Sunrise behind the city ================= */
  const sun = new Sprite(
    new SpriteMaterial({ map: glowTexture(), color: 0xffcf7a, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }),
  );
  sun.scale.setScalar(46);
  sun.position.set(0, -6, FAR_Z - 60);
  scene.add(sun);

  /* ================= Blueprint: the planned bridge in gold dots ================= */
  const bp: number[] = [];
  const dotted = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, step: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      bp.push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t);
    }
  };
  for (const x of [-1.3, 1.3]) dotted(x, DECK_Y, 0, x, DECK_Y, FAR_Z, 0.55);
  for (let k = 1; k <= STEPS; k++) {
    const z = -k * SPAN;
    for (const x of [-0.6, 0.6]) dotted(x, 0, z, x, DECK_Y, z, 0.45);
    dotted(0, DECK_TOP, z, 0, DECK_TOP + 3.3, z, 0.45);
  }
  const bpGeo = new BufferGeometry();
  bpGeo.setAttribute('position', new BufferAttribute(new Float32Array(bp), 3));
  const bpMat = new PointsMaterial({
    color: GOLD_SOFT,
    size: 0.16,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  scene.add(new Points(bpGeo, bpMat));

  /* ================= The start: a cliff of financial anxiety ================= */
  const rockCold = new MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.95, metalness: 0.05, flatShading: true });
  const rockWarm = new MeshStandardMaterial({ color: 0x3d3830, roughness: 0.95, metalness: 0.05, flatShading: true });
  const makeCliff = (zFront: number, depth: number, mat: MeshStandardMaterial, dir: 1 | -1) => {
    const g = new Group();
    const slab = new Mesh(new BoxGeometry(6.4, 1.4, depth), mat);
    slab.position.set(0, DECK_TOP - 0.7, zFront + (dir * depth) / 2);
    g.add(slab);
    for (let i = 0; i < 11; i++) {
      const r = 1.3 + rnd() * 1.3;
      const rock = new Mesh(new DodecahedronGeometry(r, 0), mat);
      rock.position.set((rnd() - 0.5) * 6.5, -3.2 + rnd() * 3.6, zFront + dir * (0.6 + rnd() * (depth - 1)));
      rock.scale.set(1, 1.2 + rnd() * 0.6, 1);
      rock.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      g.add(rock);
    }
    scene.add(g);
    return g;
  };
  makeCliff(0, 10, rockCold, 1);

  // Storm cloud over the start, with rain and the odd flash of lightning.
  const cloudMat = new MeshStandardMaterial({
    color: 0x4a5663,
    emissive: 0xaab8ff,
    emissiveIntensity: 0,
    roughness: 1,
    flatShading: true,
    transparent: true,
    opacity: 0.95,
  });
  const cloud = new Group();
  const blobs: [number, number, number, number][] = [
    [0, 0, 0, 1.5],
    [1.4, -0.2, 0.3, 1.15],
    [-1.4, -0.15, 0.2, 1.2],
    [0.6, 0.55, -0.3, 1.05],
    [-0.7, 0.5, 0.4, 1.0],
    [2.4, -0.4, -0.2, 0.85],
    [-2.4, -0.35, -0.1, 0.9],
  ];
  for (const [x, y, z, r] of blobs) {
    const blob = new Mesh(new IcosahedronGeometry(r, 1), cloudMat);
    blob.position.set(x, y, z);
    cloud.add(blob);
  }
  cloud.scale.setScalar(0.75);
  cloud.position.set(-0.5, 7.4, 4.5);
  scene.add(cloud);
  const flash = new PointLight(0xb8c6ff, 0, 22, 1.6);
  flash.position.set(-0.5, 6.4, 4.5);
  scene.add(flash);
  const boltSegments = 8;
  const boltMat = new LineBasicMaterial({ color: 0xe8eeff, transparent: true, opacity: 0 });
  const boltGeo = new BufferGeometry();
  boltGeo.setAttribute('position', new BufferAttribute(new Float32Array(boltSegments * 6), 3));
  scene.add(new LineSegments(boltGeo, boltMat));
  const reshapeBolt = () => {
    const arr = boltGeo.attributes.position.array as Float32Array;
    let x = -1.6 + rnd() * 0.6;
    let y = 6.6;
    const z = 4.7;
    for (let i = 0; i < boltSegments; i++) {
      const nx = x + (rnd() - 0.5) * 0.7;
      const ny = y - 0.5;
      arr.set([x, y, z, nx, ny, z], i * 6);
      x = nx;
      y = ny;
    }
    boltGeo.attributes.position.needsUpdate = true;
  };
  let nextFlash = 1.2;
  let flashUntil = 0;

  const rainCount = small ? 90 : 150;
  const rainPos = new Float32Array(rainCount * 6);
  const rainGeo = new BufferGeometry();
  rainGeo.setAttribute('position', new BufferAttribute(rainPos, 3));
  for (let i = 0; i < rainCount; i++) {
    const x = (rnd() - 0.5) * 8;
    const y = DECK_TOP + rnd() * 4.6;
    const z = -1 + rnd() * 9;
    rainPos.set([x, y, z, x - 0.08, y + 0.45, z], i * 6);
  }
  const rainMat = new LineBasicMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.4 });
  scene.add(new LineSegments(rainGeo, rainMat));

  /* ================= The end: a green clifftop and a city at sunrise ================= */
  makeCliff(FAR_Z, 12, rockWarm, -1);
  const grass = new Mesh(new BoxGeometry(6.6, 0.3, 12.2), new MeshStandardMaterial({ color: 0x3d7a3e, roughness: 0.9 }));
  grass.position.set(0, DECK_TOP - 0.12, FAR_Z - 6);
  scene.add(grass);
  const treeMat = new MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.85, flatShading: true });
  const treeGeo = new ConeGeometry(0.55, 1.7, 7);
  for (const [x, z] of [
    [-2.7, -1.5],
    [-2.4, -4],
    [2.6, -2.2],
    [2.8, -5.2],
    [-2.8, -7.5],
    [2.5, -8.6],
  ]) {
    const tree = new Mesh(treeGeo, treeMat);
    tree.position.set(x, DECK_TOP + 0.8, FAR_Z + z);
    scene.add(tree);
  }

  const cityMat = new MeshStandardMaterial({
    color: 0x223038,
    emissive: 0xffc46b,
    emissiveMap: windowTexture(),
    emissiveIntensity: 0.1,
    roughness: 0.5,
    metalness: 0.6,
  });
  for (let i = 0; i < 16; i++) {
    const x = -10 + i * 1.35 + (rnd() - 0.5) * 0.6;
    const centre = 1 - Math.min(1, Math.abs(x) / 10);
    const z = -16 - rnd() * 12;
    const w = 0.9 + rnd() * 0.9;
    const h = 2.5 + rnd() * 4 + centre * 6;
    const geo = new BoxGeometry(w, h, w);
    const uv = geo.attributes.uv as BufferAttribute;
    for (let j = 0; j < uv.count; j++) uv.setY(j, uv.getY(j) * (h / 3));
    const tower = new Mesh(geo, cityMat);
    tower.position.set(x, DECK_TOP - 1 + h / 2, FAR_Z + z);
    scene.add(tower);
  }
  const spire = new Mesh(new CylinderGeometry(0.08, 1.0, 16, 8), cityMat);
  spire.position.set(1.2, DECK_TOP - 1 + 8, FAR_Z - 22);
  scene.add(spire);

  // Labels above each end.
  const anxietyLabel = textSprite(opts.labels.anxiety, opts.rtl, '#c9d4de');
  anxietyLabel.position.set(0.9, DECK_TOP + 3.3, 0);
  anxietyLabel.scale.multiplyScalar(0.85);
  scene.add(anxietyLabel);
  const freedomLabel = textSprite(opts.labels.freedom, opts.rtl, '#f3d79c');
  freedomLabel.position.set(0, DECK_TOP + 4.2, FAR_Z - 3);
  freedomLabel.material.depthTest = false;
  freedomLabel.renderOrder = 10;
  freedomLabel.scale.multiplyScalar(2.3);
  scene.add(freedomLabel);

  /* ================= Six pillars, one per step ================= */
  const pierMat = new MeshStandardMaterial({ color: 0x0f3d2c, roughness: 0.5, metalness: 0.4 });
  const goldMat = new MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.8 });
  const pierHeight = DECK_Y - 0.2 - PIER_BASE;
  const pierGeo = new BoxGeometry(1.2, pierHeight, 1.2);
  pierGeo.translate(0, pierHeight / 2, 0);
  const pierEdgeGeo = new EdgesGeometry(pierGeo);
  const capGeo = new BoxGeometry(1.7, 0.2, 1.7);
  const mastH = 3.3;
  const mastGeo = new BoxGeometry(0.26, mastH, 0.26);
  mastGeo.translate(0, mastH / 2, 0);
  const cablePts: number[] = [];
  const mastTop = DECK_TOP + mastH;
  for (const x of [-1.25, 1.25]) {
    for (const dz of [-3.1, -2.1, -1.1, 1.1, 2.1, 3.1]) cablePts.push(0, mastTop, 0, x, DECK_Y + 0.2, dz);
  }
  const cableGeo = new BufferGeometry();
  cableGeo.setAttribute('position', new BufferAttribute(new Float32Array(cablePts), 3));

  const letterTextures = LETTERS.map((l) => letterTexture(l));
  const piers: Pier[] = [];
  for (let k = 1; k <= STEPS; k++) {
    const z = -k * SPAN;
    const pier = new Mesh(pierGeo, pierMat);
    pier.position.set(0, PIER_BASE, z);
    const pierEdges = new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.3 });
    pier.add(new LineSegments(pierEdgeGeo, pierEdges));
    scene.add(pier);
    const cap = new Mesh(capGeo, goldMat);
    cap.position.set(0, DECK_Y - 0.25, z);
    scene.add(cap);
    const mast = new Mesh(mastGeo, goldMat);
    mast.position.set(0, DECK_TOP, z);
    scene.add(mast);
    const cables = new LineBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0 });
    const cableLines = new LineSegments(cableGeo, cables);
    cableLines.position.z = z;
    scene.add(cableLines);
    const sprite = new Sprite(new SpriteMaterial({ map: letterTextures[k - 1], transparent: true, depthWrite: false, opacity: 0 }));
    sprite.scale.setScalar(1.6);
    sprite.position.set(0, mastTop + 1.25, z);
    scene.add(sprite);
    piers.push({ pier, pierEdges, cap, mast, cables, sprite, height: pierHeight });
  }

  /* ================= Deck: seven spans, each laid once its pillar stands ================= */
  const deckMat = new MeshStandardMaterial({ color: 0x123f2f, roughness: 0.45, metalness: 0.45 });
  const railMat = new MeshBasicMaterial({ color: GOLD });
  const deckGeo = new BoxGeometry(2.6, 0.32, SPAN);
  deckGeo.translate(0, 0, -SPAN / 2);
  const railGeo = new BoxGeometry(0.07, 0.08, SPAN);
  railGeo.translate(0, 0, -SPAN / 2);
  const decks: Mesh[] = [];
  for (let k = 1; k <= STEPS + 1; k++) {
    const deck = new Mesh(deckGeo, deckMat);
    deck.position.set(0, DECK_Y, -(k - 1) * SPAN);
    for (const x of [-1.3, 1.3]) {
      const rail = new Mesh(railGeo, railMat);
      rail.position.set(x, 0.2, 0);
      deck.add(rail);
    }
    deck.scale.z = 0.0001;
    scene.add(deck);
    decks.push(deck);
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

  /* ================= Step hints: what each stage does ================= */
  // Each hint floats beside its pillar on a gold disc, turned toward the camera.
  const hintPos = (k: number) => new Vector3(2.5, DECK_TOP + 1.35, -k * SPAN - 2.2);
  const plateMat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.18, side: DoubleSide, depthWrite: false });
  const plateEdgeMat = new MeshBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0.7, side: DoubleSide });
  const makeHint = (k: number) => {
    const g = new Group();
    g.position.copy(hintPos(k));
    const plate = new Mesh(new CircleGeometry(1.25, 40), plateMat);
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = -0.95;
    g.add(plate);
    const rim = new Mesh(new RingGeometry(1.22, 1.3, 48), plateEdgeMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = -0.94;
    g.add(rim);
    g.scale.setScalar(0.0001);
    scene.add(g);
    return g;
  };
  const glossy = (color: number) => new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.3 });

  // B — Baseline: your numbers as a bar chart, with a magnifier scanning them.
  const hintB = makeHint(1);
  const barColors = [0x9be7c4, 0xece6d8, 0xe07a5f, GOLD];
  const barHeights = [1.5, 1.05, 0.7, 1.25];
  const bars = barColors.map((c, i) => {
    const geo = new BoxGeometry(0.3, 1, 0.3);
    geo.translate(0, 0.5, 0);
    const bar = new Mesh(geo, glossy(c));
    bar.position.set(-0.6 + i * 0.4, -0.92, 0);
    hintB.add(bar);
    return bar;
  });
  const magnifier = new Group();
  const lens = new Mesh(new TorusGeometry(0.3, 0.05, 10, 32), goldMat);
  const handle = new Mesh(new CylinderGeometry(0.04, 0.04, 0.45, 8), goldMat);
  handle.position.set(0.3, -0.3, 0);
  handle.rotation.z = Math.PI / 4;
  const glass = new Mesh(new CircleGeometry(0.27, 24), new MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.25 }));
  magnifier.add(lens, handle, glass);
  magnifier.position.set(0, 0.25, 0.35);
  hintB.add(magnifier);

  // R — Reserve: months of expenses stacked as coins, inside a shield.
  const hintR = makeHint(2);
  const coinGeo = new CylinderGeometry(0.17, 0.17, 0.07, 20);
  const coins: Mesh[] = [];
  [3, 4, 5, 6, 5, 4].forEach((n, i) => {
    const x = -0.45 + (i % 3) * 0.45;
    const z = i < 3 ? -0.22 : 0.22;
    for (let j = 0; j < n; j++) {
      const coin = new Mesh(coinGeo, goldMat);
      coin.position.set(x, -0.9 + j * 0.075, z);
      hintR.add(coin);
      coins.push(coin);
    }
  });
  const shieldMat = new LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.4, depthWrite: false });
  const shield = new LineSegments(new WireframeGeometry(new IcosahedronGeometry(1.35, 1)), shieldMat);
  shield.position.y = -0.3;
  hintR.add(shield);

  // I — Identify Risk: a risk gauge with a nervous needle.
  const hintI = makeHint(3);
  for (const [color, start] of [
    [0x58c27d, Math.PI * (2 / 3)],
    [0xe8b84a, Math.PI / 3],
    [0xe0604f, 0],
  ] as [number, number][]) {
    const arc = new Mesh(
      new RingGeometry(0.78, 1.0, 20, 1, start + 0.03, Math.PI / 3 - 0.06),
      new MeshBasicMaterial({ color, side: DoubleSide }),
    );
    arc.position.y = -0.35;
    hintI.add(arc);
  }
  const needleGeo = new BoxGeometry(0.05, 0.85, 0.05);
  needleGeo.translate(0, 0.42, 0);
  const needle = new Mesh(needleGeo, new MeshBasicMaterial({ color: 0xf4f1ea }));
  needle.position.set(0, -0.35, 0.03);
  hintI.add(needle);
  const hub = new Mesh(new CircleGeometry(0.1, 20), goldMat);
  hub.position.set(0, -0.35, 0.05);
  hintI.add(hub);

  // D — Define Goals: a target, and an arrow that finds the centre.
  const hintD = makeHint(4);
  const targetBack = new Mesh(new CircleGeometry(1.0, 40), new MeshBasicMaterial({ color: 0x0f2a20, side: DoubleSide }));
  targetBack.position.y = -0.1;
  hintD.add(targetBack);
  for (const [inner, outer, color] of [
    [0.72, 0.9, 0xece6d8],
    [0.42, 0.58, GOLD],
  ] as [number, number, number][]) {
    const ring = new Mesh(new RingGeometry(inner, outer, 40), new MeshBasicMaterial({ color, side: DoubleSide }));
    ring.position.set(0, -0.1, 0.01);
    hintD.add(ring);
  }
  const bull = new Mesh(new CircleGeometry(0.25, 32), new MeshBasicMaterial({ color: 0xe07a5f, side: DoubleSide }));
  bull.position.set(0, -0.1, 0.02);
  hintD.add(bull);
  const arrow = new Group();
  const shaft = new Mesh(new CylinderGeometry(0.03, 0.03, 1.3, 8), new MeshBasicMaterial({ color: 0xf4f1ea }));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.65;
  const fletch = new Mesh(new ConeGeometry(0.12, 0.25, 3), goldMat);
  fletch.rotation.x = -Math.PI / 2;
  fletch.position.z = 1.25;
  arrow.add(shaft, fletch);
  arrow.position.set(0, -0.1, 0.03);
  arrow.rotation.set(-0.25, 0.35, 0);
  hintD.add(arrow);

  // G — Generate Portfolio: an allocation ring, plus asset badges orbiting the pillar.
  const hintG = makeHint(5);
  const donut = new Group();
  let acc = 0;
  [0.2, 0.25, 0.35, 0.2].forEach((share, i) => {
    const seg = new Mesh(
      new RingGeometry(0.5, 0.95, 32, 1, acc * Math.PI * 2 + 0.03, share * Math.PI * 2 - 0.06),
      new MeshBasicMaterial({ color: new Color(ASSET_COLORS[i]), side: DoubleSide }),
    );
    donut.add(seg);
    acc += share;
  });
  donut.position.y = -0.1;
  hintG.add(donut);
  const badges = ['cash', 'property', 'stocks', 'gold'].map((icon, i) => {
    const badge = new Sprite(new SpriteMaterial({ map: badgeTexture(icon, ASSET_COLORS[i]), transparent: true, depthWrite: false }));
    badge.scale.setScalar(0.0001);
    scene.add(badge);
    return badge;
  });
  const orbitCenter = new Vector3(0, DECK_TOP + 2.2, -5 * SPAN);

  // E — Execute Cash Flow: a 12-month cycle with a coin that keeps turning.
  const hintE = makeHint(6);
  const monthGeo = new IcosahedronGeometry(0.08, 1);
  const monthOff = new MeshBasicMaterial({ color: 0x5b6f66 });
  const monthOn = new MeshBasicMaterial({ color: 0xffd98a });
  const months = Array.from({ length: 12 }, (_, i) => {
    const a = Math.PI / 2 - (i / 12) * Math.PI * 2;
    const m = new Mesh(monthGeo, monthOff);
    m.position.set(Math.cos(a) * 0.9, -0.1 + Math.sin(a) * 0.9, 0);
    hintE.add(m);
    return m;
  });
  const cycleRing = new Mesh(
    new RingGeometry(0.88, 0.92, 64),
    new MeshBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0.4, side: DoubleSide }),
  );
  cycleRing.position.y = -0.1;
  hintE.add(cycleRing);
  const bigCoinGeo = new CylinderGeometry(0.42, 0.42, 0.09, 32);
  bigCoinGeo.rotateX(Math.PI / 2);
  const bigCoin = new Mesh(bigCoinGeo, goldMat);
  bigCoin.position.y = -0.1;
  hintE.add(bigCoin);

  const hints = [hintB, hintR, hintI, hintD, hintG, hintE];

  /* ================= Cash flowing across the deck ================= */
  const flowCount = small ? 70 : 110;
  const flowPos = new Float32Array(flowCount * 3);
  const flowAlpha = new Float32Array(flowCount);
  const flowSpeed = new Float32Array(flowCount);
  for (let i = 0; i < flowCount; i++) {
    flowPos[i * 3] = (rnd() - 0.5) * 1.9;
    flowPos[i * 3 + 1] = DECK_Y + 0.35 + rnd() * 0.35;
    flowPos[i * 3 + 2] = rnd() * FAR_Z;
    flowSpeed[i] = 4 + rnd() * 3;
  }
  const flowGeo = new BufferGeometry();
  flowGeo.setAttribute('position', new BufferAttribute(flowPos, 3));
  flowGeo.setAttribute('aAlpha', new BufferAttribute(flowAlpha, 1));
  const flow = new Points(
    flowGeo,
    new ShaderMaterial({
      uniforms: { uSize: { value: 5 * dpr }, uColor: { value: new Color(0xffd98a) } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        uniform float uSize;
        varying float vA;
        void main() {
          vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(uSize * (10.0 / -mv.z), 0.0, uSize * 1.6);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vA);
        }`,
    }),
  );
  flow.frustumCulled = false;
  scene.add(flow);

  /* ================= The traveller ================= */
  const suit = new MeshStandardMaterial({ color: 0x1a2738, roughness: 0.55, metalness: 0.2 });
  const traveller = new Group();
  const torso = new Mesh(new CapsuleGeometry(0.17, 0.4, 4, 10), suit);
  torso.position.y = 0.82;
  const head = new Mesh(new IcosahedronGeometry(0.13, 2), new MeshStandardMaterial({ color: 0xc89a74, roughness: 0.7 }));
  head.position.y = 1.24;
  const legGeo = new BoxGeometry(0.11, 0.55, 0.12);
  legGeo.translate(0, -0.27, 0);
  const legL = new Mesh(legGeo, suit);
  const legR = new Mesh(legGeo, suit);
  legL.position.set(-0.08, 0.56, 0);
  legR.position.set(0.08, 0.56, 0);
  const briefcase = new Mesh(new BoxGeometry(0.06, 0.17, 0.24), goldMat);
  briefcase.position.set(0.25, 0.5, 0);
  traveller.add(torso, head, legL, legR, briefcase);
  scene.add(traveller);
  const waypoint = (i: number) => (i <= 0 ? 2.2 : i >= STEPS + 1 ? FAR_Z - 3 : -i * SPAN + 2.6);
  let walkPhase = 0;
  let lastTz = waypoint(0);

  /* ================= Camera path ================= */
  let portrait = true;
  let width = 1;
  let height = 1;
  const keyframe = (i: number) => {
    if (i <= 0) {
      return portrait
        ? { pos: new Vector3(3.2, 6.4, 13), target: new Vector3(0, 3.2, -30) }
        : { pos: new Vector3(6, 6, 15), target: new Vector3(0, -0.5, -16) };
    }
    if (i >= STEPS + 1) {
      return portrait
        ? { pos: new Vector3(12, 15, 15), target: new Vector3(0, 5, -32) }
        : { pos: new Vector3(24, 15, 4), target: new Vector3(0, 4, -28) };
    }
    const z = -i * SPAN;
    const sway = i % 2 ? 1 : 0;
    return portrait
      ? { pos: new Vector3(5.6 + sway * 1.2, 7.2 - sway * 0.5, z + 13.5), target: new Vector3(0.6, 3.6, z - 1.5) }
      : { pos: new Vector3(9 + sway * 1.5, 7.4 - sway * 0.5, z + 14), target: new Vector3(0, 3.8, z - 1) };
  };
  let frames = Array.from({ length: STEPS + 2 }, (_, i) => keyframe(i));
  const pos = new Vector3();
  const look = new Vector3();

  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    portrait = height >= width;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = portrait ? 56 : 42;
    const shiftX = portrait ? 0 : (opts.rtl ? 0.14 : -0.14) * width;
    const shiftY = (portrait ? 0.11 : 0.03) * height;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    camera.updateProjectionMatrix();
    frames = Array.from({ length: STEPS + 2 }, (_, i) => keyframe(i));
  };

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
  let builtZ = 0;
  const tmp = new Vector3();

  const update = (dt: number) => {
    // Camera
    const i0 = Math.min(STEPS, Math.floor(s));
    const f = smooth(clamp01(s - i0));
    const a = frames[i0];
    const b = frames[Math.min(STEPS + 1, i0 + 1)];
    pos.lerpVectors(a.pos, b.pos, f);
    look.lerpVectors(a.target, b.target, f);
    if (!opts.reduced) {
      parallax.x += (parallax.tx - parallax.x) * Math.min(1, dt * 2.5);
      parallax.y += (parallax.ty - parallax.y) * Math.min(1, dt * 2.5);
      pos.x += Math.sin(time * 0.25) * 0.45 + parallax.x * 1.3;
      pos.y += Math.sin(time * 0.33) * 0.25 - parallax.y * 0.7;
    }
    camera.position.copy(pos);
    camera.lookAt(look);

    // From anxiety to freedom: the sky warms and the sun rises as you cross.
    const warm = smooth(ramp(s, 0.4, 6.4));
    stage?.style.setProperty('--warm', warm.toFixed(3));
    fog.color.lerpColors(COLD.fog, WARM.fog, warm);
    fog.density = 0.03 - 0.016 * warm;
    water.uFog.value = fog.density;
    water.uColor.value.lerpColors(COLD.water, WARM.water, warm);
    hemi.color.lerpColors(COLD.hemi, WARM.hemi, warm);
    sunLight.color.lerpColors(COLD.sun, WARM.sun, warm);
    sunLight.intensity = 1.2 + 1.2 * warm;
    sun.position.y = -8 + 22 * warm;
    sun.material.opacity = 0.25 + 0.75 * warm;
    cityMat.emissiveIntensity = 0.12 + 0.85 * warm;

    // The storm over the start clears as you build.
    const calm = 1 - ramp(s, 0.5, 2.2);
    cloud.visible = calm > 0.01;
    cloudMat.opacity = 0.95 * calm;
    cloud.position.y = 7.4 + (1 - calm) * 3;
    cloud.position.x = -0.5 + Math.sin(time * 0.2) * 0.3;
    rainMat.opacity = 0.55 * calm;
    if (calm > 0.01) {
      for (let i = 0; i < rainCount; i++) {
        const o = i * 6;
        let y = rainPos[o + 1] - 11 * dt;
        if (y < DECK_TOP - 0.5) y += 4.8;
        rainPos[o + 1] = y;
        rainPos[o + 4] = y + 0.45;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    if (!opts.reduced && calm > 0.3 && time > nextFlash) {
      reshapeBolt();
      flashUntil = time + 0.16;
      nextFlash = time + 1.8 + rnd() * 3.2;
    }
    const flashing = time < flashUntil && calm > 0.3;
    flash.intensity = flashing ? 40 * calm : 0;
    cloudMat.emissiveIntensity = flashing ? 0.9 : 0;
    boltMat.opacity = flashing ? calm : 0;
    anxietyLabel.material.opacity = 0.95 * (1 - ramp(s, 0.6, 0.7));
    freedomLabel.material.opacity = 0.35 + 0.65 * ramp(s, 6.0, 0.8);

    // Water: calm, rough during "Identify Risk", calm again after.
    water.uTime.value = time;
    water.uAmp.value = 0.28 + 0.95 * Math.exp(-((s - 3) ** 2) / 0.22);
    bpMat.opacity = 0.75 * (1 - ramp(s, 5.6, 1.2));

    const active = Math.round(s);
    const activeWeight = active >= 1 && active <= STEPS ? 1 - Math.min(1, Math.abs(s - active) * 2) : 0;

    // Pillars, masts, cables, letters
    piers.forEach((p, idx) => {
      const k = idx + 1;
      const rise = easeOut(ramp(s, k - 0.9, 0.55));
      p.pier.scale.y = tiny(rise);
      p.cap.visible = rise > 0.01;
      p.cap.position.y = PIER_BASE + p.height * rise - 0.05;
      p.cap.scale.setScalar(tiny(rise));
      const mast = easeBack(ramp(s, k - 0.45, 0.4));
      p.mast.scale.set(1, tiny(mast), 1);
      p.mast.visible = mast > 0.01;
      p.cables.opacity = 0.6 * ramp(s, k - 0.3, 0.3);
      const glow = k === active ? activeWeight : 0;
      p.pierEdges.opacity = (0.2 + 0.5 * rise) * (1 - glow) + glow;
      p.sprite.material.opacity = ramp(s, k - 0.35, 0.3);
      p.sprite.position.y = mastTop + 1.25 + Math.sin(time * 1.3 + k) * 0.12;
      p.sprite.scale.setScalar(1.4 + 0.3 * glow);
    });

    // Deck spans
    builtZ = 0;
    decks.forEach((d, idx) => {
      const k = idx + 1;
      const lay = k <= STEPS ? easeOut(ramp(s, k - 0.55, 0.5)) : easeOut(ramp(s, 6.2, 0.6));
      d.scale.z = tiny(lay);
      d.visible = lay > 0.001;
      if (lay > 0) builtZ = -(k - 1) * SPAN - SPAN * lay;
    });

    ripples.forEach(({ ring, mat, phase }) => {
      const p = (time * 0.6 + phase) % 1;
      ring.position.z = -Math.max(1, Math.min(STEPS, active)) * SPAN;
      ring.scale.setScalar(1 + p * 2.2);
      mat.opacity = (1 - p) * 0.7 * activeWeight;
    });

    // Hints: grow in with their pillar, float, face the camera, and do their thing.
    hints.forEach((h, idx) => {
      const k = idx + 1;
      const grow = easeBack(ramp(s, k - 0.5, 0.45));
      const focus = k === active ? 1 : k < active ? 0.6 : 0.8;
      h.scale.setScalar(tiny(grow * focus));
      h.visible = grow > 0.01;
      h.position.y = DECK_TOP + 1.35 + Math.sin(time * 1.1 + k) * 0.1;
      tmp.subVectors(camera.position, h.position);
      h.rotation.y = Math.atan2(tmp.x, tmp.z);
    });

    // B: bars rise, magnifier scans
    const barsUp = easeOut(ramp(s, 0.75, 0.5));
    bars.forEach((bar, i) => (bar.scale.y = tiny(barHeights[i] * barsUp * (1 + 0.04 * Math.sin(time * 2 + i)))));
    magnifier.position.x = Math.sin(time * 1.1) * 0.65;
    magnifier.position.y = 0.2 + Math.cos(time * 2.2) * 0.08;

    // R: coins stack up month by month; the shield turns
    const stacked = Math.floor(ramp(s, 1.6, 0.6) * coins.length + 0.001);
    coins.forEach((coin, i) => (coin.visible = i < stacked));
    shield.rotation.y += dt * 0.25;
    shieldMat.opacity = 0.25 + 0.2 * Math.sin(time * 2);

    // I: the needle swings, harder while the water is rough
    const nerves = 0.35 + 0.65 * Math.exp(-((s - 3) ** 2) / 0.3);
    needle.rotation.z = Math.sin(time * 1.9) * 1.1 * nerves + Math.sin(time * 7.3) * 0.12 * nerves;

    // D: the arrow flies in and lands in the bullseye
    const hit = easeOut(ramp(s, 3.65, 0.4));
    arrow.position.z = 0.03 + (1 - hit) * 4;
    arrow.position.x = (1 - hit) * 1.2;
    arrow.visible = hit > 0.01;
    bull.scale.setScalar(1 + (hit > 0.98 ? 0.12 * Math.max(0, Math.sin(time * 4)) : 0));

    // G: the allocation ring turns; badges orbit the pillar
    donut.rotation.z = time * 0.35;
    const orbitIn = easeBack(ramp(s, 4.4, 0.5)) * (1 - 0.45 * ramp(s, 5.35, 0.5));
    badges.forEach((badge, i) => {
      const ang = time * 0.5 + (i * Math.PI) / 2;
      badge.position.set(
        orbitCenter.x + Math.cos(ang) * 2.3,
        orbitCenter.y + Math.sin(ang) * 0.75 + Math.sin(time * 1.6 + i) * 0.06,
        orbitCenter.z + Math.sin(ang) * 2.2,
      );
      badge.scale.setScalar(tiny(0.95 * orbitIn));
      badge.visible = orbitIn > 0.01;
    });

    // E: the month ticks round, the coin keeps turning
    const month = Math.floor(time * 2.2) % 12;
    months.forEach((m, i) => {
      m.material = i === month ? monthOn : monthOff;
      m.scale.setScalar(i === month ? 1.8 : 1);
    });
    bigCoin.rotation.y = time * 2.4;

    // Cash flow across whatever deck exists
    const fl = ramp(s, 5.35, 0.5);
    for (let i = 0; i < flowCount; i++) {
      let z = flowPos[i * 3 + 2] - flowSpeed[i] * dt;
      if (z < FAR_Z) z = 0;
      flowPos[i * 3 + 2] = z;
      const onDeck = z >= builtZ ? 1 : 0;
      const edgeFade = Math.min(1, -z / 2) * Math.min(1, (z - FAR_Z) / 2);
      flowAlpha[i] = fl * onDeck * edgeFade * 0.95;
    }
    flowGeo.attributes.position.needsUpdate = true;
    flowGeo.attributes.aAlpha.needsUpdate = true;

    // The traveller walks from the stormy cliff to the city
    const ti = Math.min(STEPS, Math.floor(s));
    const tf = clamp01(s - ti);
    const tz = waypoint(ti) + (waypoint(ti + 1) - waypoint(ti)) * tf;
    const speed = dt > 0 ? Math.abs(tz - lastTz) / dt : 0;
    lastTz = tz;
    const moving = Math.min(1, speed / 1.5);
    walkPhase += dt * (2 + 9 * moving);
    traveller.position.set(0.55, DECK_TOP + Math.abs(Math.sin(walkPhase)) * 0.05 * moving, tz);
    traveller.rotation.y = Math.PI + Math.sin(time * 0.6) * 0.05;
    legL.rotation.x = Math.sin(walkPhase) * 0.6 * moving;
    legR.rotation.x = -Math.sin(walkPhase) * 0.6 * moving;

    goldMat.emissiveIntensity = 0.35 + 0.35 * ramp(s, 6.3, 0.7);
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
  const start = () => {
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
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (opts.reduced) renderStatic();
  else start();

  // Letters and labels look best in the site's fonts; redraw once they're ready.
  const fontsReady = document.fonts
    ? Promise.all([
        document.fonts.load('600 150px Fraunces'),
        document.fonts.load(opts.rtl ? '700 60px Alexandria' : '600 60px Outfit'),
      ])
    : Promise.resolve();
  void fontsReady.then(() => {
    letterTextures.forEach((tex, i) => {
      drawLetter(tex.image as HTMLCanvasElement, LETTERS[i]);
      tex.needsUpdate = true;
    });
    for (const [label, text, color] of [
      [anxietyLabel, opts.labels.anxiety, '#c9d4de'],
      [freedomLabel, opts.labels.freedom, '#f3d79c'],
    ] as [Sprite, string, string][]) {
      const tex = label.material.map as CanvasTexture;
      drawLabel(tex.image as HTMLCanvasElement, text, opts.rtl, color);
      tex.needsUpdate = true;
    }
    if (opts.reduced) renderStatic();
  });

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

/* ================= Canvas textures ================= */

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

function drawLabel(c: HTMLCanvasElement, text: string, rtl: boolean, color: string) {
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = rtl ? `700 64px Alexandria, "IBM Plex Sans Arabic", sans-serif` : `600 60px Outfit, "Segoe UI", sans-serif`;
  const w = Math.min(c.width - 20, ctx.measureText(text).width + 90);
  const x = (c.width - w) / 2;
  const h = c.height - 36;
  ctx.fillStyle = 'rgba(0, 18, 12, 0.72)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + h / 2, 18);
  ctx.arcTo(x + w, 18, x + w, 18 + h, h / 2);
  ctx.arcTo(x + w, 18 + h, x, 18 + h, h / 2);
  ctx.arcTo(x, 18 + h, x, 18, h / 2);
  ctx.arcTo(x, 18, x + w, 18, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
}

function textSprite(text: string, rtl: boolean, color: string): Sprite {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 150;
  drawLabel(c, text, rtl, color);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(4.6, 0.9, 1);
  return sprite;
}

function badgeTexture(icon: string, color: string): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    const m = 96;
    ctx.fillStyle = 'rgba(0, 26, 17, 0.92)';
    ctx.beginPath();
    ctx.arc(m, m, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (icon === 'cash') {
      ctx.rect(44, 64, 104, 64);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m, m, 15, 0, Math.PI * 2);
      ctx.stroke();
    } else if (icon === 'property') {
      ctx.moveTo(48, 96);
      ctx.lineTo(96, 52);
      ctx.lineTo(144, 96);
      ctx.moveTo(62, 88);
      ctx.lineTo(62, 140);
      ctx.lineTo(130, 140);
      ctx.lineTo(130, 88);
      ctx.moveTo(86, 140);
      ctx.lineTo(86, 112);
      ctx.lineTo(106, 112);
      ctx.lineTo(106, 140);
      ctx.stroke();
    } else if (icon === 'stocks') {
      ctx.moveTo(46, 134);
      ctx.lineTo(80, 100);
      ctx.lineTo(102, 118);
      ctx.lineTo(144, 66);
      ctx.moveTo(116, 64);
      ctx.lineTo(146, 62);
      ctx.lineTo(146, 92);
      ctx.stroke();
    } else {
      ctx.moveTo(52, 138);
      ctx.lineTo(66, 106);
      ctx.lineTo(126, 106);
      ctx.lineTo(140, 138);
      ctx.closePath();
      ctx.moveTo(74, 98);
      ctx.lineTo(86, 66);
      ctx.lineTo(106, 66);
      ctx.lineTo(118, 98);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function windowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 32, 64);
    for (let y = 2; y < 64; y += 6) {
      for (let x = 2; x < 32; x += 6) {
        if (Math.random() < 0.55) {
          ctx.fillStyle = `rgba(255, ${190 + Math.floor(Math.random() * 50)}, 120, ${0.55 + Math.random() * 0.45})`;
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(c);
}
