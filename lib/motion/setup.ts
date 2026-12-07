import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { World } from '../gl/World';
import { runtime } from '../runtime';
import { createState } from './state';
import { initHero } from './hero';
import { initMethod } from './method';
import { fitStage, initStage, type StageApi, type StageLabel } from './stage';
import { initContact } from './contact';

gsap.registerPlugin(ScrollTrigger, SplitText);

const DEV = process.env.NODE_ENV !== 'production';

const STAGE_TARGETS: Record<string, StageLabel> = {
  sobre: 'about',
  projetos: 'projects',
  'p-portal': 'portal',
  'p-lia': 'lia',
  'p-beni': 'beni',
  'p-central': 'central',
};

/**
 * Liga tudo: WebGL, smooth scroll (Lenis), timelines (GSAP) e navegação.
 * Devolve a função de limpeza (o React chama ao desmontar / no StrictMode).
 */
export function initExperience(canvas: HTMLCanvasElement): () => void {
  const root = document.documentElement;
  const S = createState();
  S.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNarrow = () => window.innerWidth < 900 || window.innerHeight < 560;
  const mobile = window.innerWidth < 900;
  S.mode = S.reduced || isNarrow() ? 'flow' : 'stage';
  const modeClass = S.mode === 'stage' ? 'is-stage' : 'is-flow';
  root.classList.add(modeClass);
  if (S.reduced) root.classList.add('is-reduced');
  ScrollTrigger.config({ ignoreMobileResize: true });

  let disposed = false;
  let stage: StageApi | null = null;

  /* ------------------------------------------------------------ WebGL */
  let world: World | null = null;
  try {
    world = new World(canvas, S, { mobile });
  } catch (err) {
    console.warn('[zanino] WebGL indisponível, usando fallback CSS', err);
    root.classList.add('no-gl');
  }

  /* ----------------------------------------------------- smooth scroll */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const lenis = S.reduced ? null : new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
  lenis?.on('scroll', (l: Lenis) => {
    S.velocity = l.velocity;
    ScrollTrigger.update();
  });
  if (DEV) {
    Object.assign(window, { __lenis: lenis, __S: S, __ST: ScrollTrigger });
  }

  const tick = (time: number, deltaMs: number) => {
    lenis?.raf(time * 1000);
    if (world) {
      world.update(time, Math.min(deltaMs / 1000, 0.05));
      world.render();
    }
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  /* ------------------------------------------------------------ mouse */
  const onMove = (e: PointerEvent) => {
    S.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    S.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    S.mouse.px = e.clientX;
    S.mouse.py = e.clientY;
  };
  const onLeave = () => {
    S.mouse.px = -9999;
    S.mouse.py = -9999;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  /* -------------------------------------------------------- navegação */
  const targetY = (id: string): number | null => {
    if (id === 'top') return 0;
    const stageLabel = STAGE_TARGETS[id];
    if (stageLabel && stage) return stage.scrollFor(stageLabel);
    const el = document.getElementById(id);
    if (!el) return null;
    // o método começa um pouco depois do topo para o título já estar montado
    const extra = id === 'metodo' ? window.innerHeight * 0.35 : 0;
    return el.getBoundingClientRect().top + window.scrollY + extra;
  };
  const scrollToId = (id: string, immediate = false) => {
    const y = targetY(id);
    if (y == null) return;
    if (lenis) {
      const dist = Math.abs(y - window.scrollY);
      lenis.scrollTo(y, {
        immediate,
        duration: Math.min(2.8, Math.max(1.1, dist / 3200)),
        easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    } else {
      window.scrollTo({ top: y, behavior: immediate || S.reduced ? 'auto' : 'smooth' });
    }
  };
  runtime.scrollTo = (id) => scrollToId(id);
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-nav]');
    if (!a?.dataset.nav) return;
    e.preventDefault();
    scrollToId(a.dataset.nav);
  };
  document.addEventListener('click', onClick);

  /* --------------------------------------------------------- timelines */
  const ctx = gsap.context(() => {});
  const build = async () => {
    await document.fonts.ready;
    if (disposed) return;
    ctx.add(() => {
      initHero(S);
      initMethod(S);
      stage = initStage(S);
      initContact(S);
    });
    ScrollTrigger.refresh();
    const hash = window.location.hash.slice(1);
    if (hash) requestAnimationFrame(() => scrollToId(hash, true));
  };
  void build();

  /* ------------------------------------------------------------ resize */
  let lastNarrow = isNarrow();
  const onResize = () => {
    world?.resize();
    if (S.mode === 'stage') fitStage();
    const n = isNarrow();
    if (n !== lastNarrow && !S.reduced) window.location.reload();
    lastNarrow = n;
  };
  window.addEventListener('resize', onResize);

  return () => {
    disposed = true;
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    world?.dispose();
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('click', onClick);
    window.removeEventListener('resize', onResize);
    root.classList.remove(modeClass, 'is-reduced', 'no-gl');
  };
}
