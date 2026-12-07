import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

export type TL = gsap.core.Timeline;

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel) as T;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

const fmt = new Intl.NumberFormat('pt-BR');

/** Revela linhas com máscara (.ln > span). */
export function revealLines(tl: TL, targets: Element[] | NodeListOf<Element>, at: number, dur = 0.6, stagger = 0.1) {
  tl.fromTo(targets, { yPercent: 112 }, { yPercent: 0, duration: dur, stagger, ease: 'power3.out' }, at);
}

/** Quebra um título em linhas com máscara e revela. */
export function splitReveal(tl: TL, el: Element | null, at: number, dur = 0.55) {
  if (!el) return;
  const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'sl' });
  tl.fromTo(split.lines, { yPercent: 105 }, { yPercent: 0, duration: dur, stagger: 0.08, ease: 'power3.out' }, at);
}

export function fadeUp(tl: TL, targets: gsap.TweenTarget, at: number, dur = 0.45, y = 26, stagger = 0.06) {
  tl.fromTo(targets, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: dur, stagger, ease: 'power2.out' }, at);
}

/** Efeito de digitação controlado pelo scroll (funciona nos dois sentidos). */
export function typeText(tl: TL, el: HTMLElement | null, at: number, dur: number) {
  if (!el) return;
  const full = el.dataset.type ?? el.textContent ?? '';
  const o = { n: 0 };
  el.textContent = '';
  tl.to(
    o,
    {
      n: full.length,
      duration: dur,
      ease: 'none',
      onUpdate: () => {
        el.textContent = full.slice(0, Math.round(o.n));
      },
    },
    at,
  );
}

/** Contador numérico com separador de milhar pt-BR. */
export function countUp(tl: TL, el: HTMLElement | null, at: number, dur: number) {
  if (!el) return;
  const end = Number(el.dataset.count ?? el.textContent);
  const o = { v: 0 };
  el.textContent = '0';
  tl.to(
    o,
    {
      v: end,
      duration: dur,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = fmt.format(Math.round(o.v));
      },
    },
    at,
  );
}

/** Desenha um traço SVG (circle/polyline/path) com stroke-dashoffset. */
export function drawStroke(tl: TL, els: SVGGeometryElement[], at: number, dur = 0.5) {
  els.forEach((el) => {
    const len = el.getTotalLength();
    gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(el, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut' }, at);
  });
}

/** Posição de um elemento dentro de um ancestral, ignorando transforms (usa offsetTop/Left). */
export function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
