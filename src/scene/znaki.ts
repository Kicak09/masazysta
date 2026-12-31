import * as THREE from 'three';
import { carry, J, solve } from '../motion/rig';
import type { V3 } from '../motion/math';
import type { Help, Motion } from '../motion/types';

/**
 * Znaki kierunku: skąd i dokąd idzie nacisk, którędy jedzie dłoń i w którą stronę rusza się ciało.
 * Zawsze na wierzchu i z białą obwódką, żeby było je widać na skórze, na dłoni i na mięśniach.
 */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TEAL = '#0b7a6c', AMBER = '#b4551a';
const ink = (color: string, o = 1) => new THREE.MeshBasicMaterial({ color, toneMapped: false, depthTest: false, transparent: true, opacity: o });
/** Gruba strzałka wzdłuż punktów. `both`: groty na obu końcach. */
export function ribbon(points: THREE.Vector3[], r = 0.0062, both = false, tint = TEAL): THREE.Group {
  const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'), len = curve.getLength(), head = Math.min(r * 5.4, len * 0.45), wide = head * 0.62; const a = both ? head / len : 0, b = 1 - head / len;
  const body = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => curve.getPointAt(a + ((b - a) * i) / 24)));
  for (const [edge, color, order] of [[r * 0.55, '#ffffff', 20], [0, tint, 21]] as const) {
    const m = ink(color), add = (o: THREE.BufferGeometry, at = V(), dir: THREE.Vector3 | null = null) => { const q = new THREE.Mesh(o, m); q.position.copy(at); if (dir) q.quaternion.setFromUnitVectors(UP, dir); q.renderOrder = order; g.add(q); };
    add(new THREE.TubeGeometry(body, 28, r + edge, 10)); const cap = (u: number, s: number) => { const p = curve.getPointAt(u), t = curve.getPointAt(u + s * (head / len)), d = t.clone().sub(p).normalize(); add(new THREE.ConeGeometry(wide + edge * 1.9, head + edge * 3.2, 22), p.clone().addScaledVector(d, head / 2), d); }; cap(b, 1); if (both) cap(a, -1); else add(new THREE.SphereGeometry(r + edge, 14, 10), body.getPointAt(0));
  }
  g.userData.tips = [0, 0.35, 0.7, 1].map((u) => curve.getPointAt(u)); return g;
}
/** Kółko ze strzałką w płaszczyźnie prostopadłej do osi Y. */
const circle = (r: number) => ribbon(Array.from({ length: 22 }, (_, i) => { const a = (i / 21) * 5.1; return V(Math.cos(a) * r, 0, Math.sin(a) * r); }), 0.0048);
const show = (o: THREE.Object3D, a: number) => { o.visible = a > 0.02; if (o.visible) o.traverse((x) => { if (x instanceof THREE.Mesh) (x.material as THREE.MeshBasicMaterial).opacity = a; }); };
/** Znak jest albo dobrze widoczny, albo wcale: półprzezroczysty wygląda jak brudna plama. */
const bold = (on: number) => Math.max(0, Math.min(1, (on - 0.2) * 8));
const wipe = (g: THREE.Object3D) => { g.traverse((x) => { if (x instanceof THREE.Mesh) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); } }); g.removeFromParent(); };

export type Kind = 'opor' | 'nacisk' | 'jazda' | 'poprzek' | 'kolko' | 'unies' | 'scisk' | 'suw';
interface Item { kind: Kind; g: THREE.Group }
/** Miejsce, w którym palec albo dłoń dotyka ciała, w chwili rysowania. `on`: jak mocno pracuje (0–1). */
export interface Touch { at: THREE.Vector3; d: THREE.Vector3; from: THREE.Vector3; on: number }

export class Signs {
  /** Z daleka znaki rosną, żeby było je widać tak samo dobrze jak z bliska. */
  size = 1;
  readonly group = new THREE.Group(); private items = new Map<string, Item>(); private arcs: { g: THREE.Group; back: THREE.Group; top: number; way: THREE.Vector3; mid: THREE.Vector3; when?: (k: number) => 0 | 1 | 2 }[] = [];
  clear(): void { for (const x of this.items.values()) wipe(x.g); this.items.clear(); this.was.clear(); for (const a of this.arcs) { wipe(a.g); wipe(a.back); } this.arcs = []; }
  private item(id: string, kind: Kind, along?: THREE.Vector3[]): THREE.Group {
    let x = this.items.get(id); if (!x || x.kind !== kind) { if (x) wipe(x.g); const g = kind === 'jazda' ? ribbon(along!) : kind === 'poprzek' ? ribbon([V(-0.036), V(0.036)], 0.0052, true) : kind === 'suw' ? ribbon([V(-0.055), V(0), V(0.055)], 0.0068) : kind === 'opor' ? ribbon([V(0, -0.115), V(0, -0.06), V()], 0.0074, false, AMBER) : kind === 'kolko' ? circle(0.034) : kind === 'scisk' ? new THREE.Group().add(ribbon([V(-0.07), V(-0.035), V()], 0.0066), ribbon([V(0.07), V(0.035), V()], 0.0066)) : ribbon([V(0, -0.082), V(0, -0.04), V()], 0.0074); x = { kind, g }; this.items.set(id, x); this.group.add(g); } return x.g;
  }
  /** Gdzie na ciele są teraz strzałki: podpisy je omijają. */
  spots(): THREE.Vector3[] { const o: THREE.Vector3[] = []; for (const g of [...[...this.items.values()].map((x) => x.g), ...this.arcs.flatMap((a) => [a.g, a.back])]) if (g.visible) for (const t of (g.userData.tips as THREE.Vector3[] | undefined) ?? []) o.push(t.clone().multiply(g.scale).applyQuaternion(g.quaternion).add(g.position)); return o; }
  hide(id: string): void { const x = this.items.get(id); if (x) x.g.visible = false; }
  /** Strzałka w głąb: kończy się na dłoni i kołysze się w rytm nacisku. `eye`: kierunek od kamery, żeby strzałka nie ustawiła się do niej czubkiem. */
  press(id: string, t: Touch, time: number, eye: THREE.Vector3, up = false, opor = false): void {
    const g = this.item(id, up ? 'unies' : opor ? 'opor' : 'nacisk'), d = up ? t.d.clone().negate() : t.d.clone(), c = d.dot(eye), flat = (v: THREE.Vector3) => v.clone().addScaledVector(eye, -v.dot(eye)); if (Math.abs(c) > 0.74) { const s = flat(d).multiplyScalar(1.2).addScaledVector(flat(t.from), up ? 0 : 0.6); if (s.lengthSq() < 0.01) s.copy(flat(UP)).negate(); d.copy(s.normalize().multiplyScalar(0.67)).addScaledVector(eye, Math.sign(c) * 0.74).normalize(); }
    if (up && flat(d).length() > 0.2) d.copy(flat(d).normalize()); const z = this.size, beat = 0.5 + 0.5 * Math.sin(time * 2.6); g.scale.setScalar(z); g.position.copy(t.at).addScaledVector(t.d, -0.018).addScaledVector(d, z * (up ? 0.115 + beat * 0.014 : -0.004 - beat * 0.02)); g.quaternion.setFromUnitVectors(UP, d); show(g, bold(t.on));
  }
  /** Ścisk: dwie strzałki do siebie, z obu stron fałdu. `a`, `b`: końce kciuka i palca. */
  squeeze(id: string, a: THREE.Vector3, b: THREE.Vector3, eye: THREE.Vector3, on: number, time: number): void {
    const g = this.item(id, 'scisk'), x = b.clone().sub(a); x.addScaledVector(eye, -x.dot(eye) * 0.8); const l = x.length(); if (l < 1e-3) { g.visible = false; return; } x.divideScalar(l); const y = eye.clone().negate().addScaledVector(x, eye.dot(x)).normalize(), gap = l / 2 + 0.012 + 0.007 * (0.5 + 0.5 * Math.sin(time * 2.6));
    g.position.copy(a).lerp(b, 0.5); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); g.scale.setScalar(this.size); g.children[0]!.position.x = -gap / this.size; g.children[1]!.position.x = gap / this.size; show(g, bold(on));
  }
  /** Krótka strzałka nad dłonią: w którą stronę teraz jedzie. `up`: na zewnątrz ciała. */
  slide(id: string, at: THREE.Vector3, dir: THREE.Vector3, eye: THREE.Vector3, on: number): void {
    // Zawsze bokiem do patrzącego: strzałka oglądana od czubka albo od tyłu nie mówi, dokąd.
    const g = this.item(id, 'suw'), y = eye.clone().negate().normalize(), x = dir.clone().addScaledVector(y, -dir.dot(y)).normalize(); g.position.copy(at); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); g.scale.setScalar(this.size); show(g, bold(on));
  }
  /** Droga dłoni po skórze. */
  road(id: string, path: THREE.Vector3[], on: number): void { show(this.item(id, 'jazda', path), bold(on)); }
  /** Droga na ciele, które samo się rusza: rysowana od nowa, gdy ciało wyraźnie zmieni położenie. */
  private was = new Map<string, THREE.Vector3>();
  moving(id: string, path: THREE.Vector3[], on: number): void { const mid = path[path.length >> 1]!, w = this.was.get(id); if (!w || w.distanceTo(mid) > 0.004) { const x = this.items.get(id); if (x) { wipe(x.g); this.items.delete(id); } this.was.set(id, mid.clone()); } this.road(id, path, on); }
  /** W poprzek włókien albo kółko: tuż przed palcami, żeby dłoń go nie zasłaniała. */
  rub(id: string, t: Touch, axis: THREE.Vector3 | null, time: number, k = 1): void {
    const g = this.item(id, axis ? 'poprzek' : 'kolko'), f = t.from.clone().addScaledVector(t.d, -t.from.dot(t.d)).normalize(); const y = t.d.clone().negate(), x = (axis ?? f).clone().addScaledVector(y, -(axis ?? f).dot(y)).normalize(); g.position.copy(t.at).addScaledVector(t.d, -0.014).addScaledVector(f, axis ? -0.045 : 0);
    if (axis) g.position.addScaledVector(x, Math.sin(time * 2) * 0.01); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); g.scale.setScalar(this.size * k); if (!axis) g.rotateY(-time * 1.5); show(g, bold(t.on));
  }
  /** Którędy rusza się ciało: łuk od najbardziej ruchomego końca (palce, stopa, głowa, kolano). */
  arc(m: Motion | null): void {
    for (const a of this.arcs) { wipe(a.g); wipe(a.back); } this.arcs = []; this.mid = null; this.quiet = m?.cisza ?? []; if (!m || m.still || m.bezLuku || m.phase || m.id.startsWith('klasyczny:') || m.id.includes('porownanie') || m.props?.some((p) => ['bieznia', 'woda', 'narzedzie', ...(m.id.startsWith('staw:') ? [] : ['luk', 'strzala'])].includes(p.kind))) return;
    const small = m.drobno;
    const N = 28, ends: { n: string; j: number; p: V3; out: V3 }[] = [{ n: 'glowa', j: J.glowa!, p: [0, 1.74, 0.02], out: [0, 0.05, 0] }, ...(m.biodra ? [{ n: 'biodra', j: J.miednica!, p: [-0.17, 0.93, 0] as V3, out: [-0.05, 0, 0] as V3 }] : []), ...(['R', 'L'] as const).flatMap((s) => { const x = s === 'R' ? -1 : 1; return [{ n: `reka.${s}`, j: J[`dlon.${s}`]!, p: [x * 0.29, 0.7, 0.06] as V3, out: [0, -0.05, 0] as V3 }, { n: `stopa.${s}`, j: J[`stopa.${s}`]!, p: [x * 0.12, 0.02, 0.17] as V3, out: [0, 0.01, 0.05] as V3 }, { n: `kolano.${s}`, j: J[`podudzie.${s}`]!, p: [x * 0.09, 0.47, 0.06] as V3, out: [0, 0, 0.07] as V3 }]; })];
    if (m.luk && m.wiernie) {
      /* Cały łuk między dwoma skrajnymi położeniami; kierunek z prędkości, więc w bezruchu strzałki nie ma. */
      const j = J[m.luk.j as keyof typeof J]!, n = 72, l = Array.from({ length: n }, (_, i) => V(...carry(solve(m.pose(i / n)), j, m.luk!.p))); let a = 0, b = 1, big = 0; for (let i = 0; i < n; i++) for (let e = i + 1; e < n; e++) { const q = l[i]!.distanceTo(l[e]!); if (q > big + 1e-5) { big = q; a = i; b = e; } }
      const A = l[a]!, B = l[b]!, M = l[(a + b) >> 1]!, bow = M.clone().sub(A.clone().lerp(B, 0.5)).multiplyScalar(0.3); /* spłaszczony łuk: grot nie chowa się w głąb kadru */ const line = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return A.clone().lerp(B, u).addScaledVector(bow, 4 * u * (1 - u)); }); const d = line[line.length - 1]!.clone().sub(line[line.length - 2]!).normalize(); if (big < 0.1) line.push(line[line.length - 1]!.clone().addScaledVector(d, 0.1 - big));
      const way = l[b]!.clone().sub(l[a]!).normalize(), v = l.map((p, i) => l[(i + 1) % n]!.clone().sub(p).dot(way)), top = Math.max(...v.map(Math.abs)), r = Math.min(0.011, 0.0062 + big * 0.012) * Math.max(1, Math.min(2, m.view.d / 1.7)), g = ribbon(line, r, false, TEAL), back = ribbon([...line].reverse(), r, false, TEAL); this.group.add(g, back); const mid = line[line.length >> 1]!.clone(); this.mid = mid;
      this.arcs.push({ g, back, top: b / n, way, mid, when: (k) => { const x = v[Math.floor(k * n) % n]!; return x > top * 0.12 ? 1 : x < -top * 0.12 ? 2 : 0; } }); return;
    }
    if (small) {
      const e = ends.find((x) => x.n === small.koniec)!, at = V(...carry(solve(m.pose((small.od + small.do) / 2)), e.j, e.p)).add(V(...small.obok)), side = V(...small.bok).normalize(), pull = V(...small.ciag).normalize(), big = Math.max(1, Math.min(2, m.view.d / 1.3)), r = 0.0075 * big;
      const g = ribbon([-0.07, 0, 0.07].map((q) => at.clone().addScaledVector(side, q * big)), r, true), back = ribbon([-0.06, 0.01, 0.08].map((q) => at.clone().addScaledVector(pull, q * big)), r); this.group.add(g, back); const w = { mid: at, when: (k: number): 0 | 1 | 2 => (k > small.od && k < small.do ? 1 : k > small.ciagOd && k <= small.od ? 2 : 0) }; const none = () => { const x = new THREE.Group(); this.group.add(x); return x; };
      this.arcs.push({ g, back: none(), top: 1, way: side, ...w, when: (k) => (w.when(k) === 1 ? 1 : 0) }, { g: back, back: none(), top: 1, way: pull, ...w, when: (k) => (w.when(k) === 2 ? 1 : 0) }); this.mid = at.clone(); return;
    }
    const all = ends.map(() => [] as THREE.Vector3[]); for (let i = 0; i < N; i++) { const s = solve(m.pose(i / N)); ends.forEach((e, k) => all[k]!.push(V(...carry(s, e.j, [e.p[0] + e.out[0], e.p[1] + e.out[1], e.p[2] + e.out[2]])))); }
    if (m.luk) { const { p: [x, y, z], oba } = m.luk, j = J[m.luk.j as keyof typeof J]!, j2 = J[m.luk.j.replace('.R', '.L') as keyof typeof J]!; all.forEach((l) => { l.length = 0; }); for (let i = 0; i < N; i++) { const s = solve(m.pose(i / N)), p = V(...carry(s, j, [x, y, z])), q = oba ? V(...carry(s, j2, [-x, y, z])) : V(); all.forEach((l, k) => l.push(k === 0 ? p : k === 1 ? q : V())); } }
    const far = all.map((l) => { let d = 0, at = 0; l.forEach((p, i) => { const q = p.distanceTo(l[0]!); if (q > d + 1e-4) { d = q; at = i; } }); return { d, at }; }); const worth = far.map((x, i) => m.biodra && ends[i]!.n === 'biodra' ? 9 : x.d * (ends[i]!.n.startsWith('kolano') ? 1.8 : 1)), first = worth.indexOf(Math.max(...worth)), top = far[first]!.d; if (top < (m.luk || active(m) || m.hands?.some((x) => !x.own) ? 0.012 : 0.045)) return;
    const tint = active(m) ? AMBER : TEAL, best = first, n = ends[best]!.n, twin = m.luk?.oba ? 1 - best : ends.findIndex((e) => e.n !== n && e.n.split('.')[0] === n.split('.')[0]); for (const k of [best, twin]) {
      if (k < 0 || far[k]!.d < top * 0.8) continue; const l = all[k]!.slice(0, far[k]!.at + 1); const line: THREE.Vector3[] = []; for (const p of l) if (!line.length || line[line.length - 1]!.distanceTo(p) > 0.008) line.push(p.clone()); const end = l[l.length - 1]!; if (line.length > 1 && line[line.length - 1]!.distanceTo(end) < 0.006) line[line.length - 1]!.copy(end); if (line.length < 2) line.splice(0, line.length, l[0]!.clone(), end.clone()); if (top < 0.12) { const d = line[line.length - 1]!.clone().sub(line[line.length - 2]!).normalize(); line.push(line[line.length - 1]!.clone().addScaledVector(d, 0.12 - top)); }
      if (m.probe && line.some((p) => p.distanceTo(V(...m.view.at)) > m.view.d * 0.55)) continue;   // w zbliżeniu na kość strzałka spoza kadru byłaby wielką plamą przed kamerą
      const r = Math.min(0.011, 0.0062 + top * 0.012) * Math.max(m.probe ? 0.45 : 1, Math.min(2, m.view.d / 1.7)), g = ribbon(line, r, false, tint), back = ribbon([...line].reverse(), r, false, tint); this.group.add(g, back); this.arcs.push({ g, back, top: far[k]!.at / N, way: line[line.length - 1]!.clone().sub(line[0]!).normalize(), mid: line[line.length >> 1]!.clone() }); if (k === best) this.mid = line[line.length >> 1]!.clone();
    }
  }
  /** `k`: chwila ruchu. W drodze powrotnej strzałka pokazuje drogę powrotną. */
  mid: THREE.Vector3 | null = null;
  moves = false;
  quiet: [number, number][] = [];
  /** `eye`: kierunek patrzenia. Strzałka zwrócona czubkiem do kamery wygląda jak kropka, więc odwraca się bokiem. */
  body(k: number, on: boolean, eye: THREE.Vector3 | null = null): void { this.moves = on && this.arcs.length > 0 && !this.quiet.some(([p, q]) => k >= p && k < q) && (this.arcs.length !== 1 || !this.arcs[0]!.when || this.arcs[0]!.when(k) !== 0); for (const a of this.arcs) { const q = new THREE.Quaternion(); if (eye) { const flat = a.way.clone().addScaledVector(eye, -a.way.dot(eye)), l = flat.length(); if (l < 0.95) { if (l < 0.1) flat.copy(UP).addScaledVector(eye, -eye.y); flat.normalize().multiplyScalar(0.97).addScaledVector(eye, 0.24 * Math.sign(a.way.dot(eye))); q.setFromUnitVectors(a.way, flat.normalize()); } } for (const g of [a.g, a.back]) { g.quaternion.copy(q); g.position.copy(a.mid).sub(a.mid.clone().applyQuaternion(q)); } const say = this.quiet.some(([p, q]) => k >= p && k < q) ? 0 : a.when ? a.when(k) : k < a.top - 0.02 || this.quiet.some(([p]) => p >= k && p - k < 0.05 && Math.abs(p - a.top) < 0.05) ? 1 : 2; show(a.g, on && say === 1 ? 0.95 : 0); show(a.back, on && say === 2 ? 0.95 : 0); } }
}
export interface Role { kind: 'nacisk' | 'jazda' | 'kolko' | 'trzyma'; path: V3[]; max: number; say: string; push: boolean }   // push: dłoń działa siłą, choć skóra się nie ugina
/** Co robi dłoń w ruchu nagranym jako klip: naciska, jedzie, robi kółka, daje opór, prowadzi ruch czy tylko trzyma. `far`: o ile metrów jedzie razem z ciałem. */
export function plan(m: Motion, i: number, far: number): Role {
  const x = m.hands![i]!, N = 24, ks = Array.from({ length: N }, (_, k) => k / N), max = x.dent ? Math.max(...ks.map((k) => x.dent!(k))) : 0, words = (m.cues ?? []).map((c) => c.text).join(' '), r = (kind: Role['kind'], say: string, push = false, path: V3[] = []): Role => ({ kind, say, push, path, max });
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dist = (a: V3, b: V3) => Math.sqrt(dot(sub(a, b), sub(a, b))), pinch = x.pose === 'szczypta' || x.pose === 'chwyt'; if (x.jedzie && x.slide) { const from = x.slide(0.15), to = x.slide(0.6), n = Math.sqrt(dot(x.push, x.push)), lerp = (t: number): V3 => [0, 1, 2].map((e) => x.at[e]! + (x.push[e]! / n) * 0.032 + from[e]! + (to[e]! - from[e]!) * t) as V3; return r('jazda', x.say ?? 'jedzie za zieloną strzałką', false, [0, 0.25, 0.5, 0.75, 1].map(lerp)); } if (x.say) return r('trzyma', x.say, !!x.pcha || !!x.opor); if (x.lies) return r('trzyma', 'leży na drugiej dłoni');
  const straight = m.props?.find((p) => p.kind === 'strzala'), round = m.props?.some((p) => p.kind === 'luk');
  if (m.id.startsWith('staw:') && (straight || round)) { if (round) return r('trzyma', 'obraca po strzałce'); const pull = m.props!.some((p) => p.kind === 'druga-osoba'), S = straight as { at: { on: V3 }; dir: V3 }, worth = (h: Help) => dot(h.push, S.dir) - dist(h.at, S.at.on) * 2, best = m.hands!.every((h) => worth(h) <= worth(x)); return r('trzyma', pull ? 'trzyma, ciągną biodra' : best ? 'przesuwa po strzałce' : 'trzyma nieruchomo'); }
  if (x.slide) {
    const on = ks.filter((k) => (!x.dent || x.dent(k) > max * 0.55) && (!x.show || x.show(k) > 0.5)), p = (on.length > 2 ? on : ks).map((k) => x.slide!(k)), a = p[0]!, wide = Math.max(...p.map((q) => dist(q, a))), end = p.find((q) => dist(q, a) > wide * 0.97) ?? a, last = p[p.length - 1]!, along = wide > 0.002 ? dot(sub(end, a), x.push) / wide / Math.sqrt(dot(x.push, x.push)) : 0;
    const axis = sub(end, a), bow = wide > 0.002 ? Math.max(...p.map((q) => { const v = sub(q, a), t = dot(v, axis) / dot(axis, axis); return dist(v, [axis[0] * t, axis[1] * t, axis[2] * t]); })) : 0; if (wide > 0.004 && wide < 0.08 && bow > wide * 0.25) return r('kolko', 'robi małe kółka'); if (Math.abs(along) > 0.85) return along > 0 && wide > 0.03 ? r('trzyma', 'połóż dokładnie tutaj', true) : pinch ? r('trzyma', 'ściska i unosi') : r('nacisk', 'ściska kość', true);
    const b = x.dent ? last : end; if (wide > 0.012) return r('jazda', /golen/.test(m.id) ? 'jedzie w górę, obok kości' : 'jedzie za zieloną strzałką', false, [0, 0.25, 0.5, 0.75, 1].map((t): V3 => [0, 1, 2].map((e) => x.at[e]! + a[e]! + (b[e]! - a[e]!) * t) as V3)); if (pinch) return r('trzyma', 'ściska z obu stron');
  }
  if (max > 0.001) return i && m.hands![0]!.pose === 'kciuk' && x.pose === 'kciuk' ? r('nacisk', 'dociska z góry') : r('nacisk', 'naciska w głąb'); if (/opór|zatrzymujesz/.test(words)) return i ? r('trzyma', 'trzyma nieruchomo') : r('trzyma', 'daje opór', true); if (!i && /[Nn]aciskaj|lekko naciskasz|Dociśnij|Naciśnij/.test(words)) return r('trzyma', 'naciska po strzałce', true);
  if (x.pose === 'grzbiet') return r('trzyma', 'sprawdza ciepło'); if (x.pose === 'kciuk' || x.pose === 'palec') return r('trzyma', 'leży w tym miejscu', true); if (pinch) return r('trzyma', 'ściska z obu stron'); if (x.own) return /Złap|Chwyć/.test(words) ? r('trzyma', 'trzyma wałek mięśnia') : /[Dd]ociskaj|[Dd]ociśnij/.test(words) ? r('trzyma', 'dociska powoli', true) : r('trzyma', 'leży spokojnie'); return far > 0.05 && !/Osoba/.test(words) && !m.id.startsWith('staw:') ? r('trzyma', 'prowadzi ruch po strzałce') : r('trzyma', 'trzyma nieruchomo');
}
/** Czy w tym klipie rusza się sama osoba, a pomagający tylko trzyma albo daje opór. */
export const active = (m: Motion): boolean => !!m.hands?.some((x) => !x.own) && m.rusza !== 'ty' && (m.rusza === 'osoba' || !!m.person || m.id.startsWith('staw:') || (m.cues ?? []).some((c) => /Osoba/.test(c.text)));
