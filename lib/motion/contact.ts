import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionState } from './state';
import { $$, fadeUp, revealLines } from './utils';

/** Contato + footer: as partículas voltam a ser a bola; título, canais e assinatura gigante se montam. */
export function initContact(S: MotionState) {
  ScrollTrigger.create({
    trigger: '#contato',
    start: 'top bottom',
    end: 'center center',
    onUpdate: (self) => (S.contact = self.progress),
    onRefresh: (self) => (S.contact = self.progress),
  });

  const scrub = S.reduced ? true : 0.6;
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#contato', start: 'top 75%', end: 'center 55%', scrub } });
  fadeUp(tl, '.contact .kicker', 0, 0.3, 14);
  revealLines(tl, $$('.contact-title .ln > span'), 0.05, 0.6, 0.12);
  fadeUp(tl, '.contact-lead', 0.35, 0.4, 22);
  fadeUp(tl, $$('.channels li'), 0.5, 0.4, 24, 0.1);

  const ft = gsap.timeline({ scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub } });
  fadeUp(ft, $$('.footer-top > *'), 0, 0.4, 24, 0.08);
  ft.fromTo($$('.wm'), { yPercent: 105 }, { yPercent: 0, duration: 0.6, stagger: 0.03, ease: 'power3.out' }, 0.2);
  fadeUp(ft, '.footer-bottom', 0.6, 0.3, 10);
}
