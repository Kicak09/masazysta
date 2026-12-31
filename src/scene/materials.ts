import * as THREE from 'three';
import { J, JOINTS } from '../motion/rig';

export const MAX_C = 4, MAX_M = 24;
/** Wspólne parametry shaderów: do czterech miejsc nacisku, okno anatomiczne, plamy na skórze, stan struktur. */
export function makeUniforms(parts: number) {
  const data = new Uint8Array(Math.ceil(parts / 512) * 512 * 4); const state = new THREE.DataTexture(data, 512, Math.ceil(parts / 512)); state.needsUpdate = true;
  const v4 = (n: number) => Array.from({ length: n }, () => new THREE.Vector4());
  return {
    uC: { value: v4(MAX_C) }, uD: { value: v4(MAX_C) },            // środek i promień; kierunek i głębokość ugięcia
    uW: { value: new THREE.Vector4() }, uWd: { value: new THREE.Vector4(0, 0, 1, 1) }, // okno: środek, promień; oś, głębokość
    uM: { value: v4(MAX_M) }, uMc: { value: v4(MAX_M) }, uMs: { value: new Float32Array(MAX_M) }, uMn: { value: 0 },
    uState: { value: state }, uFocus: { value: 0 }, uFlex: { value: -1 }, uSwell: { value: 0 },   // uFlex: jasność podświetlonego mięśnia, uSwell: o ile metrów pęcznieje
    uTime: { value: 0 }, uZ: { value: 0 },   // uZ: jak mocno widać na skórze zarys masowanego mięśnia
    uOwn: { value: new THREE.Vector2() }, uClip: { value: 0 },   // uClip: pod oknem w skórze rysuje się tylko to, co jest w oknie
    uB: { value: new Float32Array(BONES * 4) }, uP: { value: new THREE.Vector4() }, uPp: { value: -1 },   // stawy; guzek kostny do podświetlenia (środek, promień)
  };
}
const BONES = JOINTS.length * 3;
/** Poruszanie ciałem: każdy wierzchołek idzie za najwyżej czterema stawami. Włączane definicją RIG, więc nieruchome ekrany nic nie płacą. */
const RIG_VERT = `
#ifdef RIG
attribute vec4 aJ; attribute vec4 aW; uniform vec4 uB[${BONES}];
void rigged(inout vec3 p, inout vec3 n) { vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.); for (int i = 0; i < 4; i++) { int j = int(aJ[i] + .5) * 3; float w = aW[i]; r0 += uB[j] * w; r1 += uB[j + 1] * w; r2 += uB[j + 2] * w; } vec4 q = vec4(p, 1.); p = vec3(dot(r0, q), dot(r1, q), dot(r2, q)); n = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); }
#endif
`;
export type Uniforms = ReturnType<typeof makeUniforms>;

const VERT = `${RIG_VERT}
uniform vec4 uC[${MAX_C}]; uniform vec4 uD[${MAX_C}]; varying vec3 vB; varying float vH; uniform vec2 uOwn;
`;
/** Dłoń ciała znika, gdy pracuje nią dokładny model dłoni. */
const HIDE = `if (uOwn.x + uOwn.y > 0.) for (int i = 0; i < 4; i++) { int j = int(aJ[i] + .5); if (j == ${J['dlon.R']} || j == ${J['palce.R']}) vH += aW[i] * uOwn.x; if (j == ${J['dlon.L']} || j == ${J['palce.L']}) vH += aW[i] * uOwn.y; }`;
const PUSH = `
vB = position;
for (int i = 0; i < ${MAX_C}; i++) { if (uD[i].w == 0.) continue; vec3 q = position - uC[i].xyz; float r2 = uC[i].w * uC[i].w, f = uD[i].w * exp(-dot(q, q) / r2) * KEEP;
  PUSHED += uD[i].xyz * f; vec3 g = -2. * q / r2 * f; NORMALED -= g * dot(uD[i].xyz, NORMALED) / max(.35, 1. + dot(uD[i].xyz, g)); }
`;
const FRAG = `
varying vec3 vB; varying float vH; uniform float uClip; uniform vec4 uW; uniform vec4 uWd; uniform float uFocus; uniform float uTime;
void clip() { if (vH > .5) discard; if (uClip < .5) return; vec3 q = vB - uW.xyz; if (length(q - uWd.xyz * dot(q, uWd.xyz)) > uW.w + .045) discard; }
float win() { vec3 q = vB - uW.xyz; float a = dot(q, uWd.xyz); if (uW.w <= 0. || a > uWd.w || a < -.04) return 9.; return length(q - uWd.xyz * a) - uW.w; }
`;
function patch(m: THREE.MeshStandardMaterial, u: Uniforms, vp: string, vb: string, fp: string, fb: string, keep: string, after = ''): void {
  const key = vp + vb + fp + fb + keep + after; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERT + vp + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 pushed = vec3(0.); { ${PUSH.replaceAll('PUSHED', 'pushed').replaceAll('NORMALED', 'objectNormal').replaceAll('KEEP', keep)} }\nvH = 0.;\n#ifdef RIG\n${HIDE}\nvec3 rp = position + pushed; rigged(rp, objectNormal); pushed = rp - position;\n#endif`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += pushed;').replace('#include <project_vertex>', `#include <project_vertex>\n${vb}`);
    s.fragmentShader = FRAG + fp + '\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${fb}`).replace('#include <opaque_fragment>', `${after}\n#include <opaque_fragment>`);
  };
}
/** Ręcznik ugina się pod dłonią tak samo jak skóra pod nim. */
export function towelMaterial(m: THREE.MeshStandardMaterial, u: Uniforms): void { patch(m, u, '', '', '', '', '1.'); }
/** Skóra: kolor z wierzchołków, plamy (ból, emocje, strefy), okno z wyraźnym brzegiem. */
export function skinMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0 });
  patch(m, u, 'attribute float aZ; varying float vZ;', 'vZ = aZ;', `varying float vZ; uniform float uZ; uniform vec4 uM[${MAX_M}]; uniform vec4 uMc[${MAX_M}]; uniform float uMs[${MAX_M}]; uniform int uMn;`, `
    float ww = win(); if (ww < 0. || vH > .5) discard;
    if (uZ > 0.) { float zi = smoothstep(.34, .6, vZ), ze = 1. - smoothstep(.0, .17, abs(vZ - .47)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .13, .09), uZ * (zi * .34 + ze * .3)); }
    for (int i = 0; i < ${MAX_M}; i++) { if (i >= uMn) break; float k = distance(vB, uM[i].xyz) / uM[i].w; if (k > 1.15) continue; vec3 c = uMc[i].rgb; float a = uMc[i].a;
      if (uMs[i] < .5) diffuseColor.rgb = mix(diffuseColor.rgb, c, a * (1. - smoothstep(.15, 1., k)));
      else if (uMs[i] > 2.5) diffuseColor.rgb = mix(diffuseColor.rgb, c, a * (1. - smoothstep(.5, 1., k)));
      else if (uMs[i] < 1.5) { float st = smoothstep(.42, .5, abs(fract((vB.x + vB.y + vB.z) * 90.) - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * (1. - step(1., k)) * (.28 + .5 * st) ); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * smoothstep(.9, .94, k) * (1. - step(1., k))); }
      else { float e = fwidth(k) * 1.2; float ring = smoothstep(.86 - e, .86, k) * (1. - smoothstep(1. - e, 1., k)); diffuseColor.rgb = mix(diffuseColor.rgb, c, a * max(ring, .32 * (1. - step(1., k)))); } }
    if (ww < .0045) diffuseColor.rgb = ww < .0012 ? vec3(.10, .52, .48) : mix(vec3(.97, .86, .62), diffuseColor.rgb, smoothstep(.0036, .0045, ww));`, '1.',
    'outgoingLight += diffuseColor.rgb * vec3(.26, .11, .08) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.4);');
  return m;
}
/** Mięśnie: prążki włókien (u), bielejące ścięgna (t), podświetlenie i napięcie z tekstury stanu. */
export function muscleMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0, side: THREE.DoubleSide });
  patch(m, u, 'attribute float aPart; attribute float aO; attribute float aU; attribute float aT; attribute float aTwo; uniform sampler2D uState; uniform float uSwell; varying float vTwo; varying vec4 vS; varying float vU; varying float vT; varying float vI; varying float vO;',
    'vO = aO; vTwo = aTwo; vS = texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0); vU = aU; vT = aT; vI = fract(aPart * .618); if (uSwell > 0. && vS.r > .5) { mvPosition = modelViewMatrix * vec4(transformed + objectNormal * uSwell * (1. - smoothstep(.3, .75, vT)), 1.); gl_Position = projectionMatrix * mvPosition; } if (vS.b < .1) gl_Position = vec4(3., 3., 3., 1.);',
    'varying vec4 vS; varying float vU; varying float vT; varying float vI; varying float vO; varying float vTwo; uniform float uFlex;', `
    clip(); if (vS.g > .5 && win() < 0.) discard;
    float w1 = vU / .0021, fw = fwidth(w1), n1 = sin(floor(w1) * 12.9898) * .5 + .5; float ln = smoothstep(.0, .22, abs(fract(w1) - .5) ) ; float fib = mix(.82 + .18 * ln + .1 * (n1 - .5), .95, clamp(fw * 1.4, 0., 1.));
    vec3 meat = mix(vec3(.36, .062, .050), vec3(.47, .098, .078), vI) * fib; vec3 ten = vec3(.80, .73, .60) * mix(1., fib, .35); float tt = smoothstep(.38, .82, vT); vec3 col = mix(meat, ten, tt);
    float hi = vS.r, tens = vS.a; vec3 pale = mix(vec3(dot(col, vec3(.5, .4, .1))), vec3(.56, .43, .37), .75) * (.8 + .2 * fib); col = mix(col, pale, uFocus * (1. - step(.02, hi)));
    vec3 hot = mix(vec3(.60, .10, .07), vec3(.74, .032, .022), tens) * fib * 1.08; hot = mix(hot, vec3(.34, .09, .46) * fib * 1.1, step(.5, vTwo)); col = mix(col, mix(hot, ten, tt * .7), hi); col *= mix(1., mix(.62, 1.5, uFlex), hi * step(0., uFlex)); diffuseColor.rgb = col * mix(vec3(.34, .22, .22), vec3(1.), smoothstep(.12, .82, vO));`, '.8',
    'outgoingLight += diffuseColor.rgb * vec3(.22, .05, .04) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.);');
  const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base(s, r); s.vertexShader = s.vertexShader.replaceAll('.8', '.8'); };
  return m;
}
/** Zarys ciała w podglądzie kości i mięśni: widać brzeg sylwetki, środek jest przezroczysty. */
export function ghostMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#8fb3aa', roughness: 1, transparent: true, depthWrite: false });
  patch(m, u, '', '', '', '', '1.', 'outgoingLight = vec3(.33, .52, .47); diffuseColor.a = .05 + .5 * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.2);');
  return m;
}
export function boneMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#e9dfc8', roughness: 0.62, metalness: 0 });
  patch(m, u, 'attribute float aPart; attribute float aO; attribute float aF; uniform sampler2D uState; uniform float uPp; varying vec4 vS; varying float vO; varying float vMine; varying float vF;', 'vO = aO; vF = aF; vMine = uPp < 0. || abs(aPart - uPp) < .5 ? 1. : 0.; vS = texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0); if (vS.b < .1) gl_Position = vec4(3., 3., 3., 1.);', 'varying vec4 vS; varying float vO; varying float vMine; varying float vF; uniform vec4 uP;', 'clip(); float bp = uP.w > 0. && vMine > .5 ? 1. - smoothstep(.72, 1., distance(vB, uP.xyz) / uP.w) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, vS.r > .8 ? vec3(.05, .42, .37) : vec3(.86, .42, .06), step(.2, vS.r) * .9) * mix(vec3(.40, .33, .26), vec3(1.), smoothstep(.1, .8, vO)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02, .50, .44), bp * .88); diffuseColor.rgb = mix(diffuseColor.rgb, vF > 0. ? vec3(.05, .42, .37) : vec3(.86, .42, .06), smoothstep(.45, .55, abs(vF)) * .92);', '0.');
  return m;
}
/** Nerwy (żółte) i naczynia (czerwone, niebieskie). */
export function vesselMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0 });
  patch(m, u, 'attribute float aPart; uniform sampler2D uState;', 'if (texelFetch(uState, ivec2(int(aPart) % 512, int(aPart) / 512), 0).b < .1) gl_Position = vec4(3., 3., 3., 1.);', '', 'clip();', '.6');
  return m;
}
/** Dłonie terapeuty: jasne, żeby nie myliły się z ciałem. Koniec ramienia znika w punktach. */
export function handMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#e4ebe8', roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
  m.userData.fade = { value: 1 }; m.userData.own = { value: 0 }; m.userData.cut = { value: -0.335 }; m.customProgramCacheKey = () => 'dlon';
  m.onBeforeCompile = (s) => {
    s.uniforms.uFade = m.userData.fade as { value: number }; s.uniforms.uMine = m.userData.own as { value: number }; s.uniforms.uCut = m.userData.cut as { value: number };
    s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
    s.fragmentShader = 'varying float vY; uniform float uFade; uniform float uMine; uniform float uCut;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (uMine > .5 && vY < -.03) discard; float al = uFade * (uMine > .5 ? 1. : smoothstep(uCut, uCut + .1, vY)); vec2 cell = floor(gl_FragCoord.xy); if (al < .999 && fract(52.9829189 * fract(dot(cell, vec2(.06711056, .00583715)))) >= al) discard;`)
      .replace('#include <opaque_fragment>', 'if (!gl_FrontFacing && uMine < .5) outgoingLight = vec3(.80, .85, .84); outgoingLight += (uMine > .5 ? diffuseColor.rgb * vec3(.26, .11, .08) : vec3(.05, .16, .15)) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.);\n#include <opaque_fragment>');
  };
  return m;
}
/** Cień poruszającego się ciała. */
export function depthMaterial(u: Uniforms): THREE.MeshDepthMaterial {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.defines = { RIG: '' }; m.customProgramCacheKey = () => 'cien-ruchu';
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uB: u.uB }); s.vertexShader = RIG_VERT + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 nn = vec3(0., 1., 0.); rigged(transformed, nn); }'); }; return m;
}
