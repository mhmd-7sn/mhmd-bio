import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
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
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
} from 'three';

/*
 * The BRIDGE, built as you scroll.
 *
 * Progress `s` runs from 0 (intro) through 1–6 (one per step) to 7 (complete).
 * The bridge runs away from the camera along -z, so on a portrait phone it
 * recedes into the distance and the camera walks across it pillar by pillar.
 */

const GOLD = 0xd8a649;
const GOLD_SOFT = 0xe1be7d;
const BG = 0x001a11;
const SPAN = 7;
const STEPS = 6;
const DECK_Y = 2.2;
const PIER_BASE = -4;
const FAR_Z = -(STEPS + 1) * SPAN;
const LETTERS = ['B', 'R', 'I', 'D', 'G', 'E'];
const ASSET_COLORS = [0x9be7c4, 0xece6d8, 0x6fa8ff, 0xd8a649];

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

interface Pier {
  pier: Mesh;
  pierEdges: LineBasicMaterial;
  cap: Mesh;
  mast: Mesh;
  cables: LineBasicMaterial;
  sprite: Sprite;
  height: number;
}

export function mountBridgeScene(canvas: HTMLCanvasElement, opts: { reduced: boolean }): BridgeScene | null {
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

  const scene = new Scene();
  scene.fog = new FogExp2(BG, 0.02);
  const camera = new PerspectiveCamera(50, 1, 0.1, 180);

  scene.add(new HemisphereLight(0xfff3dc, 0x00281a, 1.0));
  const sun = new DirectionalLight(0xffe2a8, 1.6);
  sun.position.set(8, 14, 6);
  scene.add(sun);
  const rim = new DirectionalLight(0x6fd3a8, 0.6);
  rim.position.set(-10, 6, -20);
  scene.add(rim);

  /* ---------- Water: a field of gold points riding slow waves ---------- */
  const cols = small ? 64 : 110;
  const rows = small ? 110 : 170;
  const waterW = 70;
  const waterD = 120;
  const wPos = new Float32Array(cols * rows * 3);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = (i * cols + j) * 3;
      wPos[k] = -waterW / 2 + (j / (cols - 1)) * waterW + (i % 2) * (waterW / cols / 2);
      wPos[k + 1] = 0;
      wPos[k + 2] = 14 - (i / (rows - 1)) * waterD;
    }
  }
  const waterGeo = new BufferGeometry();
  waterGeo.setAttribute('position', new BufferAttribute(wPos, 3));
  const water = {
    uTime: { value: 0 },
    uAmp: { value: 0.3 },
    uSize: { value: (small ? 3.2 : 2.6) * dpr },
    uMax: { value: 7 * dpr },
    uColor: { value: new Color(GOLD) },
    uFog: { value: 0.02 },
  };
  const waterMat = new ShaderMaterial({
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
  });
  scene.add(new Points(waterGeo, waterMat));

  /* ---------- Blueprint: the planned bridge, drawn in gold dots before anything is built ---------- */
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
    dotted(0, DECK_Y + 0.16, z, 0, DECK_Y + 0.16 + 3.3, z, 0.45);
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

  /* ---------- Banks: where you are, and where you want to be ---------- */
  const bankMat = new MeshStandardMaterial({ color: 0x1a5a42, roughness: 0.6, metalness: 0.3 });
  const bankH = DECK_Y + 0.84;
  const bankGeo = new BoxGeometry(5.5, bankH, 6);
  const makeBank = (z: number, opacity: number) => {
    const bank = new Mesh(bankGeo, bankMat);
    bank.position.set(0, DECK_Y - 0.16 - bankH / 2, z);
    const edges = new LineBasicMaterial({ color: GOLD, transparent: true, opacity });
    bank.add(new LineSegments(new EdgesGeometry(bankGeo), edges));
    scene.add(bank);
    return edges;
  };
  makeBank(3, 0.5);
  const farBankEdges = makeBank(FAR_Z - 3, 0.15);

  /* ---------- Six pillars, one per step ---------- */
  const pierMat = new MeshStandardMaterial({ color: 0x0f3d2c, roughness: 0.5, metalness: 0.4 });
  const goldMat = new MeshStandardMaterial({
    color: GOLD,
    emissive: GOLD,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.8,
  });
  const pierHeight = DECK_Y - 0.2 - PIER_BASE;
  const pierGeo = new BoxGeometry(1.2, pierHeight, 1.2);
  pierGeo.translate(0, pierHeight / 2, 0);
  const pierEdgeGeo = new EdgesGeometry(pierGeo);
  const capGeo = new BoxGeometry(1.7, 0.2, 1.7);
  const mastH = 3.3;
  const mastGeo = new BoxGeometry(0.26, mastH, 0.26);
  mastGeo.translate(0, mastH / 2, 0);

  const cablePts: number[] = [];
  const top = DECK_Y + 0.16 + mastH;
  for (const x of [-1.25, 1.25]) {
    for (const dz of [-3.1, -2.1, -1.1, 1.1, 2.1, 3.1]) cablePts.push(0, top, 0, x, DECK_Y + 0.2, dz);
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
    mast.position.set(0, DECK_Y + 0.16, z);
    scene.add(mast);

    const cables = new LineBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0 });
    const cableLines = new LineSegments(cableGeo, cables);
    cableLines.position.z = z;
    scene.add(cableLines);

    const sprite = new Sprite(
      new SpriteMaterial({ map: letterTextures[k - 1], transparent: true, depthWrite: false, opacity: 0 }),
    );
    sprite.scale.setScalar(1.7);
    sprite.position.set(0, top + 1.25, z);
    scene.add(sprite);

    piers.push({ pier, pierEdges, cap, mast, cables, sprite, height: pierHeight });
  }

  /* ---------- Deck: seven spans, each laid once its pillar stands ---------- */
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

  /* ---------- Active-step ripple on the water ---------- */
  const ringGeo = new RingGeometry(1.5, 1.62, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const rings = [0, 0.5].map((phase) => {
    const mat = new MeshBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const ring = new Mesh(ringGeo, mat);
    ring.position.y = 0.4;
    scene.add(ring);
    return { ring, mat, phase };
  });

  /* ---------- R: the reserve, a shield around the second pillar ---------- */
  const shieldMat = new LineBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0, depthWrite: false });
  const shield = new LineSegments(new WireframeGeometry(new IcosahedronGeometry(3.3, 2)), shieldMat);
  shield.position.set(0, DECK_Y * 0.6, -2 * SPAN);
  shield.scale.set(1, 0.85, 1);
  scene.add(shield);

  /* ---------- D: the goal, a beacon on the far bank ---------- */
  const beaconUniforms = { uOpacity: { value: 0 }, uColor: { value: new Color(GOLD_SOFT) } };
  const beaconGeo = new CylinderGeometry(0.45, 1.5, 44, 32, 1, true);
  const beacon = new Mesh(
    beaconGeo,
    new ShaderMaterial({
      uniforms: beaconUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float a = pow(1.0 - vUv.y, 1.6) * uOpacity * 0.55;
          gl_FragColor = vec4(uColor, a);
        }`,
    }),
  );
  beacon.position.set(0, DECK_Y + 22, FAR_Z - 3);
  scene.add(beacon);
  const beaconGlow = new Sprite(
    new SpriteMaterial({ map: glowTexture(), color: GOLD_SOFT, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }),
  );
  beaconGlow.position.set(0, DECK_Y + 1.2, FAR_Z - 3);
  beaconGlow.scale.setScalar(9);
  scene.add(beaconGlow);

  /* ---------- G: four asset classes orbiting the fifth pillar ---------- */
  const orbGeo = new SphereGeometry(0.36, 24, 16);
  const orbs = ASSET_COLORS.map((color) => {
    const orb = new Mesh(
      orbGeo,
      new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.35 }),
    );
    orb.scale.setScalar(0.0001);
    scene.add(orb);
    return orb;
  });
  const orbitCenter = new Vector3(0, DECK_Y + 2.3, -5 * SPAN);
  const orbitPts: number[] = [];
  for (let i = 0; i < 64; i++) {
    const a0 = (i / 64) * Math.PI * 2;
    const a1 = ((i + 1) / 64) * Math.PI * 2;
    orbitPts.push(Math.cos(a0) * 2.3, 0, Math.sin(a0) * 2.3, Math.cos(a1) * 2.3, 0, Math.sin(a1) * 2.3);
  }
  const orbitGeo = new BufferGeometry();
  orbitGeo.setAttribute('position', new BufferAttribute(new Float32Array(orbitPts), 3));
  const orbitMat = new LineBasicMaterial({ color: GOLD_SOFT, transparent: true, opacity: 0 });
  const orbit = new LineSegments(orbitGeo, orbitMat);
  orbit.position.copy(orbitCenter);
  orbit.rotation.x = 0.35;
  scene.add(orbit);

  /* ---------- E: cash flowing across the deck, every month ---------- */
  const flowCount = small ? 70 : 110;
  const flowPos = new Float32Array(flowCount * 3);
  const flowAlpha = new Float32Array(flowCount);
  const flowSpeed = new Float32Array(flowCount);
  for (let i = 0; i < flowCount; i++) {
    flowPos[i * 3] = (Math.random() - 0.5) * 1.9;
    flowPos[i * 3 + 1] = DECK_Y + 0.35 + Math.random() * 0.35;
    flowPos[i * 3 + 2] = Math.random() * FAR_Z;
    flowSpeed[i] = 4 + Math.random() * 3;
  }
  const flowGeo = new BufferGeometry();
  flowGeo.setAttribute('position', new BufferAttribute(flowPos, 3));
  flowGeo.setAttribute('aAlpha', new BufferAttribute(flowAlpha, 1));
  const flowUniforms = { uSize: { value: 5 * dpr }, uColor: { value: new Color(0xffd98a) } };
  const flow = new Points(
    flowGeo,
    new ShaderMaterial({
      uniforms: flowUniforms,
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

  /* ---------- Camera path ---------- */
  let portrait = true;
  let width = 1;
  let height = 1;

  const keyframe = (i: number) => {
    if (i <= 0) {
      return portrait
        ? { pos: new Vector3(6, 11, 19), target: new Vector3(0, 2.5, -20) }
        : { pos: new Vector3(11, 7, 15), target: new Vector3(0, 1.2, -18) };
    }
    if (i >= STEPS + 1) {
      return portrait
        ? { pos: new Vector3(11, 16, 17), target: new Vector3(0, 3.5, -23) }
        : { pos: new Vector3(24, 17, 6), target: new Vector3(0, 0, -26) };
    }
    const z = -i * SPAN;
    const sway = i % 2 ? 1 : 0;
    return portrait
      ? { pos: new Vector3(5.6 + sway * 1.4, 7.2 - sway * 0.6, z + 13.5), target: new Vector3(0, 3.6, z - 1.5) }
      : { pos: new Vector3(9 + sway * 1.5, 7.4 - sway * 0.5, z + 14), target: new Vector3(0, 3.8, z - 1) };
  };
  let frames = Array.from({ length: STEPS + 2 }, (_, i) => keyframe(i));

  const pos = new Vector3();
  const look = new Vector3();
  const rtl = document.documentElement.dir === 'rtl';

  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    portrait = height >= width;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = portrait ? 56 : 42;
    // Move the subject out from behind the text cards: up on phones,
    // and away from the card's side on wide screens.
    const shiftX = portrait ? 0 : (rtl ? 0.14 : -0.14) * width;
    const shiftY = (portrait ? 0.11 : 0.03) * height;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    camera.updateProjectionMatrix();
    frames = Array.from({ length: STEPS + 2 }, (_, i) => keyframe(i));
  };

  /* ---------- Input: drag or tilt for a little parallax ---------- */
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

  /* ---------- Per-frame update ---------- */
  let target = opts.reduced ? STEPS + 1 : 0;
  let s = target;
  let time = 0;
  let builtZ = 0;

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

    // Water: calm, rough during "Identify Risk", calm again after
    water.uTime.value = time;
    water.uAmp.value = 0.28 + 0.95 * Math.exp(-((s - 3) ** 2) / 0.22);

    // Blueprint fades as the real bridge replaces it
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
      const letter = ramp(s, k - 0.35, 0.3);
      p.sprite.material.opacity = letter;
      p.sprite.position.y = DECK_Y + 0.16 + mastH + 1.25 + Math.sin(time * 1.3 + k) * 0.12;
      p.sprite.scale.setScalar(1.5 + 0.35 * glow);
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

    // Ripple under the active pillar
    rings.forEach(({ ring, mat, phase }) => {
      const p = (time * 0.6 + phase) % 1;
      ring.position.z = -Math.max(1, Math.min(STEPS, active)) * SPAN;
      ring.scale.setScalar(1 + p * 2.2);
      mat.opacity = (1 - p) * 0.7 * activeWeight;
    });

    // R: shield
    const sh = ramp(s, 1.35, 0.5);
    shieldMat.opacity = 0.32 * sh * (1 - 0.55 * ramp(s, 2.5, 0.6));
    shield.scale.set(0.6 + 0.4 * easeBack(sh), (0.6 + 0.4 * easeBack(sh)) * 0.85, 0.6 + 0.4 * easeBack(sh));
    shield.rotation.y += dt * 0.12;

    // D: beacon on the far bank
    const bcFull = ramp(s, 3.3, 0.6);
    const bc = 0.3 + 0.7 * bcFull;
    beaconUniforms.uOpacity.value = bc * (0.85 + 0.15 * Math.sin(time * 2));
    beaconGlow.material.opacity = bc * 0.9;
    farBankEdges.opacity = 0.15 + 0.6 * bcFull;

    // G: asset orbs
    const ob = easeBack(ramp(s, 4.35, 0.5));
    orbitMat.opacity = 0.35 * ramp(s, 4.35, 0.5);
    orbs.forEach((orb, idx) => {
      const ang = time * 0.55 + (idx * Math.PI) / 2;
      orb.position.set(
        orbitCenter.x + Math.cos(ang) * 2.3,
        orbitCenter.y + Math.sin(ang) * 2.3 * Math.sin(0.35) + Math.sin(time * 1.6 + idx) * 0.08,
        orbitCenter.z + Math.sin(ang) * 2.3 * Math.cos(0.35),
      );
      orb.scale.setScalar(tiny(ob * (1 - 0.55 * ramp(s, 5.35, 0.5))));
      orb.visible = ob > 0.01;
    });

    // E: cash flow across whatever deck exists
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

    // Complete: a touch brighter
    sun.intensity = 1.6 + 0.7 * ramp(s, 6.3, 0.7);
    goldMat.emissiveIntensity = 0.35 + 0.35 * ramp(s, 6.3, 0.7);
  };

  /* ---------- Loop ---------- */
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

  // Letters look best in Fraunces; redraw once the font is ready.
  document.fonts?.load('600 150px Fraunces').then(() => {
    letterTextures.forEach((tex, i) => {
      drawLetter(tex.image as HTMLCanvasElement, LETTERS[i]);
      tex.needsUpdate = true;
    });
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

function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(c);
}
