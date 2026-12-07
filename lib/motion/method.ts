import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { METHOD_STEPS } from '../content';
import { METHOD_END, type MotionState } from './state';
import { $, $$, revealLines } from './utils';

/**
 * Método: título que se monta ao rolar + seção presa com as 6 etapas.
 * O tempo da timeline (0..7.4) vira S.method, que o WebGL usa para morfar as partículas.
 */
export function initMethod(S: MotionState) {
  const head = gsap.timeline({
    scrollTrigger: { trigger: '.method-head', start: 'top 85%', end: 'top 15%', scrub: S.reduced ? true : 0.6 },
  });
  head.fromTo('.method-head .kicker', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0);
  revealLines(head, $$('.method-title .ln > span'), 0.1, 0.7, 0.14);
  head.fromTo('.method-lead', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.5);

  const steps = $$('.step');
  const dashes = $$('.dashes b');
  const tl = gsap.timeline({ defaults: { ease: 'none' } });

  steps.forEach((el, i) => {
    const parts = $$('.step-tag, h3, p', el);
    const num = $('.step-num', el);
    if (i > 0) {
      tl.fromTo(parts, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.04, duration: 0.24, ease: 'power2.out' }, i - 0.12);
      tl.fromTo(num, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, i - 0.14);
    }
    const outAt = i < steps.length - 1 ? i + 0.62 : 6;
    tl.to(parts, { yPercent: -60, autoAlpha: 0, stagger: 0.03, duration: 0.22, ease: 'power2.in' }, outAt);
    tl.to(num, { yPercent: -40, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, outAt);
    tl.fromTo(dashes[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, i);
  });

  // zoom final: a moldura se abre e some enquanto a bola cresce e vira fundo
  tl.to('.panel .hud, .progress', { autoAlpha: 0, duration: 0.25 }, 6);
  tl.to('.crn.tl', { x: -90, y: -90, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 6.25);
  tl.to('.crn.tr', { x: 90, y: -90, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 6.25);
  tl.to('.crn.bl', { x: -90, y: 90, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 6.25);
  tl.to('.crn.br', { x: 90, y: 90, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 6.25);
  tl.set({}, {}, METHOD_END);

  const label = $('#stepLabel');
  const fig = $('#hudFig');
  const stepHud = $('#hudStep');
  let current = -1;
  tl.eventCallback('onUpdate', () => {
    const t = tl.time();
    S.method = t;
    const idx = Math.max(0, Math.min(5, Math.floor(t + 0.12)));
    if (idx !== current) {
      current = idx;
      const title = METHOD_STEPS[idx].title;
      if (label) label.textContent = `Etapa ${idx + 1} de 6 · ${title}`;
      if (fig) fig.textContent = `fig. 0${idx + 1} — ${title.toLowerCase()}`;
      if (stepHud) stepHud.textContent = `${idx + 1}/6`;
    }
  });

  return ScrollTrigger.create({
    trigger: '#methodPin',
    start: 'top top',
    end: () => `+=${Math.round(window.innerHeight * 0.8 * METHOD_END)}`,
    pin: true,
    scrub: S.reduced ? true : 0.6,
    animation: tl,
  });
}
