import * as THREE from 'three';
import type { BodyData } from './body';

/** Koc na leżącym ciele: siatka opuszczona na skórę, wygładzona jak materiał. `up` = 1 przód do góry, −1 plecy do góry. Zakres w metrach od podłogi stojącego ciała. */
export function blanket(body: BodyData, up: 1 | -1, lo: number, hi: number, press?: (m: THREE.MeshStandardMaterial) => void): THREE.Mesh {
  const W = 0.37, N = 75, M = Math.round((hi - lo) / 0.012) + 1, dx = (2 * W) / (N - 1), dy = (hi - lo) / (M - 1), { pos } = body.skin; const base = new Float32Array(N * M).fill(-9); let floor = 9;
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i]!, y = pos[i + 1]!, h = pos[i + 2]! * up; if (y > 0.12 && y < 1.3) floor = Math.min(floor, h); if (y < lo - 0.02 || y > hi + 0.02 || (y > 0.56 && Math.abs(x) > 0.2)) continue; const a = Math.round((x + W) / dx), b = Math.round((y - lo) / dy); for (let v = Math.max(0, b - 1); v <= Math.min(M - 1, b + 1); v++) for (let u = Math.max(0, a - 1); u <= Math.min(N - 1, a + 1); u++) base[v * N + u] = Math.max(base[v * N + u]!, h + 0.01); }
  floor += 0.004; let h = base.map((x) => Math.max(x, floor)); const wide = (v: number) => (lo + v * dy > 0.56 ? 0.235 : W);
  for (let n = 0; n < 90; n++) { const q = h.slice(); for (let v = 0; v < M; v++) for (let u = 1; u < N - 1; u++) { const i = v * N + u, s = (h[i - 1]! + h[i + 1]! + h[v ? i - N : i]! + h[v < M - 1 ? i + N : i]!) / 4; q[i] = Math.max(base[i]!, floor, s - 0.0011); } h = q; }
  const at = new Float32Array(N * M * 3), uv = new Float32Array(N * M * 2), idx: number[] = [];
  for (let v = 0; v < M; v++) for (let u = 0; u < N; u++) { const i = v * N + u, w = wide(v), x0 = -W + u * dx, x = Math.max(-w, Math.min(w, x0)); const c = Math.round((x + W) / dx); at.set([x, lo + v * dy, (h[v * N + c]! + (Math.abs(x0) > w ? 0 : 0.0018 * Math.sin(x * 70 + v * 0.21) * Math.sin(v * 0.13))) * up], i * 3); uv.set([u / N, v / M], i * 2); if (u < N - 1 && v < M - 1 && Math.abs(x0 + dx / 2) < w) { const a = i, b = i + 1, d = i + N, e = i + N + 1; if (up > 0) idx.push(a, b, e, a, e, d); else idx.push(a, e, b, a, d, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const c = cv.getContext('2d')!; c.fillStyle = '#cfc3a8'; c.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 2) { c.fillStyle = `rgba(90,74,48,${0.05 + 0.05 * ((y / 2) % 2)})`; c.fillRect(0, y, 64, 1); } c.fillStyle = '#6f958c'; for (const y of [18, 34, 60]) c.fillRect(0, y, 64, y === 34 ? 14 : 5);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.96, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; press?.(m.material as THREE.MeshStandardMaterial); return m;
}
