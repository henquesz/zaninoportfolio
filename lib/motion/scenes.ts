import gsap from 'gsap';
import { REPORT_GRID } from '../content';
import { $, $$, countUp, drawStroke, fadeUp, mulberry32, offsetWithin, revealLines, splitReveal, typeText, type TL } from './utils';

/*
 * Cada função monta a "construção" de uma cena numa timeline começando em 0.
 * No desktop elas entram na timeline mestre do palco fixo; no mobile cada uma
 * ganha o próprio ScrollTrigger. Durações em "unidades" de scroll.
 */

const ACCENT = '#2F5A8F';
const DOT_IDLE = '#CFDAE6';
const INK = '#14213A';

function header(tl: TL, root: HTMLElement, at = 0) {
  fadeUp(tl, $('.tag', root), at, 0.3, 12);
  splitReveal(tl, $('.proj-title', root), at + 0.05);
  const txt = $('.proj-txt', root);
  if (txt) fadeUp(tl, txt, at + 0.3, 0.4, 18);
  const flow = $('.flow-group', root);
  if (flow) fadeUp(tl, flow, at, 0.3, 8);
}

function stat(tl: TL, root: HTMLElement, at: number) {
  const s = $('.stat', root);
  if (!s) return;
  tl.fromTo($('.stat-rule', s), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, at);
  fadeUp(tl, $('strong', s), at + 0.1, 0.4, 30);
  countUp(tl, $('strong em', s), at + 0.12, 0.8);
  fadeUp(tl, $(':scope > span', s), at + 0.25, 0.4, 14);
}

/* ------------------------------------------------------------- sobre */
export function buildAboutIntro(root: HTMLElement): TL {
  const tl = gsap.timeline();
  fadeUp(tl, $('.kicker', root), 0, 0.3, 14);
  revealLines(tl, $$('.about-title .ln > span', root), 0.05, 0.6, 0.12);
  fadeUp(tl, $('.about-lead', root), 0.35, 0.5, 26);
  return tl;
}

export function buildAboutServices(root: HTMLElement): TL {
  const tl = gsap.timeline();
  $$('.service', root).forEach((li, i) => {
    const at = i * 0.3;
    tl.fromTo($('.svc-rule', li), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, at);
    tl.fromTo(
      $$('.ico-part', li),
      { scale: 0, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.3, stagger: 0.015, ease: 'back.out(2.2)' },
      at + 0.1,
    );
    drawStroke(tl, $$<SVGGeometryElement>('.ico-draw', li), at + 0.12, 0.45);
    fadeUp(tl, $$('h3, p', li), at + 0.12, 0.4, 16);
  });
  tl.fromTo($('.services-end .svc-rule', root), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, 1.1);
  return tl;
}

/* -------------------------------------------------------- trajetória */
/** Posiciona os pontos de cada etapa: de espalhados (ordem 0) a grade perfeita (ordem 1). */
export function layoutCareerDots(root: HTMLElement) {
  const rng = mulberry32(7);
  $$('.cstep', root).forEach((li) => {
    const order = Number(li.dataset.order ?? 0);
    li.style.setProperty('--dot-a', String(0.45 + order * 0.55));
    $$('.cdots i', li).forEach((dot, j) => {
      const c = j % 10;
      const r = Math.floor(j / 10);
      const gx = (c + 0.5) / 10;
      const gy = (r + 0.5) / 4;
      const rx = 0.04 + rng() * 0.92;
      const ry = 0.06 + rng() * 0.88;
      const x = rx + (gx - rx) * order;
      const y = ry + (gy - ry) * order;
      dot.style.left = `${(x * 100).toFixed(2)}%`;
      dot.style.top = `${(y * 100).toFixed(2)}%`;
    });
  });
}

export function buildCareer(root: HTMLElement): TL {
  const tl = gsap.timeline();
  fadeUp(tl, $('.career-kicker', root), 0, 0.3, 12);
  tl.fromTo($('.career-line i', root), { scaleX: 0 }, { scaleX: 1, duration: 2, ease: 'none' }, 0.2);
  const rng = mulberry32(11);
  $$('.cstep', root).forEach((li, i) => {
    const at = 0.2 + i * 0.5;
    const dots = $$('.cdots i', li);
    tl.fromTo(
      dots,
      { x: () => (rng() - 0.5) * 220, y: () => (rng() - 0.5) * 160, autoAlpha: 0 },
      { x: 0, y: 0, autoAlpha: 1, duration: 0.6, stagger: { each: 0.006, from: 'random' }, ease: 'power3.out' },
      at - 0.05,
    );
    tl.fromTo($('.cnode', li), { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, at);
    fadeUp(tl, $$('.ctag, h3, p', li), at + 0.08, 0.4, 18);
  });
  return tl;
}

/* --------------------------------------------------- projetos (mapa) */
export function buildProjects(root: HTMLElement): TL {
  const tl = gsap.timeline();
  fadeUp(tl, $('.kicker', root), 0, 0.3, 14);
  revealLines(tl, $$('.pj-title .ln > span', root), 0.05, 0.6, 0.12);
  fadeUp(tl, $('.pj-lead', root), 0.3, 0.45, 22);
  fadeUp(tl, $('.pmap', root), 0.3, 0.45, 30);
  $$('.pmap-group', root).forEach((g, gi) => {
    const at = 0.55 + gi * 0.45;
    fadeUp(tl, $('.pmap-gl', g), at, 0.25, 8);
    tl.fromTo($('.pmap-line', g), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, at);
    $$('.pmap-node', g).forEach((n, ni) => {
      tl.fromTo($('.pdot', n), { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, at + 0.15 + ni * 0.25);
      fadeUp(tl, $$('b, span:not(.pdot)', n), at + 0.2 + ni * 0.25, 0.3, 12);
    });
  });
  return tl;
}

/* ---------------------------------------------- portal máquina de vendas */
export function buildPortal(root: HTMLElement): TL {
  const tl = gsap.timeline();
  header(tl, root);
  stat(tl, root, 0.3);
  fadeUp(tl, $$('.card', root), 0.5, 0.5, 50, 0.1);

  // orçamento: digita, aplica regras, calcula, envia
  const fields = $$('.field', root);
  const typeAt = [1.0, 1.5, 1.7];
  const typeDur = [0.45, 0.15, 0.4];
  fields.forEach((f, i) => {
    const caret = $('.caret', f);
    tl.to(caret, { opacity: 1, duration: 0.01 }, typeAt[i]);
    typeText(tl, $('i', f), typeAt[i], typeDur[i]);
    tl.to(caret, { opacity: 0, duration: 0.01 }, typeAt[i] + typeDur[i] + 0.05);
  });
  $$('.rule', root).forEach((r, i) => {
    const at = 2.15 + i * 0.18;
    tl.fromTo($('.chk', r), { '--chk': 0, borderColor: '#6F8299' }, { '--chk': 1, borderColor: ACCENT, duration: 0.2, ease: 'back.out(3)' }, at);
    tl.fromTo(r, { color: '#6F8299', borderColor: '#C9D5E2' }, { color: INK, borderColor: ACCENT, duration: 0.2 }, at);
  });
  fadeUp(tl, $('.quote-total', root), 2.7, 0.3, 10);
  countUp(tl, $('.quote-total em', root), 2.75, 0.4);

  const btn = $('.btn-send', root);
  tl.to(btn, { scale: 0.93, duration: 0.08, ease: 'power2.in' }, 3.1).to(btn, { scale: 1, duration: 0.15, ease: 'back.out(3)' }, 3.18);
  tl.fromTo($('.send-line', root), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'power1.inOut' }, 3.2);
  const path = $('.send-path', root);
  tl.fromTo(
    $('.send-dot', root),
    { x: 0, opacity: 0 },
    { x: () => Math.max(0, path.offsetWidth - 10), opacity: 1, duration: 0.4, ease: 'power1.inOut' },
    3.2,
  );
  tl.to($('.send-dot', root), { opacity: 0, duration: 0.05 }, 3.6);
  tl.fromTo($('.inbox', root), { scale: 1, color: '#4A5B70' }, { scale: 1.12, color: ACCENT, borderColor: ACCENT, duration: 0.12 }, 3.6).to(
    $('.inbox', root),
    { scale: 1, duration: 0.2, ease: 'back.out(3)' },
    3.72,
  );
  fadeUp(tl, $$('.send-state > span', root), 3.62, 0.25, 8, 0.12);

  // relatórios: pontos surgem, região acende, alterna para gestão
  const { cols, rows } = REPORT_GRID;
  const dots = $$('.dotgrid i', root);
  const region = dots.filter((d) => d.classList.contains('rg'));
  const you = dots.find((d) => d.classList.contains('you'));
  const others = dots.filter((d) => !d.classList.contains('rg') && !d.classList.contains('you'));
  gsap.set(dots, { backgroundColor: DOT_IDLE });
  tl.fromTo(dots, { scale: 0 }, { scale: 1, duration: 0.4, stagger: { amount: 0.6, grid: [rows, cols], from: 'center' }, ease: 'back.out(2)' }, 0.8);
  tl.to(region, { backgroundColor: '#7D9CC2', duration: 0.25, stagger: { amount: 0.35, from: 'center' } }, 1.6);
  if (you) tl.to(you, { backgroundColor: INK, scale: 1.5, duration: 0.25, ease: 'back.out(3)' }, 1.9);

  const seg = $('.seg', root);
  const a = $('.seg-a', seg);
  const b = $('.seg-b', seg);
  const pill = $('.seg-pill', seg);
  gsap.set(pill, { width: () => a.offsetWidth });
  tl.to(pill, { x: () => b.offsetLeft - a.offsetLeft, width: () => b.offsetWidth, duration: 0.3, ease: 'power3.inOut' }, 2.9);
  tl.to(a, { color: '#6F8299', duration: 0.2 }, 2.95).fromTo(b, { color: '#6F8299' }, { color: '#F6F9FC', duration: 0.2 }, 2.95);
  $$('.rep-swap', root).forEach((sw) => {
    tl.to($('.rep-a', sw), { autoAlpha: 0, y: -8, duration: 0.2 }, 3.0);
    tl.fromTo($('.rep-b', sw), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 3.1);
  });
  tl.to(others, { backgroundColor: '#7D9CC2', duration: 0.25, stagger: { amount: 0.5, grid: [rows, cols], from: 'center' } }, 3.0);
  return tl;
}

/* ---------------------------------------------------------------- lia */
export function buildLia(root: HTMLElement): TL {
  const tl = gsap.timeline();
  header(tl, root);
  stat(tl, root, 0.3);
  fadeUp(tl, $('.vsteps-wrap', root), 0.45, 0.4, 20);
  fadeUp(tl, $('.phone-col', root), 0.45, 0.5, 60);

  const steps = $$('.vsteps li', root);
  gsap.set(steps, { opacity: 0.35 });
  const activate = (i: number, at: number) => {
    tl.to(steps[i], { opacity: 1, duration: 0.15 }, at);
    tl.fromTo($('i', steps[i]), { backgroundColor: '#E9EFF5', scale: 1 }, { backgroundColor: ACCENT, scale: 1.25, duration: 0.2, ease: 'back.out(3)' }, at);
  };
  tl.fromTo($('.vsteps-line i', root), { scaleX: 0 }, { scaleX: 1, duration: 2.4, ease: 'none' }, 0.9);

  const chat = $('.chat', root);
  const typing = $('.typing', root);
  const msgs = $$('.msg', chat);
  gsap.set(msgs, { autoAlpha: 0, y: 14, scale: 0.97 });
  const show = (m: HTMLElement, at: number) =>
    tl.to(m, { autoAlpha: 1, y: 0, scale: 1, duration: 0.22, ease: 'back.out(1.6)' }, at);
  const typeBefore = (m: HTMLElement, at: number) => {
    tl.set(typing, { top: m.offsetTop }, at);
    tl.fromTo(typing, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.12 }, at);
    tl.to(typing, { opacity: 0, duration: 0.08 }, at + 0.3);
    show(m, at + 0.34);
  };

  activate(0, 0.9);
  typeBefore(msgs[0], 1.0);
  activate(1, 1.25);
  show(msgs[1], 1.8);
  activate(2, 1.95);
  typeBefore(msgs[2], 2.2);
  activate(3, 2.6);
  tl.fromTo($$('li', msgs[2]), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, stagger: 0.12, duration: 0.2 }, 2.62);
  show(msgs[3], 3.15);
  show(msgs[4], 3.5);
  return tl;
}

/* --------------------------------------------------------------- beni */
export function buildBeni(root: HTMLElement): TL {
  const tl = gsap.timeline();
  header(tl, root);
  stat(tl, root, 0.3);
  fadeUp(tl, $$('.card', root), 0.5, 0.5, 50, 0.1);
  $$('.hbar', root).forEach((h, i) => {
    tl.fromTo($('i', h), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power3.out' }, 1.0 + i * 0.12);
    fadeUp(tl, $('span', h), 1.0 + i * 0.12, 0.2, 0);
  });
  const cells = $$('.waffle i', root);
  const on = cells.filter((c) => c.classList.contains('on'));
  gsap.set(on, { backgroundColor: '#C9D5E2' });
  tl.fromTo(cells, { scale: 0 }, { scale: 1, duration: 0.35, stagger: { amount: 0.4, grid: [10, 10], from: 'start' }, ease: 'back.out(2)' }, 1.0);
  tl.to(on, { backgroundColor: ACCENT, duration: 0.08, stagger: 0.013 }, 1.6);
  fadeUp(tl, $('.waffle-txt', root), 1.6, 0.3, 14);
  countUp(tl, $('.waffle-txt em', root), 1.6, 0.8);
  return tl;
}

/* ---------------------------------------------------- central de ajuda */
export function buildCentral(root: HTMLElement): TL {
  const tl = gsap.timeline();
  header(tl, root);
  const s = $('.stat', root);
  tl.fromTo($('.stat-rule', s), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.inOut' }, 0.25);
  fadeUp(tl, $$('strong, :scope > span', s), 0.32, 0.4, 24);
  fadeUp(tl, $('.trail-h', root), 0.4, 0.3, 12);
  const trail = $$('.trail li', root);
  fadeUp(tl, trail, 0.45, 0.35, 14, 0.07);
  fadeUp(tl, $('.app-col', root), 0.45, 0.5, 60);

  const activate = (i: number, at: number) => {
    tl.fromTo(trail[i], { opacity: 0.4 }, { opacity: 1, duration: 0.15 }, at);
    tl.fromTo($('i', trail[i]), { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: ACCENT, duration: 0.15 }, at);
  };
  trail.forEach((li) => tl.set(li, { opacity: 0.4 }, 0.8));

  const app = $('.app', root);
  const tap = $('.tap', root);
  const [s1, s2, s3] = $$('.scr', root);
  gsap.set([s2, s3], { xPercent: 100, autoAlpha: 0 });

  const tapOn = (el: HTMLElement, at: number) => {
    const o = offsetWithin(el, app);
    tl.set(tap, { x: o.x + o.w * 0.72, y: o.y + o.h / 2 }, at);
    tl.fromTo(tap, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.15 }, at);
    tl.to(tap, { scale: 0.8, duration: 0.08 }, at + 0.18).to(tap, { autoAlpha: 0, scale: 1.4, duration: 0.15 }, at + 0.28);
    tl.to(el, { backgroundColor: '#DBE6F2', borderColor: ACCENT, duration: 0.12 }, at + 0.2);
  };
  const crumb = (from: string, to: string, at: number) => {
    tl.to($(from, root), { autoAlpha: 0, y: -6, duration: 0.15 }, at);
    tl.fromTo($(to, root), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.15 }, at + 0.1);
  };
  const swap = (a: HTMLElement, b: HTMLElement, at: number) => {
    tl.to(a, { xPercent: -30, autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, at);
    tl.fromTo(b, { xPercent: 100, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, at + 0.05);
  };

  activate(0, 0.9);
  fadeUp(tl, $$('.opt', s1), 1.0, 0.3, 14, 0.1);
  tapOn($('.opt-pick', s1), 1.35);
  crumb('.crumb-a', '.crumb-b', 1.7);
  swap(s1, s2, 1.75);
  activate(1, 1.8);
  fadeUp(tl, $$('.li', s2), 2.1, 0.25, 10, 0.06);
  tapOn($('.li-pick', s2), 2.55);
  crumb('.crumb-b', '.crumb-c', 2.9);
  swap(s2, s3, 2.95);
  activate(2, 3.0);
  fadeUp(tl, $$('li', s3), 3.3, 0.25, 12, 0.12);
  tl.fromTo($('.done', s3), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' }, 3.85);
  activate(3, 3.9);
  return tl;
}
