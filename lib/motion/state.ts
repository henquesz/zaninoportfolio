/**
 * Estado global movido pelo scroll. As timelines do GSAP escrevem aqui e o WebGL lê a cada quadro,
 * então DOM e 3D ficam sempre em sincronia.
 */
export interface MotionState {
  /** 0..1 — a esfera sai do hero e desce em S até o painel do método. */
  travel: number;
  /** 0..7.4 — tempo da timeline fixa do método (6 etapas + zoom final). */
  method: number;
  /** 0..1 — progresso do palco fixo (sobre + projetos). */
  stage: number;
  /** 0..1 — as partículas voltam a formar a bola no contato. */
  contact: number;
  /** 0..1 — intro do carregamento. */
  intro: number;
  /** Mouse normalizado (-1..1), bruto e suavizado. */
  mouse: { x: number; y: number; sx: number; sy: number; px: number; py: number };
  /** Velocidade do scroll (px/quadro do Lenis). */
  velocity: number;
  mode: 'stage' | 'flow';
  reduced: boolean;
}

export const METHOD_STEPS_COUNT = 6;
export const METHOD_END = 7.4;

export function createState(): MotionState {
  return {
    travel: 0,
    method: 0,
    stage: 0,
    contact: 0,
    intro: 0,
    mouse: { x: 0, y: 0, sx: 0, sy: 0, px: -9999, py: -9999 },
    velocity: 0,
    mode: 'stage',
    reduced: false,
  };
}
