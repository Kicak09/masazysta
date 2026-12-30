import { add, curve, qs, RAD, ramp, rx, ry, rz, sub, turn, type Q4, type V3 } from './math';
import { J, legLength, legTo, REST, type Limb, type LimbPose, type Pose } from './rig';

/** Bieg opisany tak, jak widać go na nagraniu. Kąty stawów wychodzą z tego, gdzie i jak stopa dotyka ziemi, więc stopa się nie ślizga. */
export interface Gait {
  tempo: number;                                             // kroki na minutę (obie nogi)
  speed: number;                                             // m/s
  ahead: number;                                             // jak daleko przed biodrem jest kostka w chwili lądowania (m)
  land: number;                                              // stopa przy lądowaniu: + palce w górze (pięta), − na palcach (stopnie)
  knee: number;                                              // zgięcie kolana przy lądowaniu
  bounce: number;                                            // ile głowa podskakuje, od dołu do góry (m)
  lean: number; fold: number;                                // pochylenie całego ciała od kostek; zgięcie w pasie
  drop: number; inward: number; width: number;               // opadanie miednicy, kolano do środka (stopnie), odległość kostki od linii środka (m)
  heel: number;                                              // jak wysoko idzie pięta w locie: największe zgięcie kolana
  flat: number;                                              // jaka część podparcia mija, zanim stopa leży płasko (mało = klapnięcie)
  heelUp: boolean;                                           // pięta nie dotyka ziemi
  slope: number; camber: number;                             // spadek w dół do przodu, spadek w bok (stopnie)
  arms: number; side: 'obie' | Limb;                         // wymach rąk; po której stronie widać błąd
  stack: [number, number];                                   // podeszwa pod piętą i pod palcami (m)
}
export const GOOD: Gait = { tempo: 170, speed: 2.75, ahead: 0.2, land: 10, knee: 16, bounce: 0.068, lean: 6, fold: 0, drop: 4, inward: 2, width: 0.03, heel: 96, flat: 0.16, heelUp: false, slope: 0, camber: 0, arms: 1, side: 'obie', stack: [0, 0] };
export const SOLE = -0.0135;                                 // wysokość podeszwy, gdy ciało stoi
const HEEL: V3 = [-0.08, SOLE, 0.018], BALL: V3 = [-0.101, SOLE, 0.178];
export interface Stride { pose(p: number): Pose; phase(p: number, s: Limb): { stance: boolean; k: number }; duty: number; period: number; contact: number; ground(z: number, x?: number): number }

export function stride(o: Partial<Gait> = {}): Stride {
  const g: Gait = { ...GOOD, ...o }; const period = 120 / g.tempo; const T = period; const [hs, fs] = g.stack, tiltQ: Q4 = qs(rx(g.slope), rz(g.camber)); const neutral = -Math.atan2(hs - fs, 0.16) / RAD; // spadek buta: palce niżej od pięty
  const h0 = REST[J['udo.R']]!; const heel: V3 = [HEEL[0], HEEL[1] - hs, HEEL[2]], ball: V3 = [BALL[0], BALL[1] - fs, BALL[2]], ankle0 = REST[J['stopa.R']]!; const span = ball[2] - heel[2];
  // Odbicie: palce schodzą z ziemi, gdy udo jest za ciałem. Długość podparcia wynika z tej drogi i prędkości.
  const fore = { a: g.ahead, b: 0.29 }; const zb0 = h0[2] + fore.a + (ball[2] - ankle0[2]), zb1 = h0[2] - fore.b; const contact = Math.min((zb0 - zb1) / g.speed, T * 0.46), duty = contact / T, travel = g.speed * contact;
  const top = g.heelUp ? -9 : neutral; const pitch = curve(g.land >= neutral && !g.heelUp ? [[0, g.land], [g.flat, neutral, 0], [0.46, neutral, 0], [0.75, -24], [1, -58]] : [[0, g.land], [Math.max(0.14, g.flat), top, 0], [0.5, top - 3], [0.75, -27], [1, -58]]);
  const lin = (z: number, y: number, x: number): V3 => turn(tiltQ, [x, y, z]);
  /** Stopa w podparciu: obrót i położenie kostki. Obraca się na pięcie, gdy palce są w górze, i na poduszce, gdy pięta jest w górze. */
  const foot = (k: number, s: Limb): { at: V3; q: Q4 } => {
    const m = s === 'R' ? 1 : -1, ph = pitch(k), zb = zb0 - travel * k, x = -g.width * m, piv = ph > neutral + 0.01 ? heel : ball, lift = piv === heel ? 0 : 0; const pz = piv === heel ? zb - span : zb;
    const q = rx(-ph), arm = sub([ankle0[0] * m, ankle0[1], ankle0[2]], [piv[0] * m, piv[1], piv[2]]), r = turn(q, arm); void lift; return { at: lin(pz + r[2], SOLE + r[1], x), q: qs(tiltQ, q) };
  };
  const mid = duty * 1.0; const hipY = curve([[0, 0], [1, 0]]); void hipY; const wave = (p: number) => -Math.cos(2 * Math.PI * (((2 * p) % 1) - mid) ); // najniżej w połowie podparcia
  let y0 = 0; const load = (p: number, s: Limb) => { const q = ((p % 1) + 1) % 1; return q < duty ? Math.sin((Math.PI * q) / duty) ** 1.3 * (g.side === 'obie' || g.side === s ? 1 : 0.35) : 0; };
  const pelvis = (p: number): { at: V3; q: Q4 } => {
    const r = load(p, 'R'), l = load(p + 0.5, 'L'); const roll = -g.drop * r + g.drop * l, yaw = 7 * Math.cos(2 * Math.PI * (p - 0.02)); const c = REST[J.miednica]!; const lean = g.lean + (g.fold > 0 ? g.fold * 0.35 : 0);
    const q = qs(rx(lean), rz(roll), ry(yaw)); const back = Math.sin(Math.min(0, g.lean) * RAD) * 0.05 - g.fold * 0.0016; return { at: [(-r + l) * 0.012, c[1] + y0 + (g.bounce / 2) * wave(p), c[2] + back], q };
  };
  const inward = (p: number, s: Limb) => 2 + (g.inward - 2) * load(p, s);
  const stance = (p: number, s: Limb): LimbPose => { const q = ((p % 1) + 1) % 1, f = foot(q / duty, s); return legTo(pelvis(s === 'R' ? q : q - 0.5), s, f.at, f.q, inward(p, s)); };
  // Wysokość bioder dobrana tak, żeby kolano przy lądowaniu miało zadane zgięcie.
  { const f = foot(0, 'R'), want = legLength('R', g.knee); for (let i = 0; i < 12; i++) { const b = pelvis(0), hip = add(b.at, turn(b.q, sub(h0, REST[J.miednica]!))); const d = Math.hypot(hip[0] - f.at[0], hip[2] - f.at[2]); y0 += f.at[1] + Math.sqrt(Math.max(0.01, want * want - d * d)) - hip[1]; } }
  // Lot nogi: gładkie przejście od odbicia do następnego lądowania, kąty z pomiarów biegu.
  type K = [(b: LimbPose) => number, (b: LimbPose, v: number) => void, [number, number][]];
  const make = (s: Limb) => {
    const at = (p: number) => stance(p, s), e = 0.004; const A0 = at(duty - 1e-6), A1 = at(duty - e), B0 = at(0), B1 = at(e); const u = (k: number) => duty + (1 - duty) * k, hipTop = 40 + (g.speed - 2.75) * 9;
    const keys: K[] = [
      [(b) => b.biodro!.zgiecie!, (b, v) => { b.biodro!.zgiecie = v; }, [[u(0.3), 6], [u(0.5), 26], [u(0.72), hipTop]]], [(b) => b.biodro!.bok!, (b, v) => { b.biodro!.bok = v; }, [[u(0.5), 2]]], [(b) => b.biodro!.rot!, (b, v) => { b.biodro!.rot = v; }, [[u(0.5), 0]]],
      [(b) => b.kolano!, (b, v) => { b.kolano = v; }, [[u(0.28), g.heel * 0.74], [u(0.48), g.heel], [u(0.68), g.heel * 0.76], [u(0.88), Math.max(g.knee * 0.9, 20)]]],
      [(b) => b.kostka!.grzbiet!, (b, v) => { b.kostka!.grzbiet = v; }, [[u(0.25), -20], [u(0.55), 0], [u(0.8), g.land > 0 ? 5 : -4]]], [(b) => b.kostka!.srodek!, (b, v) => { b.kostka!.srodek = v; }, [[u(0.5), 3]]], [(b) => b.kostka!.skret!, (b, v) => { b.kostka!.skret = v; }, [[u(0.5), 0]]],
    ];
    const c = keys.map(([get, set, mid]) => { const f = curve([[duty, get(A0), (get(A0) - get(A1)) / e], ...mid, [1, get(B0), (get(B1) - get(B0)) / e]]); return { f, set }; });
    return (p: number): LimbPose => { const q = ((p % 1) + 1) % 1; if (q <= duty) { const b = at(q); b.palceStopy = Math.max(0, -pitch(q / duty) + Math.min(top, neutral)); return b; } const b: LimbPose = { biodro: {}, kostka: {} }; for (const x of c) x.set(b, x.f(q)); b.palceStopy = (58 + Math.min(top, neutral)) * (1 - ramp(q, duty, duty + 0.14)); return b; };
  };
  const R = make('R'), L = make('L');
  const pose = (p: number): Pose => {
    const b = pelvis(p), sw = (k: number) => Math.cos(2 * Math.PI * k); const arm = (k: number): LimbPose => ({ ramie: { zgiecie: -14 + 30 * g.arms * k - Math.min(0, g.lean) * 0.5 + g.fold * 0.3, bok: 13, rot: 12 + 14 * k }, lokiec: 90 + 14 * k, dlon: { skret: 74, zgiecie: 4 }, palce: 46, bark: { przod: 4 * k } });
    const lean = g.lean * 0.6, yaw = 7 * Math.cos(2 * Math.PI * (p - 0.02)), sideLean = g.drop > 8 ? (load(p, 'R') - load(p + 0.5, 'L')) * (g.drop - 4) * 0.5 : 0; const k = sw(p);
    return { at: b.at, q: b.q, ledzwie: [-3 + g.fold * 0.35 - (g.lean < 0 ? 4 : 0), sideLean * 0.5 + (load(p, 'R') - load(p + 0.5, 'L')) * g.drop * 0.55, -yaw * 0.6], klatka: [3 + g.fold * 0.3, sideLean * 0.5, -yaw * 1.3 - 4 * k], szyja: [-lean * 0.8 - g.fold * 0.1, -sideLean * 0.6, yaw * 0.4], glowa: [-lean * 0.8 - (g.fold ? -6 : 0), -sideLean * 0.4, 3 * k], R: { ...arm(-k), ...R(p) }, L: { ...arm(k), ...L(p - 0.5) } };
  };
  return { pose, duty, period, contact, phase: (p, s) => { const q = (((s === 'R' ? p : p - 0.5) % 1) + 1) % 1; return { stance: q < duty, k: q < duty ? q / duty : (q - duty) / (1 - duty) }; }, ground: (z, x = 0) => turn(tiltQ, [x, SOLE, z])[1] };
}
