import * as THREE from 'three';
import { add, dot, inv, len, qm, sub, turn, unit, type Q4, type V3 } from '../motion/math';
import { armTo, influence, J, JOINTS, carry, REST, solve, type Limb, type Pose, type Solved } from '../motion/rig';
import type { Help, Motion } from '../motion/types';
import { POSES, type Fit as Lie, type Hand } from './hands';
import type { Rigged } from './rigged';
import type { Settler } from './uklada';

/**
 * Praca na sobie: dłoń należy do osoby na modelu. Palce ustawia dokładny model dłoni, a ramię i przedramię ciała dochodzą do jej nadgarstka.
 * Dłoń samego ciała jest wtedy ukryta, bo w tym samym miejscu leży ta dokładna.
 */
/** Obrót z układu modelu dłoni do dłoni ciała w staniu, dopasowany do siatki (średni błąd 1,8 mm). */
export const TO_BODY = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(-0.9808, -0.1355, -0.14, 0, 0.0924, -0.9561, 0.2781, 0, -0.1716, 0.2598, 0.9503, 0, 0, 0, 0, 1)).invert();
const f = new Float32Array(JOINTS.length); const vec = (v: V3) => new THREE.Vector3(...v), arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
/** Miejsce na skórze po ułożeniu, z udziałem wszystkich stawów. */
export function skinAt(s: Solved, v: V3): V3 { influence(v[0], v[1], v[2], f); let o: V3 = [0, 0, 0], n = 0; f.forEach((w, j) => { if (w > 0) { const c = carry(s, j, v); n += w; o = add(o, [c[0] * w, c[1] * w, c[2] * w]); } }); return n ? [o[0] / n, o[1] / n, o[2] / n] : v; }
const lean = (p: Pose, a: number): Pose => (a ? { ...p, ledzwie: add(p.ledzwie ?? [0, 0, 0], [a * 0.45, 0, 0]), klatka: add(p.klatka ?? [0, 0, 0], [a * 0.4, 0, 0]), szyja: add(p.szyja ?? [0, 0, 0], [a * 0.15, 0, 0]) } : p);
/** Oś długa przedramienia: wokół niej dłoń się obraca, a nadgarstek zostaje na miejscu. */
const AXIS = Object.fromEntries((['R', 'L'] as const).map((s) => [s, unit(sub(REST[J[`przedramie.${s}`]]!, REST[J[`dlon.${s}`]]!))])) as Record<Limb, V3>;
const NONE: V3 = [0, 0, 0];
/** Dłoń może wejść trochę skosem, jeśli dzięki temu nadgarstek jest prosty. */
const TILTS: V3[] = [[0.6, 0, 0], [-0.6, 0, 0], [0, 0.6, 0], [0, -0.6, 0], [0, 0, 0.6], [0, 0, -0.6], [0, 0.8, 0.5], [0, -0.8, 0.5], [0, 0.8, -0.5], [0, -0.8, -0.5]];
/** Jaka część obrotu dłoni dzieje się w przedramieniu, a nie w samym nadgarstku. */
const SHARE = 0.65;
interface Fit { pose: Pose; arm: Q4; at: V3; push: V3; from: V3; miss: number; bend: number; twist: number; score: number; limb: [V3, V3, V3] }
const REACH = len(sub(REST[J['ramie.R']]!, REST[J['przedramie.R']]!)) + len(sub(REST[J['przedramie.R']]!, REST[J['dlon.R']]!));
export class Own {
  private plans = new WeakMap<Motion, { lean: number; out: number[]; tilt: V3[]; ok: boolean; miss: number }>();
  constructor(private hands: [Hand, Hand], private rig: Rigged, private settler: Settler) {}
  private arm(p0: Pose, x: Help, k: number, out: number, tilt: V3 = NONE, more = 0, lies?: Lie): Fit {
    const plain = lies ? this.arm(p0, x, k, out, tilt, more) : null;   // skąd idzie przedramię: tak samo jak wtedy, gdy liczono ułożenie dłoni
    const side: Limb = x.hand === 'L' ? 'L' : 'R', p: Pose = more ? { ...p0, [side]: { ...p0[side], bark: { ...p0[side]?.bark, przod: (p0[side]?.bark?.przod ?? 0) + more } } } : p0, m = side === 'R' ? -1 : 1, h = this.hands[side === 'R' ? 0 : 1], s = solve(p); const rest = add(x.at, x.slide?.(k) ?? [0, 0, 0]), n = unit(add(unit(x.push), tilt)), at = skinAt(s, rest), push = unit(sub(skinAt(s, add(rest, [n[0] * 0.02, n[1] * 0.02, n[2] * 0.02])), at));
    const sh = s.p[J[`ramie.${side}`]]!; let from = plain?.from ?? unit(x.from), limb = p[side] ?? {}, miss = 0, r = s; const put = () => (lies ? h.pose(POSES[x.pose], lies, vec(at), vec(push), vec(from)) : h.place(POSES[x.pose], vec(at), vec(push), vec(from)));
    for (let i = 0; i < (lies ? 1 : 4); i++) { put(); const w = arr(h.wrist); miss = Math.max(0, len(sub(w, sh)) - REACH * 0.985); const a = armTo(s, side, w, out); limb = { ...p[side], ramie: a.ramie, lokiec: a.lokiec, dlon: {} }; r = solve({ ...p, [side]: limb }); if (!lies) from = unit(sub(r.p[J[`przedramie.${side}`]]!, at)); }
    if (miss > 0.002 && more < 24) return this.arm(p0, x, k, out, tilt, more + 12, lies);
    put(); const want = h.palm(TO_BODY), fore = r.q[J[`przedramie.${side}`]]!, R = qm(inv(fore), want); const u = AXIS[side], ux: V3 = [R[0], R[1], R[2]]; let t = 2 * Math.atan2(dot(ux, u), R[3]); if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI; const a2 = (t * SHARE) / 2, share: Q4 = [u[0] * Math.sin(a2), u[1] * Math.sin(a2), u[2] * Math.sin(a2), Math.cos(a2)], arm = qm(fore, share);
    const y = dot(turn(R, u), u), bend = (Math.acos(Math.max(-1, Math.min(1, y))) * 180) / Math.PI, twist = Math.abs(t * 180) / Math.PI; const c = J.klatka, e = turn(inv(r.q[c]!), sub(r.p[J[`przedramie.${side}`]]!, r.p[c]!)), inside = Math.abs(e[0]) < 0.19 && e[1] < 0.25 && e[2] > -0.1 && e[2] < 0.13 ? 80 : 0;
    // Łokieć zostaje po swojej stronie, przed plecami i niezbyt wysoko: wyżej bark wygląda nienaturalnie, a z tyłu nikt tak nie sięga.
    const side0 = arr(vec(turn(inv(s.q[c]!), sub(at, s.p[c]!)))), cross = Math.max(0, (side0[0] * m > -0.02 ? 0.13 : -0.02) - e[0] * m) * 300, nape = side0[1] > 0.2 && side0[2] < 0.03, behind = nape ? Math.max(0, 0.03 - e[2]) * 700 : Math.max(0, -0.06 - e[2]) * (side0[2] < 0 && Math.abs(side0[0]) < 0.13 ? 60 : 500), high = nape ? Math.max(0, 0.12 - e[1]) * 300 + Math.max(0, e[1] - 0.36) * 170 : Math.max(0, e[1] - 0.06) * 170;   // dłoń z tyłu głowy: łokieć idzie w górę i do przodu, nie za plecy
    const wild = cross + behind + high;
    return { pose: { ...p, [side]: { ...limb, dlon: { raw: { arm: share, hand: qm(inv(arm), want) as Q4 } } } }, arm, at, push, from, miss, bend, twist, score: bend + Math.max(0, twist - 110) * 0.6 + inside + wild, limb: [r.p[J[`ramie.${side}`]]!, r.p[J[`przedramie.${side}`]]!, arr(h.wrist)] };
  }
  /** Raz na ruch: o ile pochylić tułów i gdzie trzymać łokieć, żeby ręka sięgała, a nadgarstek był prosty. */
  private plan(m: Motion): { lean: number; out: number[]; tilt: V3[]; ok: boolean; miss: number } {
    const had = this.plans.get(m); if (had) return had; const ks = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8], hs = m.hands!; const up = turn(m.pose(0).q ?? [0, 0, 0, 1], [0, 1, 0])[1] > 0.6; let a = 0, miss = 9;
    for (; ; a += 6) { miss = 0; for (const x of hs) for (const k of ks) if (x.own) if (!x.show || x.show(k) > 0.5) miss = Math.max(miss, this.arm(lean(m.pose(k), a), x, k, 30).miss); if (miss < 0.004 || !up || a >= 72) break; }
    const tilt = hs.map(() => NONE); const out = hs.map((x, i) => { if (!x.own) return 30;
      let best = 30, low = 1e9; const side: Limb = x.hand === 'L' ? 'L' : 'R', skins = [0.1, 0.6].map((k) => { const p = lean(m.pose(k), a), f = this.arm(p, x, k, 30); this.rig.set(p); return this.settler.skin(this.settler.field(`${m.id}|plan|${k}`, vec(f.at).addScaledVector(vec(f.push), -0.06).addScaledVector(vec(unit(x.from)), 0.1), side), []); });
      /** Jak głęboko ręka wchodzi w ciało, gdy tak sięga (mm): przedramię i dolna część ramienia jako walce. */
      const poke = (f: Fit, skin: (x: number, y: number, z: number) => number): number => { let o = 0; const [s, e, w] = f.limb, see = (a: V3, b: V3, t: number, r: number) => { o = Math.max(o, r - skin(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)); }; for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) see(e, w, t, 0.04 - 0.014 * t); for (const t of [0.15, 0.3, 0.45, 0.6]) see(e, s, t, 0.042); return o * 1000; };
      const seek = (t: V3, step: number, cost: number) => { for (let o = -60; o <= 130; o += step) { let w = cost; [0.1, 0.6].forEach((k, j) => { const f = this.arm(lean(m.pose(k), a), x, k, o, t); w = Math.max(w, f.score + cost + f.miss * 4000 + poke(f, skins[j]!) * 2.5); }); if (w < low) { low = w; best = o; tilt[i] = t; } } };
      seek(NONE, 10, 0); if (low > 45) for (const t of TILTS) seek(t, 20, 12); return best; });
    const r = { lean: a, out, tilt, ok: miss < 0.012, miss }; this.plans.set(m, r); return r;
  }
  /** Ułożenie ciała z ręką przy miejscu pracy; `hold` mówi, jak położyć dokładną dłoń, a `lies`, jak leży na skórze. Brak zasięgu: null. */
  fit(m: Motion, k: number, dt = 0): { pose: Pose; hold: ((Fit & { lies: Lie }) | null)[] } | null {
    if (!m.hands?.some((x) => x.own)) return null; const n = this.plan(m); if (!n.ok) return null; const N = m.still ? 1 : 6; let pose = lean(m.pose(k), n.lean);
    const hold = m.hands.map((x, i) => {
      if (!x.own) return null; /* dłoń drugiej osoby */ const side: Limb = x.hand === 'L' ? 'L' : 'R', h = this.hands[side === 'R' ? 0 : 1];
      const lies = this.settler.ease(h, `${m.id}|${i}`, this.settler.among(x, `moja|${i}`, N, N > 1 ? (((k % 1) + 1) % 1) * N : 0, true, (j, near) => {
        const t = j / N; let p = lean(m.pose(t), n.lean), mine: Fit | null = null; m.hands!.forEach((y, e) => { if (!y.own) return; const r = this.arm(p, y, t, n.out[e]!, n.tilt[e]!); p = r.pose; if (e === i) mine = r; }); const f = mine as Fit | null; this.rig.set(p);
        const at = vec(f!.at), d = vec(f!.push), from = vec(f!.from); return h.settle(POSES[x.pose], at, d, from, this.settler.around(`${m.id}|${j}|moja`, at, d, from, [], side), true, near); }), dt);
      const r = this.arm(pose, x, k, n.out[i]!, n.tilt[i]!, 0, lies); pose = r.pose; return { ...r, lies }; }); return { pose, hold };
  }
}
