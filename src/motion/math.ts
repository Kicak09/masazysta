/** Mała algebra bez three.js, żeby ruch dało się liczyć także w głównej paczce i w testach. */
export type V3 = [number, number, number];
export type Q4 = [number, number, number, number];           // x, y, z, w
export const RAD = Math.PI / 180;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => { const l = len(a) || 1; return mul(a, 1 / l); };
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
/** Gładkie przejście 0–1 między a i b. */
export const ramp = (x: number, a: number, b: number): number => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const ID: Q4 = [0, 0, 0, 1];
/** Obrót o kąt w stopniach. */
export const rot = (x: number, y: number, z: number, deg: number): Q4 => { const h = (deg * RAD) / 2, s = Math.sin(h); return [x * s, y * s, z * s, Math.cos(h)]; };
export const rx = (d: number): Q4 => rot(1, 0, 0, d);
export const ry = (d: number): Q4 => rot(0, 1, 0, d);
export const rz = (d: number): Q4 => rot(0, 0, 1, d);
export const qm = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qs = (...q: Q4[]): Q4 => q.reduce(qm, ID);
export const inv = (q: Q4): Q4 => [-q[0], -q[1], -q[2], q[3]];
export const turn = (q: Q4, v: V3): V3 => { const u: V3 = [q[0], q[1], q[2]], c = cross(u, v), t = mul(c, 2), d = cross(u, t); return [v[0] + q[3] * t[0] + d[0], v[1] + q[3] * t[1] + d[1], v[2] + q[3] * t[2] + d[2]]; };
export const slerp = (a: Q4, b: Q4, k: number): Q4 => {
  let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (c < 0) { c = -c; s = -1; } const t = Math.acos(clamp(c, -1, 1)), n = Math.sin(t); const p = n < 1e-5 ? 1 - k : Math.sin((1 - k) * t) / n, q = (n < 1e-5 ? k : Math.sin(k * t) / n) * s;
  const r: Q4 = [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q, a[3] * p + b[3] * q], l = Math.hypot(...r); return [r[0] / l, r[1] / l, r[2] / l, r[3] / l];
};
/** Najkrótszy obrót, który przekłada kierunek a na b. */
export const between = (a: V3, b: V3): Q4 => { const u = unit(a), v = unit(b), d = dot(u, v); if (d < -0.9999) { const p = Math.abs(u[0]) < 0.8 ? unit(cross(u, [1, 0, 0])) : unit(cross(u, [0, 1, 0])); return [p[0], p[1], p[2], 0]; } const c = cross(u, v), q: Q4 = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
/** Rozkład na obroty Rx(a)·Rz(b)·Ry(c), w stopniach. */
export const euler = (q: Q4): V3 => {
  const [x, y, z, w] = q; const m01 = 2 * (x * y - w * z), m11 = 1 - 2 * (x * x + z * z), m21 = 2 * (y * z + w * x), m00 = 1 - 2 * (y * y + z * z), m02 = 2 * (x * z + w * y);
  return [Math.atan2(m21, m11) / RAD, Math.asin(clamp(-m01, -1, 1)) / RAD, Math.atan2(m02, m00) / RAD];
};
/** Krzywa przez punkty (czas, wartość, opcjonalnie nachylenie), bez przestrzeliwania między nimi. */
export function curve(keys: [number, number, number?][]): (t: number) => number {
  const n = keys.length, s = keys.map((k, i) => (i < n - 1 ? (keys[i + 1]![1] - k[1]) / (keys[i + 1]![0] - k[0]) : 0)); const m = keys.map((k, i) => { if (k[2] !== undefined) return k[2]; if (!i) return s[0]!; if (i === n - 1) return s[n - 2]!; const a = s[i - 1]!, b = s[i]!; if (a * b <= 0) return 0; const h0 = keys[i]![0] - keys[i - 1]![0], h1 = keys[i + 1]![0] - keys[i]![0]; return (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b); });
  return (t) => { if (t <= keys[0]![0]) return keys[0]![1]; if (t >= keys[n - 1]![0]) return keys[n - 1]![1]; let i = 0; while (t > keys[i + 1]![0]) i++; const h = keys[i + 1]![0] - keys[i]![0], k = (t - keys[i]![0]) / h, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * keys[i]![1] + (k3 - 2 * k2 + k) * h * m[i]! + (3 * k2 - 2 * k3) * keys[i + 1]![1] + (k3 - k2) * h * m[i + 1]!; };
}
