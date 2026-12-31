import * as THREE from 'three';
import type { Side } from '../types';
import { STROKES, type Hold, type Shape, type Stroke } from '../masaz/ruchy';
import { ZONES, type StrokeId, type ZoneId } from '../masaz/typy';
import type { BodyData } from './body';
import { POSES, type Hand, type PoseDef } from './hands';
import type { Uniforms } from './materials';
import type { Reach } from './person';
import { Plat } from './plat';
import type { Dent, Settler } from './uklada';
import type { Signs } from './znaki';

/** `szybko`: po pierwszym wolnym pokazie ruch idzie tyle razy szybciej. */
export interface Rub { zone: ZoneId; stroke: StrokeId; side: Side; szybko?: number }
interface Spot { p: THREE.Vector3; d: THREE.Vector3; at: THREE.Vector3; from: THREE.Vector3; h: Hold; dent: Dent; push: THREE.Vector3; deep: number }
/** Ta sama dłoń ze złączonymi palcami i kciukiem odwiedzionym tylko o tyle stopni. */
const tidy = (p: PoseDef, thumb: number, close: number): PoseDef => ({ ...p, bend: { ...p.bend, wskazujacy1: [p.bend.wskazujacy1![0], 13], srodkowy1: [p.bend.srodkowy1![0], 3], serdeczny1: [p.bend.serdeczny1![0], -7], maly1: [p.bend.maly1![0], -17], kciuk1: [p.bend.kciuk1![0], thumb] }, free: { ...p.free, kciuk: close } });
const POSE: Record<Shape, PoseDef> = {
  /* Palce razem i kciuk przy dłoni: dwie dłonie mieszczą się obok siebie. */
  dlon: tidy(POSES.dlon, -9, 0.3), nasada: tidy(POSES.nasada, -8, 0.3), objecie: tidy(POSES.objecie, -6, 0.5), zbiera: { ...tidy(POSES.objecie, -21, 0.75), bend: { ...tidy(POSES.objecie, -21, 0.75).bend, wskazujacy2: [40], srodkowy2: [42], serdeczny2: [42], maly2: [40] } }, piesc: POSES.piesc, kciuk: POSES.kciuk, opuszki: POSES.opuszki, przedramie: { ...POSES.przedramie, slip: 0.035 }, // mięsista część tuż przed łokciem, nie nadgarstek
 
  /* Miseczka do oklepywania: palce razem, lekko zgięte, środek dłoni pusty. */
  lyzka: { bend: { wskazujacy1: [22, 0], wskazujacy2: [16], wskazujacy3: [8], srodkowy1: [22, 0], srodkowy2: [16], srodkowy3: [8], serdeczny1: [24, -1], serdeczny2: [18], serdeczny3: [8], maly1: [26, -3], maly2: [18], maly3: [8], kciuk1: [18, -4], kciuk2: [8], kciuk3: [6], dlon: [-26] }, pad: ['srodek'], on: ['dlon'], k: 0, r: 0.06, deep: 0.3, normal: [0, 0, 1] },
};
/** Grubość dłoni: o tyle wyżej leży druga dłoń położona na pierwszej. */
const THICK = 0.027;

/** O tyle nad skórą leży dłoń na ręczniku. */
export const TOWEL = 0.0105;

/** Masaż jednego płatu ciała: dwie dłonie, każda swoją drogą, skóra ugina się i jedzie pod nimi. */
export class Masaz {
  readonly plat: Plat; readonly stroke: Stroke; readonly dur: number; private swap: boolean; private last: THREE.Vector3[] = []; private roads: THREE.Vector3[][] = []; private now: Hold[] = [];
  constructor(body: BodyData, readonly rub: Rub, private hands: [Hand, Hand], private settler: Settler, private u: Uniforms, private signs: Signs) {
    this.plat = new Plat(body, ZONES[rub.zone], rub.side); this.stroke = STROKES[rub.stroke]; const z = this.size; this.dur = this.stroke.dur(z);
    // Prawa dłoń jest po prawej ręce masażysty: patrzy tam, skąd nie wychodzą przedramiona.
    const n = 24, face = new THREE.Vector3(), gap = new THREE.Vector3(); for (let i = 0; i < n; i++) { const s = this.spots(i / n); s.forEach((x) => face.sub(x.from)); if (s[1]) gap.add(s[0]!.from.clone().multiplyScalar(0.3).add(s[0]!.p)).sub(s[1].from.clone().multiplyScalar(0.3).add(s[1].p)); }
    face.addScaledVector(this.plat.n, -face.dot(this.plat.n)); const right = face.cross(this.plat.n); this.swap = this.two ? gap.dot(right) < 0 : rub.side === 'L';
    if (this.stroke.sign === 'droga') { const m = this.stroke.id === 'kciuki' ? [0.2, 0.5, 0.8].map((u) => this.plat.at(u, 0)) : null; this.roads = m ? [m.map((x) => x.p.clone().addScaledVector(x.d, -0.008))] : (z.srodek ? [-0.06, 0.06] : [0]).map((v) => [-0.05, 0.2, 0.45, 0.7, ...(z.srodek || (z.waski && !z.granica) ? [0.95, 1.18] : z.waski ? [0.82, 0.95] : [0.85, 1])].map((u) => { const x = this.plat.at(u, v); return x.p.clone().addScaledVector(x.d, -0.008); })); }
  }
  /** Dłoń odchyla się w nadgarstku, gdy łokcie idą na boki, więc palce obu dłoni leżą równolegle. */
  private get def(): PoseDef { const p = POSE[this.shape], b = p.bend.dlon ?? [0]; return this.stroke.dev && !(this.one && this.stroke.id === 'ugniatanie') ? { ...p, bend: { ...p.bend, dlon: [b[0], (b[1] ?? 0) + this.stroke.dev] } } : p; }
  private get size() { return { len: this.plat.len, round: this.plat.round, srodek: !!this.plat.z.srodek, waski: !!this.plat.z.waski, granica: !!this.plat.z.stop, wzdluz: false }; }
  /** W wąskim miejscu długi ruch robi jedna dłoń, objęciem. */
  private get one() { return ((this.stroke.id === 'glaskanie' || this.stroke.id === 'kciuki') && !!this.plat.z.waski) || (this.stroke.id === 'ugniatanie' && (this.plat.len < 0.1 || this.plat.round < 0.035)); }
  private get two() { return this.stroke.two && !this.one; }
  get shape(): Shape { return this.plat.z.waski && !this.plat.z.plasko && (this.stroke.id === 'glaskanie' || this.stroke.id === 'na-zmiane') ? 'objecie' : this.stroke.shape === 'zbiera' && (this.one || this.plat.round < 0.045) ? 'objecie' : this.stroke.shape; }
  /** Która dłoń ma daną rolę. */
  side(i: number): Side { return (i === 0) !== this.swap ? 'R' : 'L'; }
  /** Podpis dłoni: co teraz robi. */
  say(who: Side): string { const i = this.side(0) === who ? 0 : 1; if (this.stroke.id === 'ugniatanie') { const p = this.now[i]?.press ?? 0, q = this.now[1 - i]?.press; return (q === undefined ? p < 0 : p < q) ? 'zbiera i unosi' : 'puszcza'; } if (this.stroke.id === 'na-zmiane' && this.two) return (this.now[i]?.lift ?? 0) > 0.012 ? 'wraca w powietrzu' : 'jedzie w górę'; return this.one ? (this.stroke.id === 'kciuki' ? 'kciuk robi krótkie, wolne ruchy' : `${this.plat.z.plasko ? 'leży płasko' : 'obejmuje'} i jedzie ${this.plat.z.dokad ?? 'w górę'}`) : (this.stroke.say[i] ?? ''); }
  has(who: Side): boolean { return this.two || this.side(0) === who; }
  private spots(k: number): Spot[] {
    const z = this.plat.z, l = this.stroke.at(k, this.size); const w = z.wew, room = l.some((h) => w !== undefined && h.v < -w) ? Math.max(...l.map((h) => -h.v - w!)) : 0; return l.map((h, i): Spot => { const { p, d } = this.plat.at(h.u, w === undefined ? h.v : Math.max(-w, h.v + Math.min(room, 0.02))), def = POSE[this.shape], deep = h.press * z.soft * (h.press < 0 ? 1.9 : 1), push = d.clone().multiplyScalar(deep).addScaledVector(this.plat.t, h.drag?.[0] ?? 0).addScaledVector(this.plat.s, h.drag?.[1] ?? 0); const top = this.stroke.onTop && i === 1; return { p, d, h, deep, push, from: this.plat.dir(z.od && l.length === 1 && this.shape !== 'przedramie' ? z.od : h.from, d), at: p.clone().addScaledVector(d, deep - h.lift - (top ? THICK : 0)), dent: { at: p, d, r: def.r, deep } }; });
  }
  /** Jedna klatka: `on` 0–1, jak daleko dłonie doszły do ciała, `press` 0–1, jak bardzo już pracują. */
  frame(k: number, on: number, press: number, dt: number, show: boolean, fade: number): Reach[] {
    const l = this.spots(k), next = this.spots((k + 0.012) % 1), def = this.def, N = this.stroke.nodes, crew: Reach[] = [];
    l.forEach((x, i) => {
      if (!(this.stroke.onTop && i === 1)) { const len = x.push.length(); this.u.uC.value[i]!.set(x.p.x, x.p.y, x.p.z, def.r * (this.stroke.id === 'wstrzasanie' ? 1.25 : 1)); if (len > 1e-5) this.u.uD.value[i]!.set(x.push.x / len, x.push.y / len, x.push.z / len, len * press); }
      // Mały wałek skóry przed jadącą dłonią, tak jak naprawdę.
      const go = next[i]!.p.clone().sub(x.p), v = go.length() / (0.012 * this.dur), w = Math.min(1, v / 0.05) * Math.max(0, x.h.press); if (w > 0.05 && !this.stroke.onTop && x.h.lift < 0.004) { const a = x.p.clone().addScaledVector(go.normalize(), def.r * 1.35); this.u.uC.value[i + 2]!.set(a.x, a.y, a.z, 0.03); this.u.uD.value[i + 2]!.set(x.d.x, x.d.y, x.d.z, -0.0045 * w * press); }
      if (!show) return; const hand = this.hands[this.side(i) === 'R' ? 0 : 1]!, far = x.d.clone().multiplyScalar(-0.1 * (1 - on));
      const fit = this.settler.among(this, `${i}`, N, k * N, true, (j, near) => { const all = this.spots(j / N), a = all[i]!; const dents = all.filter((_, q) => !(this.stroke.onTop && q === 1)).map((s) => s.dent); return hand.settle(def, a.at, a.d, a.from, this.settler.around('stoi', a.at, a.d, a.from, dents, undefined, true), false, near, 22); });
      hand.pose(def, this.settler.ease(hand, this, fit, dt), x.at.clone().add(far).addScaledVector(x.d, this.plat.z.recznik ? -TOWEL : 0), x.d, x.from); hand.fade = on * fade; crew.push({ side: this.side(i), elbow: hand.elbow.clone().sub(far), wrist: hand.wrist.clone().sub(far) });
    }); this.last = l.map((x) => x.p); this.now = l.map((x) => x.h); return crew;
  }
  /** Ręce w kilku chwilach pętli, żeby dobrać miejsce, w którym stoi masażysta. */
  reaches(): Reach[] { const out: Reach[] = []; for (const k of [0, 0.25, 0.5, 0.75]) this.spots(k).forEach((x, i) => out.push({ side: this.side(i), wrist: x.p.clone().addScaledVector(x.from, 0.07), elbow: x.p.clone().addScaledVector(x.from, 0.3) })); return out; }
  clues(k: number, on: number, time: number, eye: (p: THREE.Vector3) => THREE.Vector3): void {
    const l = this.spots(k), l2 = this.spots((k + 0.004) % 1), t = (i: number) => ({ at: l[i]!.p, d: l[i]!.d, from: l[i]!.from, on }), sign = this.stroke.sign; if (sign === 'droga') { const go = Math.max(...l.map((x, i) => l2[i]!.p.clone().sub(x.p).dot(this.plat.t))) / (0.004 * this.dur); /* w drodze powrotnej strzałka gaśnie */ this.roads.forEach((r, i) => this.signs.road(`masaz${i}`, r, this.stroke.id === 'kciuki' ? on : on * Math.max(0, Math.min(1, go / 0.012)))); return; }
    l.forEach((x, i) => { const id = `masaz${i}`; if (sign === 'poprzek') { const g = l2[i]!.p.clone().sub(x.p), way = Math.sign(g.dot(this.plat.s)) || 1, back = x.d.clone().negate(), at = x.at.clone().addScaledVector(back, 0.075).addScaledVector(this.plat.t, l.length > 1 ? (i ? 0.012 : -0.012) : 0) /* nad dłonią, nigdy na znaku „Stop” */; this.signs.slide(id, at, this.plat.s.clone().multiplyScalar(way), eye(at), on * Math.min(1, g.length() * 600)); } else if (sign === 'kolko') this.signs.rub(id, t(i), null, time); else if (sign === 'nacisk') { if (this.stroke.onTop && i) return; this.signs.press(id, { ...t(i), on: on * (this.stroke.id === 'oklepywanie' ? (l2[i]!.h.lift < x.h.lift - 1e-5 ? 1 : 0) : x.h.press > 0.3 ? 1 : 0) }, time, eye(x.p)); } else if (sign === 'unies') this.signs.press(id, { ...t(i), d: this.plat.n.clone().negate(), on: on * (x.h.press < -0.35 ? 1 : 0) }, time, eye(x.p), true); else if (sign === 'boki') { const go = (l2[i]!.h.v - x.h.v) * (i ? -1 : 1) / (0.004 * this.dur), at = x.at.clone().addScaledVector(x.d, -0.03).addScaledVector(this.plat.t, -0.085); this.signs.slide(id, at, this.plat.s.clone().multiplyScalar(i ? -1 : 1), eye(at), on * Math.max(0, Math.min(1, go / 0.004))); } });
  }
  /** Zdania na żywo dla tego miejsca. */
  get cues() { return this.one && this.stroke.id === 'ugniatanie' ? [{ from: 0, t: 'Zbierz wałek mięśnia całą dłonią, unieś i puść', mocno: 4 }] : this.one && this.stroke.id === 'kciuki' ? [{ from: 0, t: 'Kciuk robi krótki, wolny ruch. Reszta dłoni zostaje luźna', mocno: 4 }, { from: 0.5, t: 'Kawałek po kawałku aż do końca mięśnia', mocno: 4 }] : this.one ? [{ from: 0, t: `${this.plat.z.plasko ? 'Płaską dłonią jedź' : 'Obejmij dłonią i jedź'} ${this.plat.z.dokad ?? 'w górę'}: powoli i z naciskiem`, mocno: 4 }, { from: 0.6, t: 'Odpuść nacisk i wróć lekko, nie odrywaj dłoni', mocno: 1 }] : this.stroke.cues; }
  cue(k: number): number { let i = 0; this.cues.forEach((c, j) => { if (k >= c.from) i = j; }); return i; }
  /** Miejsca, których podpis nie może zasłonić. */
  busy(): THREE.Vector3[] { return [this.plat.at(0, 0).p, this.plat.at(0.5, 0).p, this.plat.at(1, 0).p, ...this.last]; }
  get centre(): THREE.Vector3 { return this.plat.at(0.5, 0).p; }
}
