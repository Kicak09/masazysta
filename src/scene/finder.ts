import * as THREE from 'three';
import type { Side } from '../types';
import type { Route, Where } from '../engine/droga';
import { START } from '../data/kosci';
import { through, toScene, type BodyData } from './body';

const V = THREE.Vector3, smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export interface Trace { id: string; side: Side; route: Route; part?: string }
interface Spot { at: THREE.Vector3; n: THREE.Vector3; kind: 'kosc' | 'punkt' | 'miejsce'; bump: THREE.Vector4 | null; part?: number }
interface Seg { p: THREE.Vector3[]; n: THREE.Vector3[]; len: number; w: number }   // w: szerokości palca albo 0
interface Phase { k: 'zejdz' | 'jedz' | 'maca' | 'pokaz' | 'trzymaj' | 'odejdz' | 'czekaj'; seg: number; dur: number }
/** Co palec robi w danej chwili. Okno i podświetlenie idą za nim. */
export interface Now { at: THREE.Vector3; d: THREE.Vector3; press: number; lift: number; fade: number; spot: Spot | null; open: number }
/** Długie krawędzie kości: większa plama, bo szuka się całego brzegu. */
const LONG = new Set(['grzebien-biodrowy', 'grzebien-lopatki', 'brzeg-przysrodkowy', 'obojczyk', 'luk-zebrowy', 'luk-jarzmowy', 'zebro12', 'mostek', 'rzepka', 'krzyzowa', 'guz-pietowy', 'pieta']);
const SMALL = new Set(['sutkowaty', 'kat-zuchwy', 'luk-jarzmowy', 'nadklykiec-boczny', 'nadklykiec-przysrodkowy', 'lokiec', 'kostka-boczna', 'kostka-przysrodkowa', 'guz-pietowy', 'glowa-strzalki', 'c2', 'mieczykowaty', 'rzepka', 'guzowatosc']);

/** Palec, który pokazuje drogę: od jednego guzka do następnego, a potem na mięsień. Mierzy po drodze szerokościami palca. */
export class Finder {
  readonly group = new THREE.Group(); t = 0; total = 1; key = ''; small = false; long = false;
  /** Przenosi miejsce ze stojącego ciała na ciało w ułożeniu. */
  private warp: ((v: THREE.Vector3) => THREE.Vector3) | null = null;
  private w(p: THREE.Vector3): THREE.Vector3 { return this.warp ? this.warp(p) : p.clone(); }
  private wn(p: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 { return this.warp ? this.warp(p.clone().addScaledVector(n, 0.02)).sub(this.warp(p)).normalize() : n.clone(); }
  over: string[] = []; private segs: Seg[] = []; private spots: Spot[] = []; private phases: Phase[] = []; private dots: THREE.InstancedMesh; private dotPos: { seg: number; k: number }[] = []; private slabs: { seg: number; k: number; o: THREE.Group; n: THREE.Vector3; p: THREE.Vector3; m: THREE.MeshBasicMaterial[] }[] = []; private line: THREE.Mesh | null = null;
  constructor(private body: BodyData, private place: (w: Where, side: Side) => { at: THREE.Vector3; d: THREE.Vector3 }) { this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0021, 10, 8), new THREE.MeshBasicMaterial({ color: '#0f766e', toneMapped: false }), 160); this.dots.frustumCulled = false; this.dots.castShadow = false; this.group.add(this.dots); this.group.visible = false; }
  /** Skóra najbliżej `p` wzdłuż `n`. Bierze trafienie najbliższe poprzedniemu, więc nie przeskakuje na rękę. */
  private skin(p: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 | null {
    const { pos, idx } = this.body.skin, d = n, R = 0.1; let best: number | null = null; const a = new V(), b = new V(), c = new V();
    for (let i = 0; i < idx.length; i += 3) {
      const A = idx[i]! * 3; const dx = pos[A]! - p.x, dy = pos[A + 1]! - p.y, dz = pos[A + 2]! - p.z; const al = dx * d.x + dy * d.y + dz * d.z; if (al > R || al < -R || dx * dx + dy * dy + dz * dz - al * al > 0.0009) continue;
      a.set(dx, dy, dz); b.set(pos[idx[i + 1]! * 3]! - p.x, pos[idx[i + 1]! * 3 + 1]! - p.y, pos[idx[i + 1]! * 3 + 2]! - p.z); c.set(pos[idx[i + 2]! * 3]! - p.x, pos[idx[i + 2]! * 3 + 1]! - p.y, pos[idx[i + 2]! * 3 + 2]! - p.z);
      const e1 = b.clone().sub(a), e2 = c.clone().sub(a), h = d.clone().cross(e2), det = e1.dot(h); if (det < 1e-13) continue; /* tylko ściany zwrócone na zewnątrz */ const s = a.clone().negate(), u = s.dot(h) / det; if (u < -0.01 || u > 1.01) continue; const q = s.cross(e1), v = d.dot(q) / det; if (v < -0.01 || u + v > 1.01) continue; const t = e2.dot(q) / det; if (Math.abs(t) < R && (best === null || Math.abs(t) < Math.abs(best))) best = t;
    }
    return best === null ? null : p.clone().addScaledVector(d, best);
  }
  /** Droga po skórze między dwoma miejscami. */
  private walk(a: THREE.Vector3, an: THREE.Vector3, b: THREE.Vector3, bn: THREE.Vector3, w: number): Seg {
    const N = Math.max(6, Math.min(36, Math.round(a.distanceTo(b) / 0.009))), p: THREE.Vector3[] = [a.clone()], n: THREE.Vector3[] = [an.clone()]; let off = new V();
    for (let i = 1; i < N; i++) { const k = i / N, q = a.clone().lerp(b, k).addScaledVector(off, 1), m = an.clone().multiplyScalar(1 - k).addScaledVector(bn, k); if (m.lengthSq() < 0.05) m.copy(an).cross(new V(0, 1, 0)); m.normalize(); const s = this.skin(q, m.clone().negate()) ?? q; p.push(s); n.push(m); off = m.clone().multiplyScalar(s.clone().sub(a.clone().lerp(b, k)).dot(m)); }
    p.push(b.clone()); n.push(bn.clone()); for (let r = 0; r < 3; r++) for (let i = 1; i < N; i++) p[i]!.multiplyScalar(0.5).addScaledVector(p[i - 1]!, 0.25).addScaledVector(p[i + 1]!, 0.25); for (let i = 1; i < N; i++) p[i] = this.skin(p[i]!, n[i]!.clone().negate()) ?? p[i]!;
    let len = 0; for (let i = 1; i <= N; i++) len += p[i]!.distanceTo(p[i - 1]!); return { p, n, len, w };
  }
  private spot(w: Where, side: Side): Spot { const { at, d } = this.place(w, side); let bump: THREE.Vector4 | null = null, part = -1; if (w.k === 'kosc' && w.id !== 'achilles' && !w.id.startsWith('tetno-')) { const h = through(this.body, at.clone().addScaledVector(d, -0.004), d, ['bone'], 0.06)[0]; if (h) part = h.part; if (h) bump = new THREE.Vector4(h.at.x, h.at.y, h.at.z, LONG.has(w.id) ? 0.024 : /^(c|th|l)\d/.test(w.id) ? 0.0115 : 0.0145); } return { at, n: d.clone().negate(), kind: w.k === 'kosc' ? 'kosc' : w.k === 'punkt' ? 'punkt' : 'miejsce', bump, part }; }
  set(tr: Trace | null, warp: ((v: THREE.Vector3) => THREE.Vector3) | null = null, tag = ''): void {
    this.group.visible = !!tr; if (!tr) { this.key = ''; return; } const key = `${tr.id}.${tr.side}.${tag}`; this.warp = warp; if (key === this.key) return; this.key = key; this.t = 0; this.segs = []; this.spots = []; this.phases = []; for (const s of this.slabs) this.group.remove(s.o); this.slabs = []; if (this.line) { this.group.remove(this.line); this.line.geometry.dispose(); this.line = null; }
    const { route: r, side } = tr, mir = side === 'L' ? -1 : 1; const first = r.legs[0]?.to; const ids = r.legs.map((l) => l.to).filter((w) => w.k === 'kosc').map((w) => (w as { id: string }).id); this.small = ids.some((i) => SMALL.has(i)); this.long = ids.some((i) => LONG.has(i));
    let cur: Spot; if (r.from) cur = this.spot(r.from, side); else { const g = this.spot(first ?? { k: 'mm', at: [0, 0, 1000] }, side), o = (first?.k === 'kosc' && START[first.id]) || [0, 0, 40]; const q = g.at.clone().add(toScene([o[0] * mir, o[1], o[2]])); const s = this.skin(q, g.n.clone().negate()) ?? q; cur = { at: s, n: g.n, kind: 'miejsce', bump: null }; }
    const start = cur; this.spots.push(start); this.phases.push({ k: 'zejdz', seg: 0, dur: 1 });
    r.legs.forEach((l, i) => {
      let to: Spot; if (l.to.k === 'rog') { const e = this.spot(r.legs[i + 1]!.to, side), c = l.to.first === 'pion' ? new V(cur.at.x, e.at.y, cur.at.z) : new V(e.at.x, cur.at.y, cur.at.z); const n = cur.n.clone().add(e.n).normalize(); to = { at: this.skin(c, n.clone().negate()) ?? c, n, kind: 'miejsce', bump: null }; } else to = this.spot(l.to, side);
      const g = this.walk(cur.at, cur.n, to.at, to.n, 0); const w = l.n ? g.len / l.n : 0; g.w = l.n && w > 0.0125 && w < 0.0285 && l.n <= 5 ? l.n : 0; this.segs.push(g); this.spots.push(to); const k = this.segs.length - 1;
      this.phases.push({ k: 'jedz', seg: k, dur: Math.max(1.5, Math.min(5.5, g.len / 0.03)) + (g.w ? g.w * 0.25 : 0) }); if (to.kind === 'kosc') this.phases.push({ k: 'maca', seg: k, dur: 3.2 }, { k: 'pokaz', seg: k, dur: 2.6 }); else if (l.to.k !== 'rog' && to.kind === 'miejsce') this.phases.push({ k: 'maca', seg: k, dur: 1.4 }); cur = to;
    });
    if (!r.legs.length) { this.segs.push({ p: [cur.at, cur.at], n: [cur.n, cur.n], len: 0, w: 0 }); this.spots.push(cur); }
    const end = this.segs.length - 1; if (cur.kind !== 'kosc') this.phases.push({ k: 'maca', seg: end, dur: r.legs.length ? 2.4 : 5 }, { k: 'trzymaj', seg: end, dur: 2.4 }); this.phases.push({ k: 'odejdz', seg: end, dur: 0.7 }, { k: 'czekaj', seg: end, dur: 1 }); this.total = this.phases.reduce((s, p) => s + p.dur, 0);
    this.dotPos = []; const m = new THREE.Matrix4(); this.segs.forEach((g, i) => { if (!g.len) return; const c = Math.max(2, Math.round(g.len / 0.0065)); for (let j = 0; j <= c && this.dotPos.length < 160; j++) { const q = this.on(i, j / c), o = this.w(q.p.addScaledVector(q.n, 0.001)); m.makeTranslation(o.x, o.y, o.z); this.dots.setMatrixAt(this.dotPos.length, m); this.dotPos.push({ seg: i, k: j / c }); } }); this.dots.instanceMatrix.needsUpdate = true; this.dots.count = 0;
    this.segs.forEach((g, i) => { if (!g.w) return; for (let j = 0; j < Math.ceil(g.w - 0.01); j++) { const a = j / g.w, wid = Math.min(1, g.w - j) * (g.len / g.w), k = a + wid / g.len / 2; this.slab(i, k, wid); } });
    if (r.line) { const [a, b] = r.line.map((id) => this.spot({ k: 'kosc', id }, side)) as [Spot, Spot], g = this.walk(a.at, a.n, b.at, b.n, 0); const c = new THREE.CatmullRomCurve3(g.p.map((q, i) => this.w(q.clone().addScaledVector(g.n[i]!, 0.002)))); this.line = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.0017, 6), new THREE.MeshBasicMaterial({ color: '#8a6a12', toneMapped: false })); this.group.add(this.line); }
  }
  /** Zarys palca położonego w poprzek drogi: tak się mierzy odległość na ciele. */
  private slab(seg: number, k: number, wid: number): void {
    const q = this.on(seg, k), o = new THREE.Group(), x = q.t.clone().addScaledVector(q.n, -q.t.dot(q.n)).normalize(), y = q.n.clone().cross(x); const ms = ['#0f766e', '#eef6f3'].map((c, i) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, userData: { a: i ? 0.7 : 0.9 } })); const len = 0.042;
    ms.forEach((m, i) => { const w = wid / 2 - (i ? 0.0013 : 0.0002), s = new THREE.Mesh(this.drape(q.p, x, y, q.n, w, len / 2 - (i ? 0.0011 : 0), i ? 0.0017 : 0.0011), m); s.renderOrder = 1 + i; o.add(s); }); this.group.add(o); this.slabs.push({ seg, k, o, n: this.wn(q.p, q.n), p: this.w(q.p), m: ms });
  }
  /** Kształt palca (kapsuła) położony na skórze, a nie płasko w powietrzu. */
  private drape(c: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3, n: THREE.Vector3, r: number, half: number, lift: number): THREE.BufferGeometry {
    const R = 13, C = 5, v: number[] = [], f: number[] = [], h = Math.max(0, half - r), d = n.clone().negate(); let off = 0;
    for (let i = 0; i < R; i++) { const a = -half + (2 * half * i) / (R - 1), over = Math.max(0, Math.abs(a) - h), w = Math.sqrt(Math.max(1e-8, r * r - over * over)); const line = c.clone().addScaledVector(y, a); const s = this.skin(line, d); if (s) off = s.clone().sub(line).dot(n); for (let j = 0; j < C; j++) { const u = (j / (C - 1)) * 2 - 1, p = line.clone().addScaledVector(x, u * w).addScaledVector(n, off); const q = j % 2 ? null : this.skin(p, d); const z = q ?? p; v.push(z.x + n.x * lift, z.y + n.y * lift, z.z + n.z * lift); } }
    for (let i = 0; i < R; i++) for (const j of [1, 3]) { const k = (i * C + j) * 3; for (let e = 0; e < 3; e++) v[k + e] = (v[k - 3 + e]! + v[k + 3 + e]!) / 2 + [n.x, n.y, n.z][e]! * 0.0004; }
    if (this.warp) for (let i = 0; i < v.length; i += 3) { const q = this.warp(new V(v[i], v[i + 1], v[i + 2])); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; }
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const a = i * C + j; f.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(f); return g;
  }
  private on(seg: number, k: number): { p: THREE.Vector3; n: THREE.Vector3; t: THREE.Vector3 } { const g = this.segs[seg]!, N = g.p.length - 1, x = Math.max(0, Math.min(1, k)) * N, i = Math.min(N - 1, Math.floor(x)), f = x - i; const t = g.p[Math.min(N, i + 1)]!.clone().sub(g.p[i]!); return { p: g.p[i]!.clone().lerp(g.p[i + 1]!, f), n: g.n[i]!.clone().lerp(g.n[i + 1]!, f).normalize(), t: t.lengthSq() > 1e-12 ? t.normalize() : new V(0, 1, 0) }; }
  /** Kadr na jeden odcinek drogi. */
  part(i: number): { at: THREE.Vector3; n: THREE.Vector3; d: number } { const e = this.spots[Math.min(i + 1, this.spots.length - 1)]!; return { at: this.w(e.at), n: this.wn(e.at, e.n), d: 0.62 }; }
  get seg(): number { let s = this.t, i = 0; while (i < this.phases.length - 1 && s > this.phases[i]!.dur) { s -= this.phases[i]!.dur; i++; } return this.phases[i]?.seg ?? 0; }
  /** Kadr na całą drogę. */
  frame(): { at: THREE.Vector3; n: THREE.Vector3; d: number } { const b = new THREE.Box3(), n = new V(); for (const g of this.segs) for (const p of g.p) b.expandByPoint(this.w(p)); for (const s of this.spots.slice(this.spots.length > 2 && !this.phases.length ? 1 : 0)) n.add(this.wn(s.at, s.n)); if (n.lengthSq() < 0.05) { const s = this.spots[this.spots.length - 1]!; n.copy(this.wn(s.at, s.n)); } const size = b.getSize(new V()).length(); return { at: b.getCenter(new V()), n: n.normalize(), d: Math.max(this.small ? 0.42 : 0.52, Math.min(2, 0.34 + size * 2.3)) }; }
  /** Miejsca drogi na ciele, od początku do celu: kamera ma je widzieć, a podpisy omijać. */
  path(step = 1): { p: THREE.Vector3; n: THREE.Vector3 }[] { const o: { p: THREE.Vector3; n: THREE.Vector3 }[] = []; for (const g of this.segs) for (let i = 0; i < g.p.length; i += step) o.push({ p: this.w(g.p[i]!), n: this.wn(g.p[i]!, g.n[i]!) }); const e = this.spots[this.spots.length - 1]; if (e) o.push({ p: this.w(e.at), n: this.wn(e.at, e.n) }); return o; }
  /** Stan po `t` sekundach. Rysuje ślad i miarki, zwraca położenie palca. */
  at(t: number, eye?: THREE.Vector3): Now {
    this.t = ((t % this.total) + this.total) % this.total; let s = this.t, i = 0; while (i < this.phases.length - 1 && s > this.phases[i]!.dur) { s -= this.phases[i]!.dur; i++; } const ph = this.phases[i]!, k = s / ph.dur, last = this.phases[this.phases.length - 1]!; void last;
    const go = ph.k === 'zejdz' ? 0 : ph.k === 'jedz' ? smooth(k) : 1, q = this.on(ph.seg, go), at = q.p, n = q.n; let press = 0.35, lift = 0, fade = 1, spot: Spot | null = null, open = 0; const end = this.spots[ph.seg + 1]!;
    if (ph.k === 'zejdz') { lift = 0.09 * (1 - smooth(k)); fade = smooth(k * 2); }
    else if (ph.k === 'maca') { const env = Math.sin(Math.PI * Math.min(1, k * 1.02)), a = Math.sin(s * 3.6) * (end.kind === 'kosc' ? 0.008 : 0.007) * env, side = n.clone().cross(q.t).normalize(); at.addScaledVector(side, a); press = 0.35 + 0.35 * env; spot = end; open = smooth(k * 1.6); }
    else if (ph.k === 'pokaz') { spot = end; open = 1; const away = smooth(k * 5) * (1 - smooth((k - 0.85) / 0.15)); lift = 0.09 * away; fade = 1 - away; press = 0; }
    else if (ph.k === 'trzymaj') { spot = end; open = 1; press = 0.4 + 0.6 * smooth(k * 2.5); }
    else if (ph.k === 'odejdz') { spot = end; open = 1; lift = 0.09 * smooth(k); fade = 1 - smooth(k); press = 0; }
    else if (ph.k === 'czekaj') { spot = end; open = 1; fade = 0; lift = 0.09; press = 0; }
    else if (ph.k === 'jedz' && ph.seg > 0) { const was = this.spots[ph.seg]!; if (was.kind === 'kosc') { spot = was; open = 1 - smooth(k * 3); } }
    this.dots.count = this.dotPos.filter((d) => d.seg < ph.seg || (d.seg === ph.seg && d.k <= go + 1e-3)).length; for (const b of this.slabs) { const v = b.seg < ph.seg || (b.seg === ph.seg && go > b.k) ? 1 : 0, face = eye ? smooth((b.n.dot(eye.clone().sub(b.p).normalize()) - 0.05) / 0.2) : 1; b.o.visible = v * face > 0.02; for (const m of b.m) m.opacity = v * face * (m.userData.a as number); }
    return { at, d: n.clone().negate(), press, lift, fade, spot, open };
  }
  /** Chwila, w której wszystko widać: do nieruchomych podglądów i trybu bez animacji. */
  get rest(): number { return Math.max(0, this.total - 1.75); }
}
