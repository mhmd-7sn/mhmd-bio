export function boot(): void {
  const reduce = document.documentElement.classList.contains('reduce-motion');
  const hero = document.querySelector<HTMLElement>('#hero');

  if (hero && !reduce && hasWebGL()) {
    const canvas = hero.querySelector('canvas');
    if (canvas instanceof HTMLCanvasElement) {
      void import('./hero-scene').then((mod) => mod.mountHeroScene(canvas, hero));
    }
  }

  const toggle = document.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
  const marquee = document.querySelector<HTMLElement>('.marquee');
  toggle?.addEventListener('click', () => {
    if (!marquee) return;
    const paused = marquee.classList.toggle('is-paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? toggle.dataset.labelPlay ?? '' : toggle.dataset.labelPause ?? '';
  });

  const header = document.querySelector('.site-header');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  document.querySelectorAll<HTMLAnchorElement>('a[data-lang-switch]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      const hash = window.location.hash;
      if (!hash) return;
      const base = anchor.pathname.endsWith('/') ? anchor.pathname : `${anchor.pathname}/`;
      anchor.hash = hash;
      anchor.pathname = base;
    });
  });

  if (!reduce) {
    void import('./motion').then((mod) => mod.initMotion());
  }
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
