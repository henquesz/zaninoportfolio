import * as THREE from 'three';

/** Uniforms compartilhados por todos os materiais (mesmas referências de objeto). */
export interface SharedUniforms {
  [key: string]: THREE.IUniform;
  uRes: THREE.IUniform<THREE.Vector2>;
  uDpr: THREE.IUniform<number>;
  uTime: THREE.IUniform<number>;
  uBand1: THREE.IUniform<THREE.Vector2>;
  uBand2: THREE.IUniform<THREE.Vector2>;
  uReveal: THREE.IUniform<THREE.Vector3>;
  uWave: THREE.IUniform<number>;
}

export function createShared(): SharedUniforms {
  return {
    uRes: { value: new THREE.Vector2(1, 1) },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uBand1: { value: new THREE.Vector2(-1e5, -1e5) },
    uBand2: { value: new THREE.Vector2(-1e5, -1e5) },
    uReveal: { value: new THREE.Vector3(-1e4, -1e4, 0) },
    uWave: { value: 0 },
  };
}

/**
 * Máscara "esta posição da tela está numa faixa escura?" calculada por pixel.
 * As faixas vêm dos retângulos dos wrappers #band1 e #band2 (em px CSS).
 * A borda ondula com a velocidade do scroll; o círculo uReveal "fura" a faixa 1 (zoom final do método).
 */
export const bandChunk = /* glsl */ `
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uBand1;
uniform vec2 uBand2;
uniform vec3 uReveal;
uniform float uWave;

vec2 cssCoord() {
  return vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr);
}

float edgeWave(float x) {
  return (sin(x * 0.0061 + uTime * 0.9) * 0.6 + sin(x * 0.0143 - uTime * 1.27) * 0.4) * uWave;
}

float bandRange(vec2 b, vec2 p, float w) {
  float top = smoothstep(b.x + w - 0.75, b.x + w + 0.75, p.y);
  float bot = 1.0 - smoothstep(b.y - w - 0.75, b.y - w + 0.75, p.y);
  return top * bot;
}

float darkMask(vec2 p) {
  float w = edgeWave(p.x);
  float b1 = bandRange(uBand1, p, w);
  float rc = length(p - uReveal.xy);
  b1 *= smoothstep(uReveal.z - 1.0, uReveal.z + 1.0, rc);
  float b2 = bandRange(uBand2, p, w);
  return max(b1, b2);
}

/**
 * Área clara abaixo do topo da faixa 1: o círculo do zoom e o palco "Sobre → Central".
 * Ali o fundo é branco liso, sem halftone, grão nem partículas.
 */
float cleanMask(vec2 p, float dark) {
  float w = edgeWave(p.x);
  float below = smoothstep(uBand1.x + w - 0.75, uBand1.x + w + 0.75, p.y);
  return below * (1.0 - dark);
}
`;

export const hashChunk = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
`;
