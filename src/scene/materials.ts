import * as THREE from 'three';

export const MAX_C = 4, MAX_M = 24;
/** Wspólne parametry shaderów: do czterech miejsc nacisku, okno anatomiczne, plamy na skórze, stan struktur. */
export function makeUniforms(parts: number) {
  const data = new Uint8Array(Math.ceil(parts / 512) * 512 * 4); const state = new THREE.DataTexture(data, 512, Math.ceil(parts / 512)); state.needsUpdate = true;
  const v4 = (n: number) => Array.from({ length: n }, () => new THREE.Vector4());
  return {
    uC: { value: v4(MAX_C) }, uD: { value: v4(MAX_C) },            // środek i promień; kierunek i głębokość ugięcia
    uW: { value: new THREE.Vector4() }, uWd: { value: new THREE.Vector4(0, 0, 1, 1) }, // okno: środek, promień; oś, głębokość
    uM: { value: v4(MAX_M) }, uMc: { value: v4(MAX_M) }, uMs: { value: new Float32Array(MAX_M) }, uMn: { value: 0 },
    uState: { value: state }, uFocus: { value: 0 }, uTime: { value: 0 },
  };
}
export type Uniforms = ReturnType<typeof makeUniforms>;

const VERT = `
uniform vec4 uC[${MAX_C}]; uniform vec4 uD[${MAX_C}]; varying vec3 vB;
`;
const PUSH = `
vB = position;
for (int i = 0; i < ${MAX_C}; i++) { if (uD[i].w == 0.) continue; vec3 q = position - uC[i].xyz; float r2 = uC[i].w * uC[i].w, f = uD[i].w * exp(-dot(q, q) / r2) * KEEP;
  PUSHED += uD[i].xyz * f; vec3 g = -2. * q / r2 * f; NORMALED -= g * dot(uD[i].xyz, NORMALED) / max(.35, 1. + dot(uD[i].xyz, g)); }
`;
const FRAG = `
varying vec3 vB; uniform vec4 uW; uniform vec4 uWd; uniform float uFocus; uniform float uTime;
float win() { vec3 q = vB - uW.xyz; float a = dot(q, uWd.xyz); if (uW.w <= 0. || a > uWd.w || a < -.09) return 9.; return length(q - uWd.xyz * a) - uW.w; }
`;
function patch(m: THREE.MeshStandardMaterial, u: Uniforms, vp: string, vb: string, fp: string, fb: string, keep: string, after = ''): void {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERT + vp + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 pushed = vec3(0.); { ${PUSH.replaceAll('PUSHED', 'pushed').replaceAll('NORMALED', 'objectNormal').replaceAll('KEEP', keep)} }`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += pushed;').replace('#include <project_vertex>', `#include <project_vertex>\n${vb}`);
    s.fragmentShader = FRAG + fp + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${fb}`).replace('#include <opaque_fragment>', `${after}\n#include <opaque_fragment>`);
  };
}
/** Skóra: kolor z wierzchołków, plamy (ból, emocje, strefy), okno z wyraźnym brzegiem. */
export function skinMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0 });
  patch(m, u, '', '', `uniform vec4 uM[${MAX_M}]; uniform vec4 uMc[${MAX_M}]; uniform float uMs[${MAX_M}]; uniform int uMn;`, `
    float ww = win(); if (ww < 0.) discard;
    for (int i = 0; i < ${MAX_M}; i++) { if (i >= uMn) break; float k = distance(vB, uM[i].xyz) / uM[i].w; if (k > 1.15) continue; vec3 c = uMc[i].rgb; float a = uMc[i].a;
      if (uMs[i] < .5) diffuseColor.rgb = mix(diffuseColor.rgb, c, a * (1. - smoothstep(.15, 1., k)));
      else if (uMs[i] < 1.5) { float st = smoothstep(.42, .5, abs(fract((vB.x + vB.y + vB.z) * 90.) - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * (1. - step(1., k)) * (.28 + .5 * st) ); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * smoothstep(.9, .94, k) * (1. - step(1., k))); }
      else { float e = fwidth(k) * 1.2; float ring = smoothstep(.86 - e, .86, k) * (1. - smoothstep(1. - e, 1., k)); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * max(ring, .32 * (1. - step(1., k)))); } }
    if (ww < .0045) diffuseColor.rgb = ww < .0012 ? vec3(.10, .52, .48) : mix(vec3(.97, .86, .62), diffuseColor.rgb, smoothstep(.0036, .0045, ww));`, '1.',
    'outgoingLight += diffuseColor.rgb * vec3(.34, .13, .09) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.4);');
  return m;
}
/** Mięśnie: prążki włókien (u), bielejące ścięgna (t), podświetlenie i napięcie z tekstury stanu. */
export function muscleMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0, side: THREE.DoubleSide });
  patch(m, u, 'attribute float aPart; attribute float aU; attribute float aT; uniform sampler2D uState; varying vec4 vS; varying float vU; varying float vT; varying float vI;',
    'vS = texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0); vU = aU; vT = aT; vI = fract(aPart * .618); if (vS.b < .1) gl_Position = vec4(3., 3., 3., 1.);',
    'varying vec4 vS; varying float vU; varying float vT; varying float vI;', `
    if (vS.g > .5 && win() < 0.) discard;
    float w1 = vU / .0021, fw = fwidth(w1), n1 = sin(floor(w1) * 12.9898) * .5 + .5; float ln = smoothstep(.0, .22, abs(fract(w1) - .5) ) ; float fib = mix(.82 + .18 * ln + .1 * (n1 - .5), .95, clamp(fw * 1.4, 0., 1.));
    vec3 meat = mix(vec3(.66, .23, .19), vec3(.74, .30, .25), vI) * fib; vec3 ten = vec3(.90, .85, .76) * mix(1., fib, .35); float tt = smoothstep(.38, .82, vT); vec3 col = mix(meat, ten, tt);
    float hi = vS.r, tens = vS.a; vec3 pale = mix(vec3(dot(col, vec3(.4, .45, .15))), vec3(.80, .74, .70), .62); col = mix(col, pale, uFocus * (1. - step(.02, hi)));
    vec3 hot = mix(vec3(.80, .20, .15), vec3(.93, .10, .08), tens) * fib * 1.08; col = mix(col, mix(hot, ten, tt * .7), hi); diffuseColor.rgb = col;`, 'mix(1., .55, step(1.5, vLayerK))',
    'outgoingLight += diffuseColor.rgb * vec3(.22, .05, .04) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.);');
  const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base(s, r); s.vertexShader = s.vertexShader.replaceAll('mix(1., .55, step(1.5, vLayerK))', '.8'); };
  return m;
}
export function boneMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#e9dfc8', roughness: 0.62, metalness: 0 });
  patch(m, u, 'attribute float aPart; uniform sampler2D uState; varying vec4 vS;', 'vS = texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0); if (vS.b < .1) gl_Position = vec4(3., 3., 3., 1.);', 'varying vec4 vS;', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .60, .55), vS.r * .85);', '0.');
  return m;
}
/** Nerwy (żółte) i naczynia (czerwone, niebieskie). */
export function vesselMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0 });
  patch(m, u, 'attribute float aPart; uniform sampler2D uState;', 'if (texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0).b < .1) gl_Position = vec4(3., 3., 3., 1.);', '', '', '.6');
  return m;
}
/** Dłonie terapeuty: jasne, żeby nie myliły się z ciałem. Koniec ramienia znika w punktach. */
export function handMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#e4ebe8', roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  m.userData.fade = { value: 1 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uFade = m.userData.fade as { value: number };
    s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
    s.fragmentShader = 'varying float vY; uniform float uFade;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float al = uFade * smoothstep(-.335, -.235, vY); vec2 cell = floor(gl_FragCoord.xy); if (al < .999 && fract(52.9829189 * fract(dot(cell, vec2(.06711056, .00583715)))) >= al) discard;`)
      .replace('#include <opaque_fragment>', 'outgoingLight += vec3(.05, .16, .15) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.);\n#include <opaque_fragment>');
  };
  return m;
}
