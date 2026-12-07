/**
 * Formas das partículas. Cada forma preenche N pontos em espaço local (~[-1.4, 1.4]),
 * com tamanho (px), opacidade e "destaque" por ponto. Pontos que sobram ficam invisíveis
 * sobre um ponto visível, para que a transição pareça fusão e não sumiço.
 */

export type ShapeKey = 'sphere' | 'scatter' | 'database' | 'bars' | 'funnel' | 'network' | 'doc' | 'field';

export interface ShapeCtx {
  /** progresso extra para formas que respondem ao scroll (campo de fundo) */
  scroll: number;
}

export interface Shape {
  p: Float32Array;
  s: Float32Array;
  a: Float32Array;
  h: Float32Array;
  /** forma em coordenadas do mundo (sem âncora/escala) */
  world?: boolean;
  tick?: (t: number, ctx: ShapeCtx) => void;
  spin: (t: number) => { rx: number; ry: number };
}

type Pt = [x: number, y: number, z: number, size: number, alpha: number, hi: number];

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rng: () => number) {
  const u = Math.max(rng(), 1e-6);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function alloc(N: number): Omit<Shape, 'spin'> {
  return { p: new Float32Array(N * 3), s: new Float32Array(N), a: new Float32Array(N), h: new Float32Array(N) };
}

/** Grava a lista na forma: corta o excesso pelo fim, embaralha a ordem e preenche o resto com pontos ocultos. */
function pack(N: number, pts: Pt[], rng: () => number, shuffle = true): Omit<Shape, 'spin'> {
  const sh = alloc(N);
  const list = pts.slice(0, N);
  if (shuffle) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  }
  const n = list.length;
  for (let i = 0; i < N; i++) {
    const src = i < n ? list[i] : list[Math.floor(rng() * n)];
    sh.p[i * 3] = src[0];
    sh.p[i * 3 + 1] = src[1];
    sh.p[i * 3 + 2] = src[2];
    sh.s[i] = i < n ? src[3] : 0;
    sh.a[i] = i < n ? src[4] : 0;
    sh.h[i] = i < n ? src[5] : 0;
  }
  return sh;
}

/* ---------------------------------------------------------------- esfera */
function sphere(N: number): Shape {
  const sh = alloc(N);
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const th = i * GOLDEN;
    sh.p[i * 3] = Math.cos(th) * r;
    sh.p[i * 3 + 1] = y;
    sh.p[i * 3 + 2] = Math.sin(th) * r;
    sh.s[i] = 3;
    sh.a[i] = 1;
  }
  return { ...sh, spin: (t) => ({ rx: 0.2, ry: t * 0.18 }) };
}

/* ------------------------------------------------- 1. dados perdidos */
function scatter(N: number, rng: () => number): Shape {
  // três "ilhas" (planilhas, sistemas, dia a dia) + poeira espalhada
  const clusters = [
    [-0.8, 0.4, 0.15, 0.36],
    [0.74, 0.44, -0.25, 0.3],
    [0.04, -0.52, 0.25, 0.42],
  ];
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    let x: number, y: number, z: number;
    if (rng() < 0.58) {
      const c = clusters[i % 3];
      x = c[0] + gauss(rng) * c[3] * 0.55;
      y = c[1] + gauss(rng) * c[3] * 0.5;
      z = c[2] + gauss(rng) * c[3] * 0.55;
    } else {
      x = (rng() * 2 - 1) * 1.45;
      y = (rng() * 2 - 1) * 0.98;
      z = (rng() * 2 - 1) * 0.8;
    }
    pts.push([x, y, z, 1.8 + rng() * 3.2, 0.3 + rng() * 0.7, rng() < 0.025 ? 1 : 0]);
  }
  const sh = pack(N, pts, rng, false);
  const base = sh.p.slice();
  const ph = Float32Array.from({ length: N }, () => rng() * Math.PI * 2);
  return {
    ...sh,
    tick: (t) => {
      for (let i = 0; i < N; i++) {
        const k = ph[i];
        sh.p[i * 3] = base[i * 3] + Math.sin(t * 0.55 + k) * 0.028;
        sh.p[i * 3 + 1] = base[i * 3 + 1] + Math.cos(t * 0.47 + k * 1.7) * 0.028;
        sh.p[i * 3 + 2] = base[i * 3 + 2] + Math.sin(t * 0.39 + k * 2.3) * 0.02;
      }
    },
    spin: (t) => ({ rx: 0.08, ry: Math.sin(t * 0.2) * 0.35 }),
  };
}

/* ------------------------------------------- 2. engenharia de dados */
function database(N: number, rng: () => number): Shape {
  const k = Math.sqrt(N / 2400);
  const R = 0.8;
  const H = 0.38;
  const G = 0.12;
  const top0 = (3 * H + 2 * G) / 2;
  const rows = Math.max(4, Math.round(8 * k));
  const M = Math.max(28, Math.round(72 * k));
  const pts: Pt[] = [];
  for (let L = 0; L < 3; L++) {
    const yTop = top0 - L * (H + G);
    for (let r = 0; r < rows; r++) {
      const y = yTop - (r / (rows - 1)) * H;
      const rim = r === 0 || r === rows - 1;
      for (let m = 0; m < M; m++) {
        const ang = (m / M) * Math.PI * 2 + (r % 2) * (Math.PI / M);
        // "luzes" de status na frente de cada disco
        const led = r === Math.floor(rows / 2) && m >= Math.round(M * 0.23) && m < Math.round(M * 0.23) + 3;
        pts.push([Math.cos(ang) * R, y, Math.sin(ang) * R, rim ? 3 : 2.2, rim ? 1 : 0.42, led ? 1 : 0]);
      }
    }
    if (L === 0) {
      for (const rr of [0.16, 0.32, 0.48, 0.64]) {
        const cnt = Math.round(((Math.PI * 2 * rr) / 0.068) * k);
        for (let m = 0; m < cnt; m++) {
          const ang = (m / cnt) * Math.PI * 2;
          pts.push([Math.cos(ang) * rr, yTop, Math.sin(ang) * rr, 2.4, 0.6, 0]);
        }
      }
    }
  }
  return { ...pack(N, pts, rng), spin: (t) => ({ rx: 0.45, ry: t * 0.22 }) };
}

/* ---------------------------------------------- 3. análise de dados */
function bars(N: number, rng: () => number): Shape {
  const k = N / 2400;
  const vals = [
    [0.35, 0.48, 0.42, 0.55, 0.4, 0.5, 0.38],
    [0.45, 0.4, 0.58, 0.5, 0.47, 1.0, 0.44],
    [0.3, 0.42, 0.36, 0.46, 0.52, 0.4, 0.35],
  ];
  const sec = k > 0.75 ? 3 : 2;
  const layer = k > 0.75 ? 0.07 : 0.085;
  const base = -0.82;
  const pts: Pt[] = [];
  vals.forEach((row, r) =>
    row.forEach((v, c) => {
      const spike = v === 1.0;
      const x0 = (c - 3) * 0.3;
      const z0 = (r - 1) * 0.34;
      const n = Math.max(2, Math.floor((v * 1.62) / layer));
      for (let l = 0; l < n; l++)
        for (let a = 0; a < sec; a++)
          for (let b = 0; b < sec; b++) {
            const off = (sec - 1) / 2;
            const topL = l === n - 1;
            pts.push([
              x0 + (a - off) * 0.045,
              base + l * layer,
              z0 + (b - off) * 0.045,
              spike ? 3.2 : 2.4,
              spike ? 1 : topL ? 1 : 0.72,
              spike ? 1 : 0,
            ]);
          }
    }),
  );
  // piso (vai por último: é o que sobra se faltar ponto)
  for (let x = -1.15; x <= 1.151; x += 0.12)
    for (let z = -0.6; z <= 0.601; z += 0.12) pts.push([x, base - 0.04, z, 1.9, 0.28, 0]);
  return { ...pack(N, pts, rng), spin: (t) => ({ rx: 0.32, ry: -0.55 + Math.sin(t * 0.25) * 0.3 }) };
}

/* -------------------------------------- 4. problema ou oportunidade */
function funnel(N: number, rng: () => number): Shape {
  const k = Math.sqrt(N / 2400);
  const ringN = Math.round(130 * k);
  const bracketPts: Pt[] = [];
  for (let y = -0.06; y <= 0.33; y += 0.026) bracketPts.push([0.62, y, 0, 2.4, 0.9, 0.7]);
  for (let x = 0.56; x <= 0.68; x += 0.026) {
    bracketPts.push([x, -0.06, 0, 2.4, 0.9, 0.7]);
    bracketPts.push([x, 0.33, 0, 2.4, 0.9, 0.7]);
  }
  const flowN = N - ringN - bracketPts.length;
  const sh = alloc(N);
  const u0 = Float32Array.from({ length: flowN }, () => rng());
  const a0 = Float32Array.from({ length: flowN }, () => rng() * Math.PI * 2);
  const jit = Float32Array.from({ length: flowN }, () => rng());

  // anel de impacto no gargalo
  for (let i = 0; i < ringN; i++) {
    const j = flowN + i;
    const ang = (i / ringN) * Math.PI * 2;
    sh.p[j * 3] = Math.cos(ang) * 0.36;
    sh.p[j * 3 + 1] = 0.03;
    sh.p[j * 3 + 2] = Math.sin(ang) * 0.36;
    sh.s[j] = 3;
    sh.a[j] = 1;
    sh.h[j] = 1;
  }
  bracketPts.forEach((b, i) => {
    const j = flowN + ringN + i;
    sh.p.set([b[0], b[1], b[2]], j * 3);
    sh.s[j] = b[3];
    sh.a[j] = b[4];
    sh.h[j] = b[5];
  });

  // fluxo descendo pela ampulheta: devagar logo acima do gargalo (a fila)
  const mapY = (u: number) => {
    if (u < 0.32) return 1 - (u / 0.32) * 0.72;
    if (u < 0.78) return 0.28 - ((u - 0.32) / 0.46) * 0.3;
    return -0.02 - ((u - 0.78) / 0.22) * 0.98;
  };
  const tick = (t: number) => {
    for (let i = 0; i < flowN; i++) {
      const u = (u0[i] + t * 0.05) % 1;
      const y = mapY(u);
      const r = (0.12 + 0.84 * Math.pow(Math.abs(y), 1.5)) * (0.96 + jit[i] * 0.08);
      const ang = a0[i] + t * 0.3 + y * 1.4;
      sh.p[i * 3] = Math.cos(ang) * r;
      sh.p[i * 3 + 1] = y;
      sh.p[i * 3 + 2] = Math.sin(ang) * r;
      sh.s[i] = 2.5;
      sh.a[i] = smooth(1, 0.84, Math.abs(y)) * 0.85;
      sh.h[i] = 1 - smooth(0, 0.16, Math.abs(y - 0.08));
    }
  };
  tick(0);
  return { ...sh, tick, spin: (t) => ({ rx: 0.2, ry: t * 0.25 }) };
}

/* --------------------------------------- 5. engenharia da solução */
function network(N: number, rng: () => number): Shape {
  const k = N / 2400;
  const pts: Pt[] = [];
  // sistema central: cubo de pontos
  const n = Math.max(5, Math.round(8 * Math.sqrt(k)));
  const half = 0.23;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let l = 0; l < n; l++) {
        if (i > 0 && i < n - 1 && j > 0 && j < n - 1 && l > 0 && l < n - 1) continue;
        const f = (v: number) => -half + (v / (n - 1)) * half * 2;
        pts.push([f(i), f(j), f(l), 2.4, 0.95, 0.25]);
      }
  // sistemas/APIs conectados
  const sats: [number, number, number][] = [
    [-1.0, 0.55, 0.1],
    [1.0, 0.5, -0.2],
    [-0.95, -0.55, -0.25],
    [0.95, -0.6, 0.2],
    [0.05, 0.95, -0.35],
    [0.0, -0.98, 0.3],
  ];
  const satN = Math.round(150 * k);
  for (const s of sats)
    for (let i = 0; i < satN; i++) {
      const y = 1 - (2 * (i + 0.5)) / satN;
      const r = Math.sqrt(1 - y * y);
      const th = i * GOLDEN;
      pts.push([s[0] + Math.cos(th) * r * 0.15, s[1] + y * 0.15, s[2] + Math.sin(th) * r * 0.15, 2.3, 0.9, 0]);
    }
  const nodes: [number, number, number][] = [[0, 0, 0], ...sats];
  const edges: [number, number][] = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
    [1, 5], [2, 5], [3, 6], [4, 6], [1, 3], [2, 4],
  ];
  for (const [ea, eb] of edges) {
    const A = nodes[ea];
    const B = nodes[eb];
    const len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const steps = Math.floor(len / 0.04);
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s * len < 0.2 || (1 - s) * len < 0.17) continue;
      pts.push([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s, 1.8, 0.45, 0]);
    }
  }
  // órbita discreta
  for (let i = 0; i < Math.round(220 * k); i++) {
    const ang = (i / Math.round(220 * k)) * Math.PI * 2;
    pts.push([Math.cos(ang) * 1.3, Math.sin(ang) * 0.12, Math.sin(ang) * 1.3, 1.6, 0.22, 0]);
  }

  // pacotes trafegando pelas arestas (índices fixos no começo do buffer)
  const perEdge = 3;
  const packets = edges.length * perEdge;
  const all: Pt[] = [...Array.from({ length: packets }, (): Pt => [0, 0, 0, 3.4, 1, 1]), ...pts];
  const sh = pack(N, all, rng, false);
  const ph = Float32Array.from({ length: packets }, () => rng());
  const tick = (t: number) => {
    for (let i = 0; i < packets; i++) {
      const [ea, eb] = edges[Math.floor(i / perEdge)];
      const A = nodes[ea];
      const B = nodes[eb];
      const f = (ph[i] + t * 0.32) % 1;
      sh.p[i * 3] = A[0] + (B[0] - A[0]) * f;
      sh.p[i * 3 + 1] = A[1] + (B[1] - A[1]) * f;
      sh.p[i * 3 + 2] = A[2] + (B[2] - A[2]) * f;
      sh.a[i] = Math.sin(Math.PI * f);
    }
  };
  tick(0);
  return { ...sh, tick, spin: (t) => ({ rx: 0.2, ry: t * 0.18 }) };
}

/* -------------------------------------------- 6. entrega com guia */
function doc(N: number, rng: () => number): Shape {
  const pts: Pt[] = [];
  const W = 1.3;
  const H = 1.64;
  const rad = 0.1;
  const sp = 0.026;

  const outline = (ox: number, oy: number, oz: number, alpha: number, size: number) => {
    const hw = W / 2 - rad;
    const hh = H / 2 - rad;
    const segs: [number, number, number, number][] = [
      [-hw, H / 2, hw, H / 2],
      [W / 2, hh, W / 2, -hh],
      [hw, -H / 2, -hw, -H / 2],
      [-W / 2, -hh, -W / 2, hh],
    ];
    for (const [x1, y1, x2, y2] of segs) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.floor(len / sp);
      for (let i = 0; i <= n; i++) pts.push([ox + x1 + ((x2 - x1) * i) / n, oy + y1 + ((y2 - y1) * i) / n, oz, size, alpha, 0]);
    }
    const corners: [number, number, number][] = [
      [hw, hh, 0],
      [hw, -hh, -Math.PI / 2],
      [-hw, -hh, Math.PI],
      [-hw, hh, Math.PI / 2],
    ];
    for (const [cx, cy, a0] of corners)
      for (let i = 1; i < 6; i++) {
        const a = a0 + (i / 6) * (Math.PI / 2);
        pts.push([ox + cx + Math.cos(a) * rad, oy + cy + Math.sin(a) * rad, oz, size, alpha, 0]);
      }
  };
  const line = (x0: number, x1: number, y: number, alpha: number, size: number, hi = 0) => {
    for (let x = x0; x <= x1 + 1e-6; x += sp) pts.push([x, y, 0, size, alpha, hi]);
  };

  outline(0, 0, 0, 1, 2.6);
  // cabeçalho (destaque)
  for (let y = 0.56; y <= 0.641; y += sp) line(-0.52, 0.18, y, 1, 2.6, 1);
  line(-0.52, -0.1, 0.46, 0.7, 2.2);
  // linhas de texto
  [1, 0.86, 0.94, 0.7, 0.9, 0.55].forEach((len, i) => line(-0.52, -0.52 + 1.04 * len, 0.32 - i * 0.08, 0.55, 2));
  // mini gráfico ("ensino a ler os números")
  [0.12, 0.2, 0.16, 0.3, 0.22].forEach((h, i) => {
    for (let y = 0; y <= h + 1e-6; y += sp) pts.push([-0.5 + i * 0.09, -0.66 + y, 0, 2.3, 0.9, i === 3 ? 1 : 0]);
  });
  // checklist
  [-0.3, -0.44, -0.58].forEach((y) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      pts.push([0.12 + Math.cos(a) * 0.032, y + Math.sin(a) * 0.032, 0, 1.8, 0.9, 1]);
    }
    line(0.2, 0.5, y, 0.5, 2);
  });
  // páginas de trás
  outline(0.09, -0.07, -0.16, 0.35, 2.2);
  outline(0.18, -0.14, -0.32, 0.18, 2);
  // textura do papel (vai por último)
  for (let x = -0.58; x <= 0.58; x += 0.075) for (let y = -0.76; y <= 0.76; y += 0.075) pts.push([x, y, -0.01, 1.6, 0.1, 0]);

  return {
    ...pack(N, pts, rng),
    spin: (t) => ({ rx: 0.1, ry: -0.42 + Math.sin(t * 0.35) * 0.16 }),
  };
}

/* ---------------------------------------------------- campo de fundo */
function field(N: number, rng: () => number): Shape {
  const sh = alloc(N);
  const y0 = new Float32Array(N);
  const halfH = new Float32Array(N);
  const tan = Math.tan((15 * Math.PI) / 180);
  for (let i = 0; i < N; i++) {
    const z = -18 + Math.pow(rng(), 0.65) * 21;
    const dist = 12 - z;
    const hh = tan * dist * 1.12;
    halfH[i] = hh;
    y0[i] = (rng() * 2 - 1) * hh;
    sh.p[i * 3] = (rng() * 2 - 1) * hh * 2.1;
    sh.p[i * 3 + 1] = y0[i];
    sh.p[i * 3 + 2] = z;
    // só metade dos pontos aparece no campo: fundo arejado, sem competir com o texto
    const visible = rng() < 0.5;
    sh.s[i] = 1.8 + rng() * 1.1;
    sh.a[i] = visible ? 0.3 + rng() * 0.4 : 0;
    sh.h[i] = visible && rng() < 0.02 ? 1 : 0;
  }
  const a0 = sh.a.slice();
  const tick = (t: number, ctx: ShapeCtx) => {
    const off = ctx.scroll * 3.4 + t * 0.05;
    for (let i = 0; i < N; i++) {
      const hh = halfH[i];
      const depth = (sh.p[i * 3 + 2] + 18) / 21;
      let y = y0[i] + off * (0.5 + depth * 0.8);
      y = ((((y + hh) % (2 * hh)) + 2 * hh) % (2 * hh)) - hh;
      sh.p[i * 3 + 1] = y;
      sh.a[i] = a0[i] * smooth(hh, hh * 0.82, Math.abs(y));
    }
  };
  tick(0, { scroll: 0 });
  return { ...sh, world: true, tick, spin: () => ({ rx: 0, ry: 0 }) };
}

export function createShapes(N: number): Record<ShapeKey, Shape> {
  const rng = mulberry32(20261207);
  return {
    sphere: sphere(N),
    scatter: scatter(N, rng),
    database: database(N, rng),
    bars: bars(N, rng),
    funnel: funnel(N, rng),
    network: network(N, rng),
    doc: doc(N, rng),
    field: field(N, rng),
  };
}

export const METHOD_SHAPES: ShapeKey[] = ['scatter', 'database', 'bars', 'funnel', 'network', 'doc'];
