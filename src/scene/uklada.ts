import * as THREE from 'three';
import { TOP } from './room';
import type { Fit, Hand } from './hands';
import { Field } from './pole';
import type { Rigged } from './rigged';

/** Ugięcie skóry pod dłonią: środek, kierunek, promień i głębokość, tak samo jak w cieniowaniu skóry. */
export interface Dent { at: THREE.Vector3; d: THREE.Vector3; r: number; deep: number }
export type Skin = (x: number, y: number, z: number) => number;
export const mix = (a: Fit, b: Fit, t: number): Fit => { const n = (k: 'k' | 'wrist' | 'twist' | 'pitch' | 'roll' | 'lift') => a[k] + (b[k] - a[k]) * t; return { k: n('k'), wrist: n('wrist'), twist: n('twist'), pitch: n('pitch'), roll: n('roll'), lift: n('lift'), close: a.close.map((x, i) => x + (b.close[i]! - x) * t) }; };

/** Pilnuje, żeby dłonie leżały na ciele i na stole, a nie w nich. Każde ułożenie liczy raz i pamięta. */
export class Settler {
  private fields: { key: string; c: THREE.Vector3; f: Field }[] = []; private fits = new WeakMap<object, Map<string, Fit>>(); private eased = new Map<Hand, { key: unknown; now: Fit }>();
  /** Ile nowych ułożeń wolno policzyć w tej klatce: na telefonie jedno liczenie na klatkę, żeby obraz się nie zacinał. */
  budget = Infinity;
  /** `seat`: jak ciało leży na stole (układ ciała w pokoju, już po położeniu się) albo null, gdy stołu pod nim nie ma. */
  constructor(private rig: Rigged, private seat: () => THREE.Matrix4 | null) {}
  /** Pole wokół miejsca. `off`: czyja ręka się nie liczy, bo to ona pracuje. `rest`: ciało wyprostowane, a nie w chwili ruchu. */
  field(key: string, c: THREE.Vector3, off?: 'R' | 'L', rest = false): Field {
    const id = `${key}|${off ?? ''}`, had = this.fields.find((x) => x.key === id && x.c.distanceTo(c) < 0.035); if (had) return had.f; const s = this.rig.shell(off, rest), f = new Field(s.pos, s.nor, c, 0.3, 0.01, s.skip); this.fields.unshift({ key: id, c: c.clone(), f }); this.fields.length = Math.min(8, this.fields.length); return f;
  }
  /** Odległość od skóry ugiętej pod dłońmi albo od blatu, zależnie od tego, co bliżej. */
  skin(f: Field, dents: Dent[]): Skin {
    const m = this.seat()?.elements; return (x, y, z) => {
      let s = f.at(x, y, z); for (const e of dents) { const a = x - e.at.x, b = y - e.at.y, c = z - e.at.z, q = (a * a + b * b + c * c) / (e.r * e.r); if (q < 6) s += e.deep * Math.exp(-q); }
      if (m) { const X = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!, Z = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!; if (Math.abs(X) < 0.36 && Z > -0.56 && Z < 0.66) s = Math.min(s, m[1]! * x + m[5]! * y + m[9]! * z + m[13]! - TOP); } return s; };
  }
  /** Skóra wokół pracującej dłoni: pole sięga od palców po łokieć. */
  around(key: string, at: THREE.Vector3, d: THREE.Vector3, from: THREE.Vector3, dents: Dent[], off?: 'R' | 'L', rest = false): Skin {
    const g = from.clone().addScaledVector(d, -from.dot(d)); if (g.lengthSq() > 1e-6) g.normalize(); return this.skin(this.field(key, at.clone().addScaledVector(g, 0.13).addScaledVector(d, -0.09), off, rest), dents);
  }
  private book(owner: object): Map<string, Fit> { let l = this.fits.get(owner); if (!l) this.fits.set(owner, (l = new Map())); return l; }
  /**
   * Ułożenie w jednej z `n` policzonych chwil (`y` od 0 do n, `loop`: po ostatniej jest pierwsza), z płynnym przejściem między sąsiednimi.
   * Czego jeszcze nie ma, dolicza po kawałku, a do tego czasu bierze najbliższe gotowe.
   */
  among(owner: object, id: string, n: number, y: number, loop: boolean, make: (i: number, near?: Fit) => Fit): Fit {
    const l = this.book(owner), key = (i: number) => `${id}|${i}`, last = loop ? n : n - 1, wrap = (i: number) => (loop ? ((i % n) + n) % n : Math.max(0, Math.min(last, i))); const by = (i: number): Fit | undefined => { for (let d = 1; d < n; d++) { const f = l.get(key(wrap(i - d))) ?? l.get(key(wrap(i + d))); if (f) return f; } return undefined; };   // sąsiednie ułożenie: następne ma być do niego podobne, żeby dłoń nie przeskakiwała
    const at = (i: number, must: boolean): Fit | null => { const k = key(wrap(i)); let f = l.get(k); if (!f && (must || this.budget > 0)) { this.budget--; f = make(wrap(i), by(wrap(i))); l.set(k, f); } return f ?? null; };
    const a = Math.floor(y), t = y - a; if (n < 2) return at(0, true)!; let p = at(a, false), q = t > 1e-4 ? at(a + 1, false) : p; if (this.budget > 0) for (let i = 1; i < n; i++) if (!l.has(key(wrap(a + i)))) { at(a + i, false); break; }
    if (!p && !q) for (let i = 1; i < n && !p; i++) p = l.get(key(wrap(a - i))) ?? l.get(key(wrap(a + i))) ?? null; p ??= q ?? at(a, true)!; q ??= p; return mix(p, q, t);
  }
  /** Przejście do nowego ułożenia bez skoku. Przy zmianie `key` (inny ruch, inne miejsce) dłoń od razu staje jak trzeba. */
  ease(h: Hand, key: unknown, f: Fit, dt: number): Fit { const had = this.eased.get(h); const now = !had || had.key !== key || had.now.close.length !== f.close.length || dt <= 0 ? f : mix(had.now, f, Math.min(1, dt * 7)); this.eased.set(h, { key, now }); return now; }
}
