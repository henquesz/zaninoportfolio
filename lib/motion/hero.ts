import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionState } from './state';
import { $$ } from './utils';

/** Intro do carregamento + saída do hero + progresso do trajeto da esfera. */
export function initHero(S: MotionState) {
  const root = document.documentElement;

  if (S.reduced) {
    S.intro = 1;
    root.classList.add('is-ready');
  } else {
    const lines = $$('.hero-title .ln > span');
    gsap.set(lines, { y: 0, yPercent: 115 });
    const tl = gsap.timeline({ delay: 0.1 });
    tl.to(lines, { yPercent: 0, duration: 1.3, stagger: 0.075, ease: 'expo.out' }, 0.15)
      .to(S, { intro: 1, duration: 2, ease: 'power2.out' }, 0)
      .from('.hero-kicker', { autoAlpha: 0, y: 12, duration: 0.9, ease: 'power3.out' }, 0.25)
      .from('.hero-lead', { autoAlpha: 0, y: 24, duration: 1.1, ease: 'power3.out' }, 0.55)
      .from('.hero-cta .btn', { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.9, ease: 'power3.out' }, 0.7)
      .from('.nav .brand, .nav .links, .nav .menu-btn', { autoAlpha: 0, y: -14, stagger: 0.06, duration: 0.9, ease: 'power3.out' }, 0.3)
      .from('.hero-foot', { autoAlpha: 0, duration: 1.2 }, 1);
    root.classList.add('is-ready');

    gsap.to('.hero-copy', {
      yPercent: -16,
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 10%', scrub: true },
    });
    gsap.to('.hero-foot', {
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '18% top', scrub: true },
    });
  }

  // 0 -> 1 do topo até o momento em que o método prende na tela
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    endTrigger: '#methodPin',
    end: 'top top',
    onUpdate: (self) => {
      S.travel = self.progress;
    },
    onRefresh: (self) => {
      S.travel = self.progress;
    },
  });
}
