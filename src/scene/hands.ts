import * as THREE from 'three';
import type { Grip } from '../types';
import type { BodyData, HandRig } from './body';
import { handMaterial } from './materials';

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Kąty stawów w stopniach: [zgięcie, odwiedzenie w płaszczyźnie dłoni, skręt]. Model wyjściowy ma palce lekko zgięte. */
type Bend = Record<string, [number, number?, number?]>;
const four = (a: number, b: number, c: number, fan = -5): Bend => Object.fromEntries(['wskazujacy', 'srodkowy', 'serdeczny', 'maly'].flatMap((f, i) => [[f + 1, [a, (1.2 - i) * -fan]], [f + 2, [b]], [f + 3, [c]]])) as Bend;
export interface PoseDef {
  bend: Bend;
  /** Który punkt dłoni dotyka ciała i na jakiej kości siedzi; dwa punkty = środek między nimi. */
  pad: string[]; on: string[];
  /** Kierunek nacisku: mieszanka normalnej opuszki (1-k) i osi przedramienia (k). */
  k: number; /** O tyle metrów bliżej łokcia leży miejsce styku. */ slip?: number; normal?: [number, number, number]; r: number; deep: number; reach?: string;
  /** Palce, które same układają się na skórze: zamykają się, aż jej dotkną, a bez skóry zostają zgięte tyle, co tu. */
  free?: Record<string, number>; shape?: [number, number, number, number];
}
/** Jak ułożyć dłoń, żeby leżała na ciele, a nie w nim. */
export interface Fit { k: number; wrist: number; twist: number; pitch: number; roll: number; lift: number; close: number[] }
export const POSES: Record<Exclude<Grip, 'kciuki' | 'kolyska' | 'oburacz'> | 'palec' | 'dwa' | 'dwie' | 'talia' | 'chwyt' | 'grzbiet' | 'wglab' | 'objecie', PoseDef> = {
  palec: { bend: { wskazujacy1: [30, 0], wskazujacy2: [8], wskazujacy3: [-4], srodkowy1: [70, 0], srodkowy2: [78], srodkowy3: [40], serdeczny1: [76, -2], serdeczny2: [80], serdeczny3: [40], maly1: [80, -4], maly2: [78], maly3: [40], kciuk1: [24, 4], kciuk2: [22], kciuk3: [30], dlon: [-8] }, pad: ['wskazujacy'], on: ['wskazujacy3'], k: 0.4, r: 0.017, deep: 0.8 },
  /* Dwa palce jeden nad drugim: po jednym na sąsiednich kolcach. */
  dwa: { bend: { wskazujacy1: [30, -3], wskazujacy2: [8], wskazujacy3: [-4], srodkowy1: [36, 3], srodkowy2: [18], srodkowy3: [2], serdeczny1: [76, -2], serdeczny2: [80], serdeczny3: [40], maly1: [80, -4], maly2: [78], maly3: [40], kciuk1: [24, 4], kciuk2: [22], kciuk3: [30], dlon: [-8] }, pad: ['wskazujacy'], on: ['wskazujacy3'], k: 0.4, r: 0.017, deep: 0.8 },
  /* Dłoń płasko na boku miednicy, kciuk odwiedziony w stronę kręgosłupa. */
  talia: { bend: { ...four(-2, -10, -10, -2), kciuk1: [-8, -52], kciuk2: [0], kciuk3: [0], dlon: [-34] }, pad: ['kciuk'], on: ['kciuk3'], k: 0, r: 0.02, deep: 0.4, normal: [0, 0, 1], free: { wskazujacy: 0.3, srodkowy: 0.3, serdeczny: 0.3, maly: 0.3 } },
  kciuk: { bend: { ...four(52, 46, 22), kciuk1: [-8, -34, 0], kciuk2: [-10], kciuk3: [-14], dlon: [-6] }, pad: ['kciuk'], on: ['kciuk3'], k: 0.52, r: 0.02, deep: 1, free: { wskazujacy: 0.42, srodkowy: 0.45, serdeczny: 0.48, maly: 0.5 }, shape: [6, 34, 4, 22] },
  opuszki: { bend: { ...four(26, 4, -8), kciuk1: [4, 4], kciuk2: [6], dlon: [-10] }, pad: ['srodkowy'], on: ['srodkowy3'], k: 0.42, r: 0.03, deep: 0.85, free: { wskazujacy: 0.5, serdeczny: 0.55, maly: 0.55, kciuk: 0.5 }, shape: [4, 16, -8, 12] },
  /* Dwie płaskie opuszki obok siebie, reszta schowana: policzek, gdzie na cztery palce nie ma miejsca. */
  dwie: { bend: { wskazujacy1: [27, 2], wskazujacy2: [4], wskazujacy3: [-8], srodkowy1: [26, 0], srodkowy2: [4], srodkowy3: [-8], serdeczny1: [70, -2], serdeczny2: [84], serdeczny3: [44], maly1: [74, -4], maly2: [84], maly3: [44], kciuk1: [22, 4], kciuk2: [22], kciuk3: [28], dlon: [-10] }, pad: ['srodkowy'], on: ['srodkowy3'], k: 0.42, r: 0.022, deep: 0.85, free: { wskazujacy: 0.5 }, shape: [4, 16, -8, 12] },
  /* Opuszki wchodzą prawie wzdłuż przedramienia: za brzeg talerza biodrowego. */
  wglab: { bend: { ...four(20, 12, 8), kciuk1: [8, 2], kciuk2: [8], dlon: [4] }, pad: ['srodkowy'], on: ['srodkowy3'], k: 0.7, r: 0.03, deep: 0.85, free: { wskazujacy: 0.5, serdeczny: 0.5, maly: 0.5, kciuk: 0.55 }, shape: [6, 18, 2, 12] },
  /* Cała dłoń obejmuje kończynę: palce zawijają się z tyłu, kciuk leży z przodu. */
  objecie: { bend: { ...four(24, 30, 18, -3), kciuk1: [4, -44], kciuk2: [6], kciuk3: [6], dlon: [-22] }, pad: ['srodek'], on: ['dlon'], k: 0, r: 0.05, deep: 0.4, normal: [0, 0, 1], free: { wskazujacy: 0.7, srodkowy: 0.7, serdeczny: 0.7, maly: 0.7, kciuk: 0.7 } },
  szczypta: { bend: { ...four(44, 12, 0), serdeczny1: [58], serdeczny2: [30], maly1: [64], maly2: [36], kciuk1: [16, -12], kciuk2: [2], kciuk3: [4], dlon: [-14] }, pad: ['kciuk', 'wskazujacy'], on: ['kciuk3', 'wskazujacy3'], k: 0.75, r: 0.026, deep: 0.35, normal: [0, 1, 0.35], free: { wskazujacy: 0.75, srodkowy: 0.78, serdeczny: 0.8, maly: 0.82, kciuk: 0.75 }, shape: [2, 40, 0, 18] },
  /* Kciuk po jednej stronie, palce po drugiej: łydka, udo, kark. */
  chwyt: { bend: { ...four(34, 22, 10, -4), kciuk1: [10, -46], kciuk2: [4], kciuk3: [6], dlon: [-18] }, pad: ['kciuk', 'srodkowy'], on: ['kciuk3', 'srodkowy3'], k: 0.75, r: 0.034, deep: 0.35, normal: [0, 1, 0.5], free: { wskazujacy: 0.72, srodkowy: 0.72, serdeczny: 0.72, maly: 0.72, kciuk: 0.75 } },
  grzbiet: { bend: { ...four(14, 10, 6), kciuk1: [6, 0], dlon: [10] }, pad: ['knykcie'], on: ['srodkowy1'], k: 0, r: 0.045, deep: 0.05, normal: [0, 0, -1] },
  dlon: { bend: { ...four(-7, -24, -22, -2), kciuk1: [-6, -26], dlon: [-34] }, pad: ['srodek'], on: ['dlon'], k: 0, r: 0.07, deep: 0.45, normal: [0, 0, 1], free: { wskazujacy: 0.42, srodkowy: 0.42, serdeczny: 0.42, maly: 0.42, kciuk: 0.55 }, shape: [-14, 60, -10, 34] },
  nasada: { bend: { ...four(-10, -16, -16, -2), kciuk1: [-10, -26], dlon: [-52] }, pad: ['nasada'], on: ['dlon'], k: 0.12, r: 0.04, deep: 0.8, normal: [0, -0.1, 1], free: { wskazujacy: 0.36, srodkowy: 0.36, serdeczny: 0.36, maly: 0.36, kciuk: 0.5 }, shape: [-10, 60, -8, 34] },
  piesc: { bend: { ...four(66, 58, 26), kciuk1: [20, 6], kciuk2: [18], kciuk3: [24], dlon: [6] }, pad: ['knykcie'], on: ['srodkowy1'], k: 0.7, r: 0.036, deep: 0.9, normal: [0, 1, -0.2] },
  przedramie: { bend: { ...four(12, 8, 4), dlon: [6] }, pad: ['przedramie'], on: ['przedramie'], k: 0, r: 0.05, deep: 0.75, normal: [-1, 0, 0], free: { wskazujacy: 0.34, srodkowy: 0.36, serdeczny: 0.38, maly: 0.4, kciuk: 0.5 } },
  lokiec: { bend: { przedramie: [96], ...four(34, 26, 14), dlon: [8] }, pad: ['lokiec'], on: ['przedramie'], k: 0.8, r: 0.024, deep: 1, normal: [0, -0.8, -0.6], reach: 'ramie', free: { wskazujacy: 0.5, srodkowy: 0.52, serdeczny: 0.54, maly: 0.56, kciuk: 0.6 } },
};
/** Jedna dłoń z kośćmi. Lewa powstaje z odbicia prawej. */
export class Hand {
  readonly root = new THREE.Group(); readonly mat = handMaterial(); readonly wrist = new THREE.Vector3(); readonly elbow = new THREE.Vector3(); private turn = new THREE.Quaternion();
  private bones: THREE.Bone[]; private rig: HandRig; private idx: Record<string, number>; private mesh: THREE.SkinnedMesh; private hold = new THREE.Group(); private local: THREE.Matrix4[] = [];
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
    this.bones.forEach((b, i) => { const [f = 0, a = 0, t = 0] = p.bend[b.name] ?? [0]; this.joint(i, f, a, t, b.quaternion); });
    this.root.position.set(0, 0, 0); this.root.quaternion.identity(); this.root.updateMatrixWorld(true);
    const inv = this.mesh.matrixWorld.clone().invert(); const m = (n: string) => inv.clone().multiply(this.bones[this.idx[n]!]!.matrixWorld);
    const local = (n: string, on: string) => { const i = this.idx[on]!; return V(...(this.rig.pads[n] as [number, number, number])).sub(V(...(this.rig.head[i] as [number, number, number]))).applyMatrix4(m(on)); };
    this.local = this.bones.map((b) => inv.clone().multiply(b.matrixWorld));
    const pads = p.pad.map((n, i) => local(n, p.on[i]!)); const c = pads.reduce((s, v) => s.add(v), V()).multiplyScalar(1 / pads.length);
    const far = p.reach === 'ramie' ? V(...(this.rig.tail[0] as [number, number, number])).sub(V(...(this.rig.head[0] as [number, number, number]))).applyMatrix4(m('ramie')) : V().applyMatrix4(m('przedramie')); const e = far.sub(c).normalize();
    const bone = p.on[p.on.length - 1]!, bi = this.idx[bone]!; let n: THREE.Vector3;
    if (p.normal) n = V(...p.normal).normalize().transformDirection(m(bone === 'przedramie' ? 'przedramie' : 'dlon'));
    else { const ax = V(...(this.rig.axis[bi] as [number, number, number])), dir = V(...(this.rig.tail[bi] as [number, number, number])).sub(V(...(this.rig.head[bi] as [number, number, number]))).normalize(); n = ax.cross(dir).normalize().transformDirection(m(bone)); }
    if (p.slip) c.addScaledVector(e, p.slip); const f = n.multiplyScalar(1 - p.k).addScaledVector(e, -p.k).normalize(); let s = e.clone().addScaledVector(f, -e.dot(f)); if (s.lengthSq() < 1e-4) s = V(0, -1, 0).addScaledVector(f, f.y); s.normalize();
    if (this.left) for (const v of [c, f, s]) v.x *= -1;
    const g = from.clone().addScaledVector(d, -from.dot(d)); if (g.lengthSq() < 1e-4) g.set(0, -1, 0).addScaledVector(d, d.y); g.normalize();
    const A = new THREE.Matrix4().makeBasis(f, s, f.clone().cross(s)), B = new THREE.Matrix4().makeBasis(d, g, d.clone().cross(g)); this.root.quaternion.setFromRotationMatrix(B.multiply(A.transpose()));
    this.root.position.copy(at).sub(c.applyQuaternion(this.root.quaternion)); const w = V().applyMatrix4(m('dlon')); if (this.left) w.x *= -1; this.wrist.copy(w).applyQuaternion(this.root.quaternion).add(this.root.position); this.turn.setFromRotationMatrix(m('dlon'));
    const el = V().applyMatrix4(m('przedramie')); if (this.left) el.x *= -1; this.elbow.copy(el).applyQuaternion(this.root.quaternion).add(this.root.position);
  }
  private joint(i: number, f: number, a: number, t: number, q: THREE.Quaternion): THREE.Quaternion {
    const ax = V(...(this.rig.axis[i] as [number, number, number])), dir = V(...(this.rig.tail[i] as [number, number, number])).sub(V(...(this.rig.head[i] as [number, number, number]))).normalize();
    return q.setFromAxisAngle(V(0, 0, 1), a * D).multiply(new THREE.Quaternion().setFromAxisAngle(ax, f * D)).multiply(new THREE.Quaternion().setFromAxisAngle(dir, t * D));
  }
  /** Kilkanaście punktów skóry dłoni na każdą kość, równo rozrzuconych. */
  private dots: THREE.Vector3[][] | null = null;
  private samples(): THREE.Vector3[][] {
    if (this.dots) return this.dots; const g = this.mesh.geometry, p = g.getAttribute('position').array, wi = g.getAttribute('skinIndex').array, ww = g.getAttribute('skinWeight').array, all = this.bones.map((): THREE.Vector3[] => []);
    for (let v = 0; v < p.length / 3; v++) { let b = 0, w = -1; for (let e = 0; e < 4; e++) if (ww[v * 4 + e]! > w) { w = ww[v * 4 + e]!; b = wi[v * 4 + e]!; } if (p[v * 3 + 1]! < -0.31) continue; const h = this.rig.head[b]!; all[b]!.push(V(p[v * 3]! - h[0]!, p[v * 3 + 1]! - h[1]!, p[v * 3 + 2]! - h[2]!)); }
    return (this.dots = all.map((l, b) => { const want = b === 0 ? 24 : b === 1 ? 60 : b === 2 ? 64 : 14, out: THREE.Vector3[] = []; if (!l.length) return out; const far = l.map(() => 9); let next = 0; while (out.length < Math.min(want, l.length)) { const c = l[next]!; out.push(c); let top = -1; l.forEach((x, i) => { far[i] = Math.min(far[i]!, x.distanceToSquared(c)); if (far[i]! > top) { top = far[i]!; next = i; } }); } return out; }));
  }
  /** Kąty palca dla stopnia zamknięcia 0–1: od odgiętego do zaciśniętego. */
  private curl(n: string, c: number, p: PoseDef): [number, number, number][] { const base = [1, 2, 3].map((j) => p.bend[n + j]?.[1] ?? 0), g = p.shape ?? [2, 60, 0, 36]; return n === 'kciuk' ? [[-22 + 56 * c, base[0]!, 0], [-6 + 40 * c, 0, 0], [-6 + 40 * c, 0, 0]] : [[-24 + 104 * c, base[0]!, 0], [g[0] + g[1] * c, 0, 0], [g[2] + g[3] * c, 0, 0]]; }
  /**
   * Szuka ułożenia bez wchodzenia w ciało. `skin` mówi, jak daleko od skóry jest punkt (ujemnie: w środku), już z ugięciem pod naciskiem.
   * Najpierw kąt nadgarstka, pochylenie i obrót całej dłoni, potem każdy wolny palec zamyka się, aż dotknie.
   */
  settle(p: PoseDef, at: THREE.Vector3, d: THREE.Vector3, from: THREE.Vector3, skin: (x: number, y: number, z: number) => number, own = false, near?: Fit, cap = 0): Fit {   // cap: o tyle stopni najwyżej wolno skręcić dłoń, żeby przedramię zostało po swojej stronie
    const free = Object.keys(p.free ?? {}), dots = this.samples(), w0 = p.bend.dlon?.[0] ?? 0, x = V(); let base = 0; while (base < 0.08 && skin(at.x - d.x * base, at.y - d.y * base, at.z - d.z * base) < -0.003) base += 0.002;   // miejsce podane za głęboko: dłoń zostaje na skórze
    const best: Fit = { k: p.k, wrist: w0, twist: 0, pitch: 0, roll: 0, lift: base, close: free.map((n) => p.free![n]!) };
    {
      const mine = p.pad.map((_, i) => this.idx[p.on[i]!]!), flat = !!p.normal, elbow = p.reach === 'ramie', shapes = new Map<string, Float32Array>(); const Q = new THREE.Quaternion(), T = new THREE.Quaternion();
      /** Punkty dłoni względem miejsca nacisku, gdy naciska prosto wzdłuż osi x, a przedramię idzie wzdłuż osi y. */
      const shape = (k: number, wrist: number): Float32Array => { const id = `${k}|${wrist}`; let o = shapes.get(id); if (o) return o; this.place({ ...p, k, bend: { ...p.bend, dlon: [wrist, ...(p.bend.dlon?.slice(1) ?? [])] as [number, number?, number?] } }, V(), V(1), V(0, 1)); const l: number[] = [], add = (m: THREE.Matrix4, b: number, w: number) => { for (const c of dots[b]!) { x.copy(c).applyMatrix4(m); if (this.left) x.x *= -1; x.applyQuaternion(this.root.quaternion).add(this.root.position); l.push(x.x, x.y, x.z, w); } };
        this.bones.forEach((b, i) => { if ((!own || i) && !free.some((n) => b.name.startsWith(n))) add(this.local[i]!, i, own && i === 1 ? 0.5 : mine.includes(i) && !flat ? 0.3 : 1); }); for (const n of free) this.finger(n, 0, p).forEach((m, j) => add(m, this.idx[n + (j + 1)]!, 0.7)); o = Float32Array.from(l); shapes.set(id, o); return o; };
      const lim = (f: Fit) => Math.abs(f.pitch) <= (cap ? 26 : 60) && Math.abs(f.roll) <= (cap ? 24 : 50) && (!cap || Math.abs(f.twist) <= cap) && f.wrist >= -72 && f.wrist <= 58 && f.k >= 0 && f.k <= 0.96 && f.lift >= base && f.lift <= base + 0.03;
      const price = (f: Fit, low: number): number => {
        if (!lim(f)) return 1e9; let c = (f.twist / 15) ** 2 * 0.3 + (f.pitch / 10) ** 2 * 0.5 + (f.roll / 10) ** 2 * 0.6 + ((f.wrist - w0) / 14) ** 2 * 0.25 + ((f.k - p.k) / 0.14) ** 2 * 0.5 + ((f.lift - base) * 1000) ** 2 * 0.12; if (near) c += ((f.twist - near.twist) / 15) ** 2 * 0.4 + ((f.pitch - near.pitch) / 10) ** 2 * 0.3 + ((f.roll - near.roll) / 10) ** 2 * 0.3 + ((f.wrist - near.wrist) / 14) ** 2 * 0.2; if (c >= low) return c; this.turnTo(d, from, f, T, Q); const l = shape(f.k, f.wrist); let deep = 0, sum = 0;
        for (let i = 0; i < l.length; i += 4) { x.set(l[i]! - f.lift, l[i + 1]!, l[i + 2]!).applyQuaternion(T).add(at); const s = -skin(x.x, x.y, x.z) - 0.0015; if (s > 0) { const e = s * 1000 * l[i + 3]!; sum += e; if (e > deep) deep = e; } } c += deep + Math.max(0, deep - 4) * 1.5 + sum * 0.05; return c; };
      const all = p.k > 0 || !flat ? ['twist', 'pitch', 'roll', 'wrist', 'k', 'lift'] as const : ['twist', 'pitch', 'roll', 'wrist', 'lift'] as const, step = { twist: 24, pitch: 12, roll: 12, wrist: elbow ? 0 : 14, k: 0.14, lift: 0.006 }; let low = price(best, 1e9), good: Fit = { ...best };
      const climb = (f0: Fit) => { let f = { ...f0 }, c = price(f, 1e9), h = 1; for (let it = 0; it < 14 && h > 0.15; it++) { let moved = false; for (const a of all) for (const g of [1, -1]) { const v = step[a] * g * h; if (!v) continue; const t = { ...f, [a]: f[a] + v }, e = price(t, c); if (e < c - 1e-3) { c = e; f = t; moved = true; break; } } if (!moved) h *= 0.5; } if (c < low) { low = c; good = f; } };
      if (near) climb({ ...near, lift: Math.max(base, Math.min(base + 0.03, near.lift)) }); climb(best); if (!cap && low > (near ? 12 : 3)) for (const t of [40, -40, 80, -80, 130, -130]) if ((t / 15) ** 2 * 0.3 < low) climb({ ...best, twist: t }); if (!cap && low > 9) for (const g of [36, -36]) for (const t of [0, 60, -60, 120, -120]) { climb({ ...best, twist: t, pitch: g }); climb({ ...best, twist: t, roll: g }); } Object.assign(best, good);
    }
    this.pose(p, best, at, d, from);
    best.close = free.map((n) => { const cap = p.free![n]!; let c = 0; for (let e = 0; e <= cap + 1e-6; e += cap / 14) { let hit = false; this.finger(n, e, p).forEach((m, j) => { if (hit) return; for (const s of dots[this.idx[n + (j + 1)]!]!) { x.copy(s).applyMatrix4(m); if (this.left) x.x *= -1; x.applyQuaternion(this.root.quaternion).add(this.root.position); if (skin(x.x, x.y, x.z) < -0.001) { hit = true; return; } } }); if (hit) break; c = e; } return c; });
    return best;
  }
  /** Obrót z osi roboczych (x: nacisk, y: przedramię) do świata, z poprawkami z `f`. */
  private turnTo(d: THREE.Vector3, from: THREE.Vector3, f: Fit, out: THREE.Quaternion, t: THREE.Quaternion): THREE.Quaternion {
    const g = from.clone().addScaledVector(d, -from.dot(d)); if (g.lengthSq() < 1e-4) g.set(0, -1, 0).addScaledVector(d, d.y); g.normalize(); const z = d.clone().cross(g); out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, g, z)); return out.multiply(t.setFromAxisAngle(V(1), f.twist * D)).multiply(t.setFromAxisAngle(V(0, 0, 1), f.pitch * D)).multiply(t.setFromAxisAngle(V(0, 1), f.roll * D));
  }
  /** Macierze trzech kości palca przy danym zamknięciu, w układzie dłoni. */
  private finger(n: string, c: number, p: PoseDef): THREE.Matrix4[] { let m = this.local[2]!, up = 2; const q = new THREE.Quaternion(); return this.curl(n, c, p).map((a, j) => { const i = this.idx[n + (j + 1)]!, h = this.rig.head[i]!, u = this.rig.head[up]!; m = m.clone().multiply(new THREE.Matrix4().compose(V(h[0]! - u[0]!, h[1]! - u[1]!, h[2]! - u[2]!), this.joint(i, a[0], a[1], a[2], q), V(1, 1, 1))); up = i; return m; }); }
  /** Dłoń ułożona według wyniku `settle`. */
  pose(p: PoseDef, f: Fit, at: THREE.Vector3, d: THREE.Vector3, from: THREE.Vector3): void {
    const q = this.turnTo(d, from, f, new THREE.Quaternion(), new THREE.Quaternion()), push = V(1).applyQuaternion(q);
    this.place({ ...p, k: f.k, bend: { ...p.bend, dlon: [f.wrist, ...(p.bend.dlon?.slice(1) ?? [])] as [number, number?, number?] } }, f.lift ? at.clone().addScaledVector(push, -f.lift) : at, push, V(0, 1).applyQuaternion(q));
    Object.keys(p.free ?? {}).forEach((n, i) => this.curl(n, f.close[i]!, p).forEach((a, j) => { const b = this.idx[n + (j + 1)]!; this.joint(b, a[0], a[1], a[2], this.bones[b]!.quaternion); }));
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
  /** Koniec palca w układzie, w którym leży dłoń. */
  tip(n: 'kciuk' | 'wskazujacy'): THREE.Vector3 { const i = this.idx[`${n}3`]!, h = this.rig.head[i]!, t = this.rig.tail[i]!; this.root.updateMatrixWorld(true); const v = V(t[0]! - h[0]!, t[1]! - h[1]!, t[2]! - h[2]!).applyMatrix4(this.bones[i]!.matrixWorld); return this.root.parent ? v.applyMatrix4(this.root.parent.matrixWorld.clone().invert()) : v; }
  /** Krótkie przedramię: w dużym zbliżeniu zostaje sama dłoń z nadgarstkiem. */
  set short(on: boolean) { (this.mat.userData.cut as { value: number }).value = on ? -0.15 : -0.335; }
  set fade(a: number) { (this.mat.userData.fade as { value: number }).value = a; this.root.visible = a > 0.01; }
}
