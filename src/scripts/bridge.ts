import type { BridgeScene } from './bridge-scene';

const STEPS = 6;

export function initBridge(): void {
  const reduced = document.documentElement.classList.contains('reduce-motion');
  const stage = document.querySelector<HTMLElement>('.bridge-stage');
  const canvas = document.querySelector<HTMLCanvasElement>('#bridge-canvas');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-s]'));
  const hud = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-hud]'));
  let scene: BridgeScene | null = null;

  // Section geometry, cached and refreshed on resize.
  let tops: number[] = [];
  let heights: number[] = [];
  const measure = () => {
    tops = sections.map((el) => el.getBoundingClientRect().top + window.scrollY);
    heights = sections.map((el) => el.offsetHeight);
  };

  // 0 = intro, 1..6 = steps, 7 = complete. Integer when a section is centred.
  const progress = () => {
    const mid = window.scrollY + window.innerHeight * 0.5;
    let i = 0;
    while (i < sections.length - 1 && mid >= tops[i + 1]) i++;
    const s = i + (mid - tops[i]) / Math.max(1, heights[i]) - 0.5;
    return Math.max(0, Math.min(STEPS + 1, s));
  };

  // ?s=3 pins the scene to a step (for checking each stage by hand).
  const pinned = Number(new URLSearchParams(location.search).get('s'));
  const isPinned = !Number.isNaN(pinned) && new URLSearchParams(location.search).has('s');

  let lastActive = -1;
  const onScroll = () => {
    const s = isPinned ? pinned : progress();
    scene?.setProgress(s);
    const active = Math.round(s);
    if (active === lastActive) return;
    lastActive = active;
    hud.forEach((link, idx) => {
      const k = idx + 1;
      link.classList.toggle('is-active', k === active);
      link.classList.toggle('is-done', k < active);
      if (k === active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    document.documentElement.classList.toggle('bridge-complete', active >= STEPS + 1);
  };

  measure();
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    onScroll();
  });
  // Fonts and images can shift section heights after first paint.
  window.addEventListener('load', () => {
    measure();
    onScroll();
  });

  if (stage && canvas && hasWebGL()) {
    void import('./bridge-scene').then(({ mountBridgeScene }) => {
      scene = mountBridgeScene(canvas, {
        reduced,
        labels: {
          anxiety: stage.querySelector<HTMLElement>('[data-end="anxiety"]'),
          freedom: stage.querySelector<HTMLElement>('[data-end="freedom"]'),
        },
      });
      if (scene) {
        stage.dataset.mode = 'webgl';
        if (isPinned) scene.jump(pinned);
        else scene.setProgress(progress());
      }
    });
  }

  // Cards slide in as they arrive.
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('bridge-anim');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-in');
        });
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll('.b-card, .b-outro-inner').forEach((el) => io.observe(el));
  }

  // Copy the reader code.
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const label = button.textContent ?? '';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
        button.textContent = button.dataset.labelCopied ?? label;
        button.classList.add('is-copied');
        window.setTimeout(() => {
          button.textContent = label;
          button.classList.remove('is-copied');
        }, 1800);
      } catch {
        /* Clipboard unavailable: the code stays visible to copy by hand. */
      }
    });
  });
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
