import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECT_GROUPS } from '../content';
import type { MotionState } from './state';
import { $, $$, type TL } from './utils';
import {
  buildAboutIntro,
  buildAboutServices,
  buildBeni,
  buildCareer,
  buildCentral,
  buildLia,
  buildPortal,
  buildProjects,
  layoutCareerDots,
} from './scenes';

export type StageLabel = 'about' | 'career' | 'projects' | 'portal' | 'lia' | 'beni' | 'central';

export interface StageApi {
  /** posição de scroll (px) em que a cena já está montada */
  scrollFor: (label: StageLabel) => number | null;
}

const BASE_W = 1280;
const BASE_H = 720;
/** px de scroll por unidade de timeline (em fração da altura da janela) */
const UNIT = 0.5;

export function fitStage() {
  const box = document.getElementById('stageBox');
  if (!box) return;
  const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
  const s = Math.min((window.innerWidth * 0.92) / BASE_W, (window.innerHeight - nav - 30) / BASE_H, 1.32);
  box.style.setProperty('--s', s.toFixed(4));
}

export function initStage(S: MotionState): StageApi {
  const scene = (name: string) => $(`[data-scene="${name}"]`);
  const about = scene('about');
  const career = scene('career');
  const projects = scene('projects');
  const portal = scene('portal');
  const lia = scene('lia');
  const beni = scene('beni');
  const central = scene('central');

  layoutCareerDots(career);

  /* ---------------------------------------------- mobile / movimento reduzido */
  if (S.mode === 'flow') {
    const pairs: [HTMLElement, () => TL][] = [
      [
        about,
        () => {
          const t = gsap.timeline();
          t.add(buildAboutIntro(about), 0).add(buildAboutServices(about), 0.5);
          return t;
        },
      ],
      [career, () => buildCareer(career)],
      [projects, () => buildProjects(projects)],
      [portal, () => buildPortal(portal)],
      [lia, () => buildLia(lia)],
      [beni, () => buildBeni(beni)],
      [central, () => buildCentral(central)],
    ];
    pairs.forEach(([el, build]) => {
      const tl = build();
      if (S.reduced) {
        tl.progress(1);
        return;
      }
      ScrollTrigger.create({ trigger: el, start: 'top 82%', end: 'bottom 70%', scrub: 0.6, animation: tl });
    });
    ScrollTrigger.create({
      trigger: '#sobre',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => (S.stage = self.progress),
    });
    return {
      scrollFor: (label) => {
        const el = scene(label);
        return el ? el.getBoundingClientRect().top + window.scrollY - 40 : null;
      },
    };
  }

  /* ----------------------------------------------------- desktop: palco preso */
  fitStage();
  const chrome = $('.proj-chrome');
  const track = $$('.pc-track li');
  const pcGroup = $('#pcGroup');
  const pcTitle = $('#pcTitle');
  gsap.set([career, projects, portal, lia, beni, central, chrome], { autoAlpha: 0 });

  // título do "Sobre" se monta enquanto o palco sobe para a tela
  ScrollTrigger.create({
    trigger: '#sobre',
    start: 'top 78%',
    end: 'top top',
    scrub: 0.6,
    animation: buildAboutIntro(about),
  });

  const master = gsap.timeline({ defaults: { ease: 'none' } });
  const labels: Partial<Record<StageLabel, number>> = {};
  const built: Partial<Record<StageLabel, number>> = {};
  const HOLD = 0.6;

  const sceneOut = (el: HTMLElement, at: number) => {
    master.to(el.children, { autoAlpha: 0, y: -56, stagger: 0.05, duration: 0.45, ease: 'power2.in' }, at);
    master.set(el, { autoAlpha: 0 }, at + 0.55);
  };
  const sceneIn = (label: StageLabel, el: HTMLElement, tl: TL, at: number) => {
    labels[label] = at;
    master.set(el, { autoAlpha: 1 }, at);
    master.add(tl, at);
    built[label] = at + tl.duration();
    return at + tl.duration();
  };

  let t = 0;
  labels.about = 0;
  const services = buildAboutServices(about);
  master.add(services, 0.1);
  built.about = 0.1 + services.duration();
  t = built.about + HOLD;

  sceneOut(about, t);
  t = sceneIn('career', career, buildCareer(career), t + 0.4) + HOLD;

  sceneOut(career, t);
  t = sceneIn('projects', projects, buildProjects(projects), t + 0.4) + HOLD;

  sceneOut(projects, t);
  master.fromTo(chrome, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, t + 0.3);
  t = sceneIn('portal', portal, buildPortal(portal), t + 0.4) + HOLD;

  sceneOut(portal, t);
  t = sceneIn('lia', lia, buildLia(lia), t + 0.4) + HOLD;

  sceneOut(lia, t);
  t = sceneIn('beni', beni, buildBeni(beni), t + 0.4) + HOLD;

  sceneOut(beni, t);
  t = sceneIn('central', central, buildCentral(central), t + 0.4) + HOLD * 1.6;
  master.set({}, {}, t);

  // nó ativo do mapa compacto + grupo (Comercial / Operação)
  const order: StageLabel[] = ['portal', 'lia', 'beni', 'central'];
  let active = -2;
  master.eventCallback('onUpdate', () => {
    const now = master.time();
    let idx = -1;
    order.forEach((l, i) => {
      if (now >= (labels[l] ?? Infinity) - 0.05) idx = i;
    });
    if (idx === active) return;
    active = idx;
    track.forEach((li, i) => {
      li.classList.toggle('is-on', i === idx);
      li.classList.toggle('is-done', i < idx);
    });
    const g = PROJECT_GROUPS[idx >= 2 ? 1 : 0];
    if (pcGroup && pcGroup.textContent !== g.label) {
      gsap.fromTo([pcGroup, pcTitle], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05 });
      pcGroup.textContent = g.label;
      if (pcTitle) pcTitle.textContent = g.title;
    }
  });

  const st = ScrollTrigger.create({
    trigger: '#sobre',
    start: 'top top',
    end: () => `+=${Math.round(master.duration() * window.innerHeight * UNIT)}`,
    pin: '#stagePin',
    scrub: 0.6,
    animation: master,
    onUpdate: (self) => (S.stage = self.progress),
    onRefresh: (self) => (S.stage = self.progress),
  });

  return {
    scrollFor: (label) => {
      const time = label === 'about' ? (built.about ?? 0) : built[label];
      if (time == null) return null;
      return st.start + (time / master.duration()) * (st.end - st.start);
    },
  };
}
