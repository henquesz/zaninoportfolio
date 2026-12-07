import * as THREE from 'three';
import { bandChunk, type SharedUniforms } from './chunks';
import { createShapes, type Shape, type ShapeCtx, type ShapeKey } from './shapes';

/** Onde e em que escala uma forma é desenhada (coordenadas do mundo). */
export interface Pose {
  shape: ShapeKey;
  x: number;
  y: number;
  z: number;
  /** escala: 1 unidade local -> s unidades do mundo */
  s: number;
  alpha?: number;
}

interface Xf {
  x: number;
  y: number;
  z: number;
  s: number;
  cx: number;
  sx: number;
  cy: number;
  sy: number;
  world: boolean;
  alpha: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Sistema de partículas único. A cada quadro interpola entre duas poses (forma + âncora),
 * com atraso por ponto e um desvio em arco, para a transição parecer orgânica.
 * Posições são calculadas na CPU (poucos milhares de pontos) e enviadas ao buffer.
 */
export class Particles {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly N: number;
  readonly shapes: Record<ShapeKey, Shape>;
  private readonly pos: Float32Array;
  private readonly size: Float32Array;
  private readonly alpha: Float32Array;
  private readonly hi: Float32Array;
  private readonly seed: Float32Array;
  private readonly dir: Float32Array;
  private readonly u: Record<string, THREE.IUniform>;
  /** mouse suavizado (-1..1), inclina as formas */
  tilt = { x: 0, y: 0 };

  constructor(shared: SharedUniforms, N: number) {
    this.N = N;
    this.shapes = createShapes(N);
    this.pos = new Float32Array(N * 3);
    this.size = new Float32Array(N);
    this.alpha = new Float32Array(N);
    this.hi = new Float32Array(N);
    this.seed = new Float32Array(N);
    this.dir = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      this.seed[i] = Math.random();
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(Math.random() * 2 - 1);
      this.dir[i * 3] = Math.sin(ph) * Math.cos(th);
      this.dir[i * 3 + 1] = Math.sin(ph) * Math.sin(th);
      this.dir[i * 3 + 2] = Math.cos(ph);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aHi', new THREE.BufferAttribute(this.hi, 1).setUsage(THREE.DynamicDrawUsage));

    this.u = {
      ...shared,
      uSizeK: { value: 1 },
      uOpacity: { value: 0 },
      uOnLight: { value: new THREE.Color('#5F82AE') },
      uOnDark: { value: new THREE.Color('#B9CDE6') },
      uHiLight: { value: new THREE.Color('#2F5A8F') },
      uHiDark: { value: new THREE.Color('#FFFFFF') },
      /** no fundo claro as partículas ficam bem mais discretas */
      uLightK: { value: 0.5 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aHi;
        uniform float uDpr;
        uniform float uSizeK;
        varying float vAlpha;
        varying float vHi;
        varying float vFog;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float dist = -mv.z;
          gl_PointSize = aSize * (1.0 + aHi * 0.25) * uDpr * uSizeK * (12.0 / max(dist, 0.6));
          vAlpha = aAlpha * smoothstep(0.4, 1.6, dist);
          vHi = aHi;
          vFog = clamp((dist - 12.0) / 20.0, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        ${bandChunk}
        uniform vec3 uOnLight;
        uniform vec3 uOnDark;
        uniform vec3 uHiLight;
        uniform vec3 uHiDark;
        uniform float uOpacity;
        uniform float uLightK;
        varying float vAlpha;
        varying float vHi;
        varying float vFog;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = 1.0 - smoothstep(0.36, 0.5, d);
          if (a < 0.01 || vAlpha < 0.004) discard;
          float dark = darkMask(cssCoord());
          vec3 base = mix(uOnLight, uOnDark, dark);
          vec3 hi = mix(uHiLight, uHiDark, dark);
          vec3 col = mix(base, hi, vHi);
          // no palco branco as partículas somem (só a borda escura do zoom continua pontilhada)
          float k = mix(uLightK, 1.0, dark) * (1.0 - cleanMask(cssCoord(), dark));
          gl_FragColor = vec4(col, a * vAlpha * uOpacity * k * mix(1.0, 0.4, vFog));
        }
      `,
    });

    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 2;
  }

  set opacity(v: number) {
    this.u.uOpacity.value = v;
    this.points.visible = v > 0.002;
  }
  set sizeK(v: number) {
    this.u.uSizeK.value = v;
  }

  private xf(p: Pose, sh: Shape, t: number): Xf {
    const spin = sh.spin(t);
    const rx = spin.rx + (sh.world ? 0 : this.tilt.y * 0.16);
    const ry = spin.ry + (sh.world ? 0 : this.tilt.x * 0.32);
    return {
      x: p.x,
      y: p.y,
      z: p.z,
      s: p.s,
      cx: Math.cos(rx),
      sx: Math.sin(rx),
      cy: Math.cos(ry),
      sy: Math.sin(ry),
      world: !!sh.world,
      alpha: p.alpha ?? 1,
    };
  }

  /** Interpola da pose `a` para a pose `b` (mix 0..1). */
  update(a: Pose, b: Pose, mix: number, t: number, ctx: ShapeCtx) {
    if (!this.points.visible) return;
    const A = this.shapes[a.shape];
    const B = this.shapes[b.shape];
    A.tick?.(t, ctx);
    if (B !== A) B.tick?.(t, ctx);
    const ta = this.xf(a, A, t);
    const tb = this.xf(b, B, t);

    const spread = 0.38;
    const amp = Math.min(Math.max(ta.world ? 0 : ta.s, tb.world ? 0 : tb.s) * 0.35, 1.2) || 0.6;
    const parX = this.tilt.x * 0.35;
    const parY = -this.tilt.y * 0.2;
    const out = [0, 0, 0];
    const apply = (f: Xf, p: Float32Array, i: number, o: number[]) => {
      const lx = p[i * 3];
      const ly = p[i * 3 + 1];
      const lz = p[i * 3 + 2];
      if (f.world) {
        const depth = (lz + 18) / 21;
        o[0] = lx + parX * depth;
        o[1] = ly + parY * depth;
        o[2] = lz;
        return;
      }
      const x1 = lx * f.cy + lz * f.sy;
      const z1 = -lx * f.sy + lz * f.cy;
      const y2 = ly * f.cx - z1 * f.sx;
      const z2 = ly * f.sx + z1 * f.cx;
      o[0] = f.x + x1 * f.s;
      o[1] = f.y + y2 * f.s;
      o[2] = f.z + z2 * f.s;
    };

    const same = A === B && mix <= 0;
    for (let i = 0; i < this.N; i++) {
      const k = clamp01((mix - this.seed[i] * spread) / (1 - spread));
      const e = easeInOutCubic(k);
      apply(ta, A.p, i, out);
      let x = out[0];
      let y = out[1];
      let z = out[2];
      let sz = A.s[i];
      let al = A.a[i] * ta.alpha;
      let h = A.h[i];
      if (!same && e > 0) {
        apply(tb, B.p, i, out);
        const bump = Math.sin(e * Math.PI) * amp;
        x += (out[0] - x) * e + this.dir[i * 3] * bump;
        y += (out[1] - y) * e + this.dir[i * 3 + 1] * bump;
        z += (out[2] - z) * e + this.dir[i * 3 + 2] * bump;
        sz += (B.s[i] - sz) * e;
        al += (B.a[i] * tb.alpha - al) * e;
        h += (B.h[i] - h) * e;
      }
      this.pos[i * 3] = x;
      this.pos[i * 3 + 1] = y;
      this.pos[i * 3 + 2] = z;
      this.size[i] = sz;
      this.alpha[i] = al;
      this.hi[i] = h;
    }
    const g = this.points.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.aSize.needsUpdate = true;
    g.attributes.aAlpha.needsUpdate = true;
    g.attributes.aHi.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}
