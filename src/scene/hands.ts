import * as THREE from 'three';
import type { Grip } from '../types';
import type { BodyData, HandRig } from './body';
import { handMaterial } from './materials';

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Kąty stawów w stopniach: [zgięcie, odwiedzenie w płaszczyźnie dłoni, skręt]. Model wyjściowy ma palce lekko zgięte. */
type Bend = Record<string, [number, number?, number?]>;
const four = (a: number, b: number, c: number, fan = -5): Bend => Object.fromEntries(['wskazujacy', 'srodkowy', 'serdeczny', 'maly'].flatMap((f, i) => [[f + 1, [a, (1.2 - i) * -fan]], [f + 2, [b]], [f + 3, [c]]])) as Bend;
interface PoseDef {
  bend: Bend;
  /** Który punkt dłoni dotyka ciała i na jakiej kości siedzi; dwa punkty = środek między nimi. */
  pad: string[]; on: string[];
  /** Kierunek nacisku: mieszanka normalnej opuszki (1-k) i osi przedramienia (k). */
  k: number; normal?: [number, number, number]; r: number; deep: number; reach?: string;
}
export const POSES: Record<Exclude<Grip, 'kciuki' | 'kolyska' | 'oburacz'> | 'palec' | 'dwa' | 'talia' | 'chwyt' | 'grzbiet' | 'wglab' | 'objecie', PoseDef> = {
  palec: { bend: { wskazujacy1: [30, 0], wskazujacy2: [8], wskazujacy3: [-4], srodkowy1: [70, 0], srodkowy2: [78], srodkowy3: [40], serdeczny1: [76, -2], serdeczny2: [80], serdeczny3: [40], maly1: [80, -4], maly2: [78], maly3: [40], kciuk1: [24, 4], kciuk2: [22], kciuk3: [30], dlon: [-8] }, pad: ['wskazujacy'], on: ['wskazujacy3'], k: 0.4, r: 0.017, deep: 0.8 },
  /* Dwa palce jeden nad drugim: po jednym na sąsiednich kolcach. */
  dwa: { bend: { wskazujacy1: [30, -3], wskazujacy2: [8], wskazujacy3: [-4], srodkowy1: [36, 3], srodkowy2: [18], srodkowy3: [2], serdeczny1: [76, -2], serdeczny2: [80], serdeczny3: [40], maly1: [80, -4], maly2: [78], maly3: [40], kciuk1: [24, 4], kciuk2: [22], kciuk3: [30], dlon: [-8] }, pad: ['wskazujacy'], on: ['wskazujacy3'], k: 0.4, r: 0.017, deep: 0.8 },
  /* Dłoń płasko na boku miednicy, kciuk odwiedziony w stronę kręgosłupa. */
  talia: { bend: { ...four(-2, -10, -10, -2), kciuk1: [-8, -52], kciuk2: [0], kciuk3: [0], dlon: [-34] }, pad: ['kciuk'], on: ['kciuk3'], k: 0, r: 0.02, deep: 0.4, normal: [0, 0, 1] },
  kciuk: { bend: { ...four(52, 46, 22), kciuk1: [-8, -34, 0], kciuk2: [-10], kciuk3: [-14], dlon: [-6] }, pad: ['kciuk'], on: ['kciuk3'], k: 0.52, r: 0.02, deep: 1 },
  opuszki: { bend: { ...four(26, 4, -8), kciuk1: [4, 4], kciuk2: [6], dlon: [-10] }, pad: ['srodkowy'], on: ['srodkowy3'], k: 0.42, r: 0.03, deep: 0.85 },
  /* Opuszki wchodzą prawie wzdłuż przedramienia: za brzeg talerza biodrowego. */
  wglab: { bend: { ...four(20, 12, 8), kciuk1: [8, 2], kciuk2: [8], dlon: [4] }, pad: ['srodkowy'], on: ['srodkowy3'], k: 0.7, r: 0.03, deep: 0.85 },
  /* Cała dłoń obejmuje kończynę: palce zawijają się z tyłu, kciuk leży z przodu. */
  objecie: { bend: { ...four(24, 30, 18, -3), kciuk1: [4, -44], kciuk2: [6], kciuk3: [6], dlon: [-22] }, pad: ['srodek'], on: ['dlon'], k: 0, r: 0.05, deep: 0.4, normal: [0, 0, 1] },
  szczypta: { bend: { ...four(44, 12, 0), serdeczny1: [58], serdeczny2: [30], maly1: [64], maly2: [36], kciuk1: [16, -12], kciuk2: [2], kciuk3: [4], dlon: [-14] }, pad: ['kciuk', 'wskazujacy'], on: ['kciuk3', 'wskazujacy3'], k: 0.75, r: 0.026, deep: 0.35, normal: [0, 1, 0.35] },
  /* Kciuk po jednej stronie, palce po drugiej: łydka, udo, kark. */
  chwyt: { bend: { ...four(34, 22, 10, -4), kciuk1: [10, -46], kciuk2: [4], kciuk3: [6], dlon: [-18] }, pad: ['kciuk', 'srodkowy'], on: ['kciuk3', 'srodkowy3'], k: 0.75, r: 0.034, deep: 0.35, normal: [0, 1, 0.5] },
  grzbiet: { bend: { ...four(14, 10, 6), kciuk1: [6, 0], dlon: [10] }, pad: ['knykcie'], on: ['srodkowy1'], k: 0, r: 0.045, deep: 0.05, normal: [0, 0, -1] },
  dlon: { bend: { ...four(-7, -24, -22, -2), kciuk1: [-6, -26], dlon: [-34] }, pad: ['srodek'], on: ['dlon'], k: 0, r: 0.052, deep: 0.45, normal: [0, 0, 1] },
  nasada: { bend: { ...four(-10, -16, -16, -2), kciuk1: [-10, -26], dlon: [-52] }, pad: ['nasada'], on: ['dlon'], k: 0.12, r: 0.04, deep: 0.8, normal: [0, -0.1, 1] },
  piesc: { bend: { ...four(66, 58, 26), kciuk1: [20, 6], kciuk2: [18], kciuk3: [24], dlon: [6] }, pad: ['knykcie'], on: ['srodkowy1'], k: 0.7, r: 0.036, deep: 0.9, normal: [0, 1, -0.2] },
  przedramie: { bend: { ...four(12, 8, 4), dlon: [6] }, pad: ['przedramie'], on: ['przedramie'], k: 0, r: 0.05, deep: 0.75, normal: [-1, 0, 0] },
  lokiec: { bend: { przedramie: [96], ...four(34, 26, 14), dlon: [8] }, pad: ['lokiec'], on: ['przedramie'], k: 0.8, r: 0.024, deep: 1, normal: [0, -0.8, -0.6], reach: 'ramie' },
};
/* Dłonie w poprzek kończyny: otwarta leży na skórze, zamknięta zbiera mięsień między kciuk a palce. */
const OPEN: Bend = { ...four(12, 18, 12, -4), kciuk1: [-4, -52], kciuk2: [0], kciuk3: [0], dlon: [-34] }, SHUT: Bend = { ...four(40, 42, 24, -1), kciuk1: [18, -34], kciuk2: [14], kciuk3: [14], dlon: [-20] };
/** Ugniatanie: 0 to dłoń otwarta, 1 to mięsień zebrany w dłoni. */
export const grab = (k: number): PoseDef => { const bend: Bend = {}; for (const n of Object.keys(SHUT)) bend[n] = [0, 1, 2].map((i) => (OPEN[n]?.[i] ?? 0) * (1 - k) + (SHUT[n]?.[i] ?? 0) * k) as [number, number, number]; return { ...POSES.objecie, k: 0.3, bend }; };
/** Jedna dłoń z kośćmi. Lewa powstaje z odbicia prawej. */
export class Hand {
  readonly root = new THREE.Group(); readonly mat = handMaterial(); readonly wrist = new THREE.Vector3(); readonly elbow = new THREE.Vector3(); private turn = new THREE.Quaternion();
  private bones: THREE.Bone[]; private rig: HandRig; private idx: Record<string, number>; private mesh: THREE.SkinnedMesh; private hold = new THREE.Group();
  constructor(b: BodyData, readonly left: boolean) {
    const h = b.hand; this.rig = h.rig; this.idx = Object.fromEntries(h.rig.names.map((n, i) => [n, i]));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(h.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(h.nor, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(h.wi, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(h.ww, 4, true)); g.setIndex(new THREE.BufferAttribute(h.idx, 1));
    this.bones = h.rig.names.map((n) => { const o = new THREE.Bone(); o.name = n; return o; });
    h.rig.parent.forEach((p, i) => { const at = V(...(h.rig.head[i] as [number, number, number])); if (p >= 0) { at.sub(V(...(h.rig.head[p] as [number, number, number]))); this.bones[p]!.add(this.bones[i]!); } this.bones[i]!.position.copy(at); });
    this.mesh = new THREE.SkinnedMesh(g, this.mat); this.mesh.add(this.bones[0]!); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(this.bones)); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.hold.add(this.mesh); if (left) this.hold.scale.x = -1; this.root.add(this.hold);
  }
  /** Ustawia palce i dłoń tak, żeby wskazany punkt dotykał `at`, naciskał w stronę `d`, a przedramię szło w stronę `from`. */
  place(p: PoseDef, at: THREE.Vector3, d: THREE.Vector3, from: THREE.Vector3): void {
    this.bones.forEach((b, i) => {
      const [f = 0, a = 0, t = 0] = p.bend[b.name] ?? [0]; const ax = V(...(this.rig.axis[i] as [number, number, number])), dir = V(...(this.rig.tail[i] as [number, number, number])).sub(V(...(this.rig.head[i] as [number, number, number]))).normalize();
      b.quaternion.setFromAxisAngle(V(0, 0, 1), a * D).multiply(new THREE.Quaternion().setFromAxisAngle(ax, f * D)).multiply(new THREE.Quaternion().setFromAxisAngle(dir, t * D));
    });
    this.root.position.set(0, 0, 0); this.root.quaternion.identity(); this.root.updateMatrixWorld(true);
    const inv = this.mesh.matrixWorld.clone().invert(); const m = (n: string) => inv.clone().multiply(this.bones[this.idx[n]!]!.matrixWorld);
    const local = (n: string, on: string) => { const i = this.idx[on]!; return V(...(this.rig.pads[n] as [number, number, number])).sub(V(...(this.rig.head[i] as [number, number, number]))).applyMatrix4(m(on)); };
    const pads = p.pad.map((n, i) => local(n, p.on[i]!)); const c = pads.reduce((s, v) => s.add(v), V()).multiplyScalar(1 / pads.length);
    const far = p.reach === 'ramie' ? V(...(this.rig.tail[0] as [number, number, number])).sub(V(...(this.rig.head[0] as [number, number, number]))).applyMatrix4(m('ramie')) : V().applyMatrix4(m('przedramie')); const e = far.sub(c).normalize();
    const bone = p.on[p.on.length - 1]!, bi = this.idx[bone]!; let n: THREE.Vector3;
    if (p.normal) n = V(...p.normal).normalize().transformDirection(m(bone === 'przedramie' ? 'przedramie' : 'dlon'));
    else { const ax = V(...(this.rig.axis[bi] as [number, number, number])), dir = V(...(this.rig.tail[bi] as [number, number, number])).sub(V(...(this.rig.head[bi] as [number, number, number]))).normalize(); n = ax.cross(dir).normalize().transformDirection(m(bone)); }
    const f = n.multiplyScalar(1 - p.k).addScaledVector(e, -p.k).normalize(); let s = e.clone().addScaledVector(f, -e.dot(f)); if (s.lengthSq() < 1e-4) s = V(0, -1, 0).addScaledVector(f, f.y); s.normalize();
    if (this.left) for (const v of [c, f, s]) v.x *= -1;
    const g = from.clone().addScaledVector(d, -from.dot(d)); if (g.lengthSq() < 1e-4) g.set(0, -1, 0).addScaledVector(d, d.y); g.normalize();
    const A = new THREE.Matrix4().makeBasis(f, s, f.clone().cross(s)), B = new THREE.Matrix4().makeBasis(d, g, d.clone().cross(g)); this.root.quaternion.setFromRotationMatrix(B.multiply(A.transpose()));
    this.root.position.copy(at).sub(c.applyQuaternion(this.root.quaternion)); const w = V().applyMatrix4(m('dlon')); if (this.left) w.x *= -1; this.wrist.copy(w).applyQuaternion(this.root.quaternion).add(this.root.position); this.turn.setFromRotationMatrix(m('dlon'));
    const el = V().applyMatrix4(m('przedramie')); if (this.left) el.x *= -1; this.elbow.copy(el).applyQuaternion(this.root.quaternion).add(this.root.position);
  }
  /** Obrót dłoni ciała, przy którym leży dokładnie tam, gdzie ten model. `b`: obrót z dłoni ciała do modelu. */
  palm(b: THREE.Quaternion): [number, number, number, number] { const q = this.turn.clone().multiply(b); if (this.left) q.set(q.x, -q.y, -q.z, q.w); q.premultiply(this.root.quaternion); return [q.x, q.y, q.z, q.w]; }
  /** Przedramię modelu układa się jak przedramię ciała (`q`), a dłoń i nadgarstek zostają na miejscu. */
  follow(q: [number, number, number, number], b: THREE.Quaternion): void {
    const d = this.root.quaternion.clone().invert().multiply(new THREE.Quaternion(...q)); if (this.left) d.set(d.x, -d.y, -d.z, d.w); d.multiply(b.clone().invert()); const f = this.bones[this.idx.przedramie!]!, h = this.bones[this.idx.dlon!]!; f.quaternion.copy(d); h.quaternion.copy(d.clone().invert().multiply(this.turn));
    const e = this.rig.head[this.idx.przedramie!]!, w = V(-e[0]!, -e[1]!, -e[2]!).applyQuaternion(d).add(V(e[0], e[1], e[2])); if (this.left) w.x *= -1; this.root.position.copy(this.wrist).sub(w.applyQuaternion(this.root.quaternion));
  }
  /** Własna ręka: kolor skóry i koniec przy nadgarstku. */
  set own(on: boolean) { (this.mat.userData.own as { value: number }).value = on ? 1 : 0; if (on) this.mat.color.setRGB(0.689, 0.396, 0.271); else this.mat.color.set('#e4ebe8'); }
  /** Krótkie przedramię: w dużym zbliżeniu zostaje sama dłoń z nadgarstkiem. */
  set short(on: boolean) { (this.mat.userData.cut as { value: number }).value = on ? -0.15 : -0.335; }
  set fade(a: number) { (this.mat.userData.fade as { value: number }).value = a; this.root.visible = a > 0.01; }
}
