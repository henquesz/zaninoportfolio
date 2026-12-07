import * as THREE from 'three';
import { bandChunk, type SharedUniforms } from './chunks';

/**
 * Três esferas em raymarching (SDF com união suave), dentro de uma caixa que envolve o grupo.
 * - uK controla o "grude" entre elas (metaball).
 * - uDissolve quebra a superfície numa treliça de pontos: é a ponte visual para as partículas.
 * - A cor é decidida por pixel com a mesma máscara do fundo: azul-marinho no claro, quase branca no escuro.
 */
export class Blobs {
  readonly mesh: THREE.Mesh<THREE.BoxGeometry, THREE.ShaderMaterial>;
  readonly centers: THREE.Vector3[];
  readonly radii: THREE.Vector3;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(shared: SharedUniforms) {
    this.centers = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this.radii = new THREE.Vector3(1, 0.5, 0.4);
    this.u = {
      ...shared,
      uC: { value: this.centers },
      uR: { value: this.radii },
      uK: { value: 0.4 },
      uDissolve: { value: 0 },
      uDotFreq: { value: 9 },
      uAlpha: { value: 1 },
      uBoxDiag: { value: 4 },
      uPixAng: { value: 0.001 },
      uColLight: { value: new THREE.Color('#1D3A63') },
      uColDark: { value: new THREE.Color('#DCE6F2') },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        ${bandChunk}
        varying vec3 vWorld;
        uniform vec3 uC[3];
        uniform vec3 uR;
        uniform float uK;
        uniform float uDissolve;
        uniform float uDotFreq;
        uniform float uAlpha;
        uniform float uBoxDiag;
        uniform float uPixAng;
        uniform vec3 uColLight;
        uniform vec3 uColDark;

        float smin(float a, float b, float k) {
          float h = max(k - abs(a - b), 0.0) / k;
          return min(a, b) - h * h * k * 0.25;
        }

        float map(vec3 p) {
          float k = max(uK, 1e-4);
          float d = length(p - uC[0]) - uR.x;
          d = smin(d, length(p - uC[1]) - uR.y, k);
          d = smin(d, length(p - uC[2]) - uR.z, k);
          return d;
        }

        vec3 calcNormal(vec3 p) {
          const vec2 e = vec2(1.0, -1.0) * 0.0012;
          return normalize(
            e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
            e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorld - ro);
          float t = length(vWorld - ro);
          float tEnd = t + uBoxDiag;

          bool hit = false;
          float minA = 1e9;
          float tMin = t;
          for (int i = 0; i < 96; i++) {
            vec3 q = ro + rd * t;
            float d = map(q);
            float a = d / t;
            if (a < minA) { minA = a; tMin = t; }
            if (d < uPixAng * t * 0.35) { hit = true; break; }
            t += d * 0.92;
            if (t > tEnd) break;
          }

          // borda suavizada: pixels que passam rente à superfície ganham cobertura parcial
          float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, uPixAng * 1.4, minA);
          if (cover < 0.004) discard;

          vec3 p = ro + rd * (hit ? t : tMin);
          vec3 n = calcNormal(p);
          vec3 v = -rd;

          // dissolução em treliça de pontos
          float dotsMix = 0.0;
          if (uDissolve > 0.0) {
            vec3 lq = (p - uC[0]) * uDotFreq;
            float cd = length(fract(lq) - 0.5);
            float rad = mix(0.92, 0.0, uDissolve);
            float edge = fwidth(cd) * 1.2;
            float keep = 1.0 - smoothstep(rad - edge, rad + edge, cd);
            cover *= keep;
            if (cover < 0.004) discard;
            dotsMix = smoothstep(0.15, 0.6, uDissolve);
          }

          float dark = darkMask(cssCoord());
          vec3 base = mix(uColLight, uColDark, dark);

          vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
          float ndl = dot(n, L);
          float diff = clamp(ndl * 0.5 + 0.5, 0.0, 1.0);
          diff *= diff;
          float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
          vec3 r = reflect(rd, n);

          // "estúdio" falso: softbox no topo + janela lateral + rebote do chão
          float top = smoothstep(0.35, 0.95, r.y);
          float strip = smoothstep(0.14, 0.0, abs(r.x + 0.5)) * smoothstep(-0.25, 0.55, r.y);
          float bounce = smoothstep(0.5, 1.0, -r.y);
          vec3 env = vec3(1.0) * (top * 0.6 + strip * 0.85) + vec3(0.55, 0.7, 0.92) * bounce * 0.35;

          vec3 h = normalize(L + v);
          float spec = pow(max(dot(n, h), 0.0), 140.0) * 1.1;

          vec3 col = base * mix(0.3 + 0.85 * diff, 0.55 + 0.6 * diff, dark);
          col += env * mix(0.32, 0.16, dark) * (0.22 + fres);
          col += spec;
          vec3 rim = mix(vec3(0.56, 0.7, 0.87), vec3(1.0), dark);
          col = mix(col, rim, fres * mix(0.55, 0.35, dark));
          // iridescência discreta na borda
          col += 0.05 * (0.5 + 0.5 * cos(6.2831 * (fres * 1.3 + vec3(0.0, 0.33, 0.67)))) * fres;

          col = mix(col, base * 1.05, dotsMix);
          gl_FragColor = vec4(col, cover * uAlpha);
        }
      `,
    });
    this.mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  setBox(center: THREE.Vector3, size: number) {
    this.mesh.position.copy(center);
    this.mesh.scale.setScalar(size);
    this.u.uBoxDiag.value = size * 1.7321;
  }

  set k(v: number) {
    this.u.uK.value = v;
  }
  set dissolve(v: number) {
    this.u.uDissolve.value = v;
  }
  set dotFreq(v: number) {
    this.u.uDotFreq.value = v;
  }
  set alpha(v: number) {
    this.u.uAlpha.value = v;
    this.mesh.visible = v > 0.001;
  }
  set pixAngle(v: number) {
    this.u.uPixAng.value = v;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
