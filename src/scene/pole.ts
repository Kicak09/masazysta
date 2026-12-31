/**
 * Pole odległości od skóry w kostce wokół dłoni: dodatnie na zewnątrz, ujemne w środku ciała.
 * Powstaje z wierzchołków ułożonego ciała, więc działa tak samo na stole, na boku i w ruchu.
 */
export class Field {
  private g: Float32Array; private n: number; private ox: number; private oy: number; private oz: number;
  constructor(pos: ArrayLike<number>, nor: ArrayLike<number>, c: { x: number; y: number; z: number }, half: number, readonly h = 0.01, skip?: (i: number) => boolean) {
    const n = (this.n = Math.ceil((2 * half) / h) + 1), ox = (this.ox = c.x - half), oy = (this.oy = c.y - half), oz = (this.oz = c.z - half); const N = n * n * n, g = (this.g = new Float32Array(N).fill(NaN)), near = new Float32Array(N).fill(9); const R = 2, rr = (R + 0.6) * h, pad = R * h;
    for (let v = 0; v < pos.length / 3; v++) {
      const x = pos[v * 3]! - ox, y = pos[v * 3 + 1]! - oy, z = pos[v * 3 + 2]! - oz; if (x < -pad || y < -pad || z < -pad || x > 2 * half + pad || y > 2 * half + pad || z > 2 * half + pad || skip?.(v)) continue;
      const a = nor[v * 3]!, b = nor[v * 3 + 1]!, e = nor[v * 3 + 2]!, ci = Math.round(x / h), cj = Math.round(y / h), ck = Math.round(z / h);
      for (let i = Math.max(0, ci - R); i <= Math.min(n - 1, ci + R); i++) for (let j = Math.max(0, cj - R); j <= Math.min(n - 1, cj + R); j++) for (let k = Math.max(0, ck - R); k <= Math.min(n - 1, ck + R); k++) {
        const dx = i * h - x, dy = j * h - y, dz = k * h - z, d2 = dx * dx + dy * dy + dz * dz, q = (i * n + j) * n + k; if (d2 >= near[q]! || d2 > rr * rr) continue; near[q] = d2; const s = dx * a + dy * b + dz * e, side = Math.sqrt(Math.max(0, d2 - s * s)), out = Math.max(0, side - 0.006); g[q] = (s < 0 ? -1 : 1) * Math.sqrt(s * s + out * out);
      }
    }
    // Reszta kostki: odległość narasta od najbliższej znanej komórki i zachowuje jej stronę.
    const queue = new Int32Array(N); let head = 0, tail = 0; for (let q = 0; q < N; q++) if (g[q] === g[q]) queue[tail++] = q; if (!tail) { g.fill(1); return; }
    while (head < tail) { const q = queue[head++]!, v = g[q]!, w = v + (v < 0 ? -h : h), k = q % n, j = ((q - k) / n) % n, i = (q - k - j * n) / (n * n); const put = (p: number) => { if (g[p] !== g[p]) { g[p] = w; queue[tail++] = p; } }; if (i) put(q - n * n); if (i < n - 1) put(q + n * n); if (j) put(q - n); if (j < n - 1) put(q + n); if (k) put(q - 1); if (k < n - 1) put(q + 1); }
  }
  /** Poza kostką: na pewno na zewnątrz. */
  at(x: number, y: number, z: number): number {
    const { g, n, h } = this, a = (x - this.ox) / h, b = (y - this.oy) / h, c = (z - this.oz) / h; if (a < 0 || b < 0 || c < 0 || a >= n - 1 || b >= n - 1 || c >= n - 1) return 1; const i = Math.floor(a), j = Math.floor(b), k = Math.floor(c), u = a - i, v = b - j, w = c - k, q = (i * n + j) * n + k, m = n * n;
    const l = (s: number, t: number, f: number) => s + (t - s) * f; return l(l(l(g[q]!, g[q + 1]!, w), l(g[q + n]!, g[q + n + 1]!, w), v), l(l(g[q + m]!, g[q + m + 1]!, w), l(g[q + m + n]!, g[q + m + n + 1]!, w), v), u);
  }
}
