import * as THREE from 'three';
import { bandChunk, hashChunk, type SharedUniforms } from './chunks';

export const HALFTONE_BLOBS = 5;

/**
 * Fundo halftone (referência: site da Nativa). Grade de pontos intercalada; o raio de cada ponto
 * vem de um campo de manchas gaussianas (posição, raio e intensidade controlados por JS).
 * Na faixa escura as cores trocam por pixel, então a borda corta os pontos ao meio.
 * No palco (abaixo do topo da faixa 1, área clara) o fundo é branco liso: ver cleanMask.
 */
export class Background {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  /** x, y (px CSS), raio (px), intensidade (0..1) */
  readonly blobs: THREE.Vector4[];
  private readonly uniforms: Record<string, THREE.IUniform>;

  constructor(shared: SharedUniforms) {
    this.blobs = Array.from({ length: HALFTONE_BLOBS }, () => new THREE.Vector4(-9999, -9999, 1, 0));
    this.uniforms = {
      ...shared,
      uBlobs: { value: this.blobs },
      uCell: { value: 9 },
      uLightBg: { value: new THREE.Color('#E9EFF5') },
      uCleanBg: { value: new THREE.Color('#ffffff') },
      uLightDot: { value: new THREE.Color('#2F5A8F') },
      uDarkBg: { value: new THREE.Color('#0F1A2B') },
      uDarkDot: { value: new THREE.Color('#36557F') },
      uGrain: { value: 1 },
      uFade: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        ${bandChunk}
        ${hashChunk}
        uniform vec4 uBlobs[${HALFTONE_BLOBS}];
        uniform float uCell;
        uniform vec3 uLightBg;
        uniform vec3 uCleanBg;
        uniform vec3 uLightDot;
        uniform vec3 uDarkBg;
        uniform vec3 uDarkDot;
        uniform float uGrain;
        uniform float uFade;

        float field(vec2 c) {
          float f = 0.0;
          for (int i = 0; i < ${HALFTONE_BLOBS}; i++) {
            vec4 b = uBlobs[i];
            vec2 d = c - b.xy;
            f += b.w * exp(-dot(d, d) / (b.z * b.z));
          }
          return f;
        }

        void main() {
          vec2 p = cssCoord();
          float dark = darkMask(p);

          // grade intercalada (linhas ímpares deslocadas meia célula)
          float cell = uCell;
          float row = floor(p.y / cell);
          float shift = mod(row, 2.0) * 0.5;
          vec2 g = vec2(p.x / cell + shift, p.y / cell);
          vec2 id = floor(g);
          vec2 f = fract(g) - 0.5;
          vec2 c = vec2((id.x + 0.5 - shift) * cell, (id.y + 0.5) * cell);

          float v = field(c);
          v *= 0.8 + 0.4 * vnoise(c * 0.0055 + vec2(uTime * 0.05, -uTime * 0.035));
          v = clamp(v * uFade, 0.0, 1.0);

          // pontos nunca chegam a encostar: o efeito fica como textura, não como mancha
          float rad = 0.4 * pow(v, 0.7);
          float aa = 0.85 / cell;
          float dotA = (1.0 - smoothstep(rad - aa, rad + aa, length(f))) * step(0.04, rad);

          // palco: branco liso (sem pontos e sem grão)
          float clean = cleanMask(p, dark);
          dotA *= 1.0 - clean;

          vec3 bg = mix(mix(uLightBg, uCleanBg, clean), uDarkBg, dark);
          vec3 dc = mix(uLightDot, uDarkDot, dark);
          vec3 col = mix(bg, dc, dotA * mix(0.55, 0.8, dark));

          float n = hash12(gl_FragCoord.xy + fract(uTime * 7.0) * 91.0) - 0.5;
          col += n * 0.02 * uGrain * (1.0 - clean);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  set cell(px: number) {
    this.uniforms.uCell.value = px;
  }

  set fade(v: number) {
    this.uniforms.uFade.value = v;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
