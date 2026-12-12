import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initMotion(): void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 26,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.to ?? '0');
    const decimals = Number(el.dataset.decimals ?? '0');
    const suffix = el.dataset.suffix ?? '';
    const finalText = el.textContent ?? '';
    const state = { value: 0 };

    gsap.to(state, {
      value: target,
      duration: 1.45,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true,
      },
      onStart: () => {
        el.textContent = `${(0).toFixed(decimals)}${suffix}`;
      },
      onUpdate: () => {
        el.textContent = `${state.value.toFixed(decimals)}${suffix}`;
      },
      onComplete: () => {
        el.textContent = finalText;
      },
    });
  });

  if (fine && window.innerWidth >= 800) {
    document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      const shift = Number(el.dataset.parallax ?? '24');
      gsap.fromTo(
        el,
        { y: shift },
        {
          y: -shift,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  }

  if (!fine) return;

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    const max = 5;
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}
