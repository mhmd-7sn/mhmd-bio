import {
  ACESFilmicToneMapping,
  AmbientLight,
  CatmullRomCurve3,
  Clock,
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

const GREEN = 0x0c4a34;
const GOLD = 0xd8a649;

export function mountHeroScene(canvas: HTMLCanvasElement, root: HTMLElement): void {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'default',
  });
  const gl = renderer.getContext();
  if (!gl) {
    root.dataset.mode = 'static';
    return;
  }

  root.dataset.mode = 'webgl';
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new Scene();

  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0.1, 5.6);

  const rtl = document.documentElement.dir === 'rtl';
  const group = new Group();
  group.position.x = rtl ? -0.85 : 0.95;
  scene.add(group);

  const curve = marketCurve();
  const time = { value: 0 };

  const glow = new Mesh(
    new TubeGeometry(curve, 140, 0.16, 10, false),
    new MeshBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );
  group.add(glow);

  const metalMat = new MeshStandardMaterial({
    color: GOLD,
    metalness: 0.86,
    roughness: 0.28,
    emissive: new Color(0x6a4a16),
    emissiveIntensity: 0.45,
  });
  attachWave(metalMat, time, 0.14);
  const metal = new Mesh(new TubeGeometry(curve, 200, 0.055, 14, false), metalMat);
  group.add(metal);

  const veinMat = new MeshStandardMaterial({
    color: 0xf4f1ea,
    metalness: 0.7,
    roughness: 0.22,
    emissive: new Color(GOLD),
    emissiveIntensity: 0.2,
  });
  attachWave(veinMat, time, 0.14);
  group.add(new Mesh(new TubeGeometry(curve, 160, 0.018, 8, false), veinMat));

  const gemGeo = new IcosahedronGeometry(1, 0);
  const gemMat = new MeshStandardMaterial({
    color: GOLD,
    metalness: 0.9,
    roughness: 0.18,
    emissive: new Color(0x8a6420),
    emissiveIntensity: 0.4,
  });
  const greenGem = new MeshStandardMaterial({
    color: GREEN,
    metalness: 0.72,
    roughness: 0.3,
    emissive: new Color(0x146046),
    emissiveIntensity: 0.55,
  });
  const gems: Mesh[] = [];
  [0.16, 0.4, 0.62, 0.84].forEach((t, index) => {
    const gem = new Mesh(gemGeo, index % 2 === 0 ? gemMat : greenGem);
    const point = curve.getPointAt(t);
    gem.position.copy(point);
    gem.position.y += 0.2 + (index % 2) * 0.08;
    gem.scale.setScalar(0.07 + (index % 3) * 0.028);
    group.add(gem);
    gems.push(gem);
  });

  scene.add(new AmbientLight(0xf4f1ea, 0.55));
  const key = new DirectionalLight(0xfff8ee, 2.4);
  key.position.set(2.5, 3.2, 4);
  scene.add(key);
  const rim = new DirectionalLight(GOLD, 1.6);
  rim.position.set(-3.5, 0.4, -1.5);
  scene.add(rim);
  const fill = new PointLight(0x1d4536, 8, 16);
  fill.position.set(rtl ? -1.5 : 1.5, -0.4, 2.2);
  scene.add(fill);

  const pointer = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  let scroll = 0;

  const onPointer = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  };
  root.addEventListener('pointermove', onPointer, { passive: true });
  root.addEventListener('pointerleave', () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  const onScroll = () => {
    const rect = root.getBoundingClientRect();
    const total = rect.height + window.innerHeight;
    scroll = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const resize = () => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;
    const cap = width < 800 ? 1.25 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(root);

  const clock = new Clock();
  let running = false;
  let frame = 0;

  const render = () => {
    if (!running) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    time.value += delta;
    current.x += (pointer.x - current.x) * 0.06;
    current.y += (pointer.y - current.y) * 0.06;
    group.rotation.y = current.x * 0.38;
    group.rotation.x = current.y * 0.18 + scroll * 0.15;
    group.position.y = -scroll * 0.35;
    gems.forEach((gem, index) => {
      gem.rotation.y += delta * (0.35 + index * 0.08);
      gem.rotation.x += delta * 0.18;
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };

  const start = () => {
    if (running) return;
    running = true;
    clock.getDelta();
    frame = requestAnimationFrame(render);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  const visibility = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting && document.visibilityState === 'visible') start();
      else stop();
    },
    { threshold: 0.08 },
  );
  visibility.observe(root);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (root.getBoundingClientRect().bottom > 0 && root.getBoundingClientRect().top < window.innerHeight) {
      start();
    }
  });

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      stop();
      root.dataset.mode = 'static';
    },
    { once: true },
  );

  if (root.getBoundingClientRect().bottom > 0) start();
}

function marketCurve(): CatmullRomCurve3 {
  const points: Vector3[] = [];
  const steps = 56;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = (t - 0.5) * 6.6;
    const y = Math.sin(t * Math.PI * 1.55) * 0.46 + Math.sin(t * Math.PI * 3.3 + 0.5) * 0.26 + (t - 0.32) * 0.62;
    const z = Math.sin(t * Math.PI * 2.1) * 0.5;
    points.push(new Vector3(x, y, z));
  }
  return new CatmullRomCurve3(points);
}

function attachWave(material: MeshStandardMaterial, time: { value: number }, amount: number): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader =
      `uniform float uTime;\n#define WAVE ${amount.toFixed(4)}\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float along = uv.x;
        transformed.y += sin(along * 8.5 + uTime * 1.15) * WAVE;
        transformed.z += cos(along * 6.2 - uTime * 0.8) * WAVE * 0.72;`,
      );
  };
}
