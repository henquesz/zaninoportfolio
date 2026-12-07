import * as THREE from 'three';
import { createShared, type SharedUniforms } from './chunks';
import { Background, HALFTONE_BLOBS } from './Background';
import { Blobs } from './Blobs';
import { Particles, type Pose } from './Particles';
import { METHOD_SHAPES, type ShapeKey } from './shapes';
import { METHOD_END, type MotionState } from '../motion/state';

const FOV = 30;
const CAM_Z = 12;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

interface P2 {
  x: number;
  y: number;
}

/** Catmull-Rom passando pelos pontos, com tempos (knots) próprios para cada ponto. */
function catmull(pts: P2[], u: number, knots: number[]): P2 {
  const n = pts.length - 1;
  const v = clamp01(u);
  let i = 0;
  while (i < n - 1 && v > knots[i + 1]) i++;
  const t = clamp01((v - knots[i]) / (knots[i + 1] - knots[i]));
  const p0 = pts[Math.max(i - 1, 0)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(i + 2, n)];
  const t2 = t * t;
  const t3 = t2 * t;
  const c = (a: number, b: number, cc: number, d: number) =>
    0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
  return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
}

interface Els {
  heroStage: HTMLElement;
  band1: HTMLElement;
  band2: HTMLElement;
  methodPin: HTMLElement;
  methodPanel: HTMLElement;
  contactStage: HTMLElement;
  nav: HTMLElement | null;
  hudXY: HTMLElement | null;
}

export interface WorldOptions {
  mobile: boolean;
}

/**
 * Cena WebGL fixa atrás do conteúdo. Desenha, nesta ordem:
 * 1) fundo halftone + faixas claras/escuras, 2) esferas (raymarch), 3) partículas.
 */
export class World {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly shared: SharedUniforms;
  private readonly bg: Background;
  private readonly blobs: Blobs;
  private readonly particles: Particles;
  private readonly S: MotionState;
  private readonly els: Els;
  private readonly mobile: boolean;

  private W = 1;
  private H = 1;
  private dpr = 1;
  private visH = 1;
  private wave = 0;
  private navDark = false;
  private frame = 0;
  private readonly blobTargets: THREE.Vector4[];

  constructor(canvas: HTMLCanvasElement, state: MotionState, opts: WorldOptions) {
    THREE.ColorManagement.enabled = false;
    this.S = state;
    this.mobile = opts.mobile;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setClearColor(0xe9eff5, 1);

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    this.camera.position.set(0, 0, CAM_Z);

    this.shared = createShared();
    this.bg = new Background(this.shared);
    this.blobs = new Blobs(this.shared);
    this.particles = new Particles(this.shared, opts.mobile ? 1400 : 2400);
    this.scene.add(this.bg.mesh, this.blobs.mesh, this.particles.points);
    this.blobTargets = Array.from({ length: HALFTONE_BLOBS }, () => new THREE.Vector4(-9999, -9999, 1, 0));

    const $ = (id: string) => document.getElementById(id) as HTMLElement;
    this.els = {
      heroStage: $('heroStage'),
      band1: $('band1'),
      band2: $('band2'),
      methodPin: $('methodPin'),
      methodPanel: $('methodPanel'),
      contactStage: $('contactStage'),
      nav: document.getElementById('nav'),
      hudXY: document.getElementById('hudXY'),
    };
    const hudN = document.getElementById('hudN');
    if (hudN) hudN.textContent = `n = ${this.particles.N.toLocaleString('pt-BR')} pontos`;

    this.bg.cell = opts.mobile ? 7 : 9;
    this.resize();
  }

  resize() {
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 1.75);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.W, this.H, false);
    this.camera.aspect = this.W / this.H;
    this.camera.updateProjectionMatrix();
    this.visH = 2 * Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    this.shared.uRes.value.set(this.W, this.H);
    this.shared.uDpr.value = this.dpr;
    this.particles.sizeK = Math.min(1.35, Math.max(0.72, this.H / 900));
    this.blobs.pixAngle = this.visH / this.H / CAM_Z / this.dpr;
  }

  /** px da tela -> mundo (plano z = 0) */
  private toWorld(px: number, py: number) {
    const wpp = this.visH / this.H;
    return { x: (px - this.W / 2) * wpp, y: -(py - this.H / 2) * wpp };
  }

  update(time: number, dt: number) {
    const { S, W, H } = this;
    const t = S.reduced ? 0 : time;
    this.frame++;
    this.shared.uTime.value = time;

    // ---------------------------------------------------------------- faixas
    const b1 = this.els.band1.getBoundingClientRect();
    const b2 = this.els.band2.getBoundingClientRect();
    this.shared.uBand1.value.set(b1.top, b1.bottom);
    this.shared.uBand2.value.set(b2.top, b2.bottom + 800);
    this.wave = damp(this.wave, S.reduced ? 0 : Math.min(Math.abs(S.velocity) * 1.2, 44), 5, dt);
    this.shared.uWave.value = this.wave;

    // ----------------------------------------------------------------- mouse
    const m = S.mouse;
    m.sx = damp(m.sx, m.x, 3.5, dt);
    m.sy = damp(m.sy, m.y, 3.5, dt);
    this.particles.tilt.x = S.reduced ? 0 : m.sx;
    this.particles.tilt.y = S.reduced ? 0 : m.sy;

    // ----------------------------------------------------------------- âncoras
    const scrollY = window.scrollY;
    const hero = this.els.heroStage.getBoundingClientRect();
    const heroC: P2 = { x: hero.left + hero.width / 2, y: hero.top + hero.height / 2 + scrollY };
    const Rhero = Math.min(hero.width, hero.height) * (this.mobile ? 0.3 : 0.27);

    const pin = this.els.methodPin.getBoundingClientRect();
    const pan = this.els.methodPanel.getBoundingClientRect();
    const panelC: P2 = { x: pan.left + pan.width / 2, y: pan.top - pin.top + pan.height / 2 };
    const panelPx = Math.min(pan.width * 0.36, pan.height * 0.44);

    const cs = this.els.contactStage.getBoundingClientRect();
    const contactC: P2 = { x: cs.left + cs.width / 2, y: cs.top + cs.height / 2 };
    const Rc = Math.min(cs.width, cs.height) * 0.27;

    const wpp = this.visH / H;
    const tr = S.travel;
    const mt = S.method;
    const ct = S.contact;
    const intro = S.intro;

    // trajeto em S: hero (direita) -> esquerda (antes do título entrar) -> direita (ao lado do título) -> painel
    const path: P2[] = this.mobile
      ? [heroC, { x: W * 0.28, y: H * 0.3 }, { x: W * 0.74, y: H * 0.34 }, panelC]
      : [heroC, { x: W * 0.3, y: H * 0.34 }, { x: W * 0.76, y: H * 0.46 }, panelC];
    const sphereP = catmull(path, tr, [0, 0.24, 0.55, 1]);
    const sphereRpx = lerp(Rhero, panelPx * 0.62, smooth(0.22, 0.7, tr)) * easeOutBack(clamp01(intro));

    // ---------------------------------------------------------------- esferas
    let blobMode: 'hero' | 'contact' | 'off' = 'off';
    if (ct > 0.55) blobMode = 'contact';
    else if (mt <= 0.0001 && tr < 0.74) blobMode = 'hero';

    if (blobMode !== 'off') {
      const isContact = blobMode === 'contact';
      const c = isContact ? contactC : sphereP;
      const Rpx = isContact ? Rc : sphereRpx;
      const R = Math.max(Rpx * wpp, 1e-3);
      const C = this.toWorld(c.x, c.y);
      const merge = isContact ? 1 - smooth(0.84, 1, ct) : smooth(0.0, 0.24, tr);
      const free = 1 - merge;

      const mx = m.sx * 0.14 * R;
      const my = -m.sy * 0.1 * R;
      const a1 = t * 0.42;
      const a2 = -t * 0.31 + 2.2;
      // órbitas com "respiração": as menores se afastam e voltam, grudando na maior quando chegam perto
      const breathe1 = 1.5 + Math.sin(t * 0.37) * 0.3;
      const breathe2 = 1.38 + Math.cos(t * 0.29 + 1.3) * 0.32;
      const o: [number, number, number][] = [
        [Math.sin(t * 0.5) * 0.05 * R, Math.cos(t * 0.42) * 0.06 * R, 0],
        [Math.cos(a1) * breathe1 * R + m.sx * 0.18 * R, Math.sin(a1 * 0.8) * 0.5 * R + 0.12 * R - m.sy * 0.14 * R, Math.sin(a1) * 0.9 * R],
        [Math.cos(a2) * breathe2 * R + m.sx * 0.12 * R, -0.34 * R + Math.sin(a2 * 1.3) * 0.32 * R - m.sy * 0.1 * R, Math.sin(a2) * 0.95 * R],
      ];
      this.blobs.centers.forEach((v, i) => v.set(C.x + mx + o[i][0] * free, C.y + my + o[i][1] * free, o[i][2] * free));
      this.blobs.radii.set(lerp(0.9 * R, R, merge), lerp(0.46 * R, 0.45 * R, merge), lerp(0.33 * R, 0.33 * R, merge));
      this.blobs.k = lerp(0.3 * R, 0.16 * R, merge);
      this.blobs.setBox(new THREE.Vector3(C.x + mx, C.y + my, 0), lerp(5 * R, 2.4 * R, merge));
      this.blobs.dotFreq = 6.5 / R;
      if (isContact) {
        this.blobs.dissolve = 1 - smooth(0.6, 0.85, ct);
        this.blobs.alpha = smooth(0.58, 0.68, ct);
      } else {
        this.blobs.dissolve = smooth(0.4, 0.68, tr);
        this.blobs.alpha = (1 - smooth(0.6, 0.72, tr)) * clamp01(intro * 3);
      }
    } else {
      this.blobs.alpha = 0;
    }

    // ----------------------------------------------------------- partículas
    const P = this.toWorld(panelC.x, panelC.y);
    const panelS = panelPx * wpp;
    const panelPose = (shape: ShapeKey, s = panelS): Pose => ({ shape, x: P.x, y: P.y, z: 0, s });
    const fieldPose: Pose = { shape: 'field', x: 0, y: 0, z: 0, s: 1 };

    let A: Pose = fieldPose;
    let B: Pose = fieldPose;
    let mix = 0;
    let pOpacity = 1;
    let reveal = 0;

    if (ct > 0.0001) {
      const CC = this.toWorld(contactC.x, contactC.y);
      A = fieldPose;
      B = { shape: 'sphere', x: CC.x, y: CC.y, z: 0, s: Rc * wpp };
      mix = smooth(0.04, 0.58, ct);
      pOpacity = 1 - smooth(0.74, 0.88, ct);
      reveal = 1e5;
    } else if (mt >= 6) {
      const z = mt - 6;
      if (z < 0.45) {
        A = panelPose('doc');
        B = panelPose('sphere', panelS * 0.7);
        mix = smooth(0.02, 0.42, z);
      } else {
        const zz = clamp01((z - 0.45) / 0.95);
        const grow = 1 + Math.pow(zz, 2.2) * 5.5;
        A = panelPose('sphere', panelS * 0.7 * grow);
        B = fieldPose;
        mix = smooth(0.05, 0.9, zz);
        // no fim o círculo cobre até o canto mais distante da tela (sem "salto" para o branco)
        const coverR = Math.hypot(Math.max(panelC.x, W - panelC.x), Math.max(panelC.y, H - panelC.y)) * 1.04;
        const ring = panelPx * 0.7 * grow * 0.97 * smooth(0, 0.08, zz);
        reveal = mt >= METHOD_END - 0.01 ? 1e5 : lerp(ring, Math.max(ring, coverR), smooth(0.72, 0.98, zz));
        // palco montado (tudo branco): as partículas ficariam invisíveis, então nem calcula
        if (reveal >= 1e5) pOpacity = 0;
      }
    } else if (mt > 0.0001) {
      const i = Math.min(Math.floor(mt), 5);
      const f = mt - i;
      A = panelPose(METHOD_SHAPES[i]);
      B = panelPose(METHOD_SHAPES[Math.min(i + 1, 5)]);
      mix = i < 5 ? smooth(0.5, 0.95, f) : 0;
    } else {
      const SP = this.toWorld(sphereP.x, sphereP.y);
      A = { shape: 'sphere', x: SP.x, y: SP.y, z: 0, s: sphereRpx * wpp };
      B = panelPose('scatter');
      mix = smooth(0.66, 1, tr);
      pOpacity = smooth(0.46, 0.6, tr);
    }

    this.shared.uReveal.value.set(panelC.x, panelC.y, reveal);
    this.particles.opacity = pOpacity;
    this.particles.update(A, B, mix, t, { scroll: S.stage });

    // ------------------------------------------------------ halftone (fundo)
    const T = this.blobTargets;
    T.forEach((v) => v.set(v.x, v.y, v.z, 0));
    if (ct > 0.0001) {
      T[0].set(contactC.x, contactC.y, Rc * 2.3, 0.42 * smooth(0.2, 0.7, ct));
      T[1].set(W * 0.06, H * 0.12, H * 0.24, 0.16);
    } else if (mt >= 6.45) {
      // palco: fundo branco liso (o shader já zera os pontos ali)
    } else if (mt > 0.0001) {
      T[0].set(panelC.x, panelC.y, panelPx * 1.5, 0.22 * (1 - smooth(6, 6.4, mt)));
    } else {
      // hero limpo: só um halo leve de pontos atrás das esferas, nada nos cantos
      T[0].set(sphereP.x, sphereP.y, Math.max(sphereRpx, 40) * 1.45, lerp(0.34, 0.2, smooth(0.2, 0.55, tr)));
    }
    if (m.px > -9000 && !S.reduced) T[4].set(m.px, m.py, H * 0.07, 0.1);
    this.bg.blobs.forEach((b, i) => {
      const tg = T[i];
      // posição salta direto se o alvo estava "desligado", senão suaviza
      if (b.w < 0.01) {
        b.x = tg.x;
        b.y = tg.y;
      }
      b.x = damp(b.x, tg.x, 6, dt);
      b.y = damp(b.y, tg.y, 6, dt);
      b.z = damp(b.z, tg.z, 5, dt);
      b.w = damp(b.w, tg.w, 4, dt);
    });
    this.bg.fade = clamp01(intro);

    // ------------------------------------------------------------- nav + HUD
    const ny = 36;
    const rv = this.shared.uReveal.value;
    const inB1 = ny > b1.top && ny < b1.bottom && Math.hypot(W / 2 - rv.x, ny - rv.y) > rv.z;
    const inB2 = ny > b2.top && ny < b2.bottom + 800;
    const dark = inB1 || inB2;
    if (dark !== this.navDark && this.els.nav) {
      this.navDark = dark;
      this.els.nav.classList.toggle('is-dark', dark);
    }
    if (this.els.hudXY && this.frame % 4 === 0 && mt > 0 && mt < 6) {
      this.els.hudXY.textContent = `x ${(m.sx * 0.5 + 0.5).toFixed(2)} · y ${(0.5 - m.sy * 0.5).toFixed(2)}`;
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.bg.dispose();
    this.blobs.dispose();
    this.particles.dispose();
    this.renderer.dispose();
  }
}
