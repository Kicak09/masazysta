import type { Vector3 } from 'three';
/** Najbliższy punkt łamanej i odległość do niego. */
export function nearLine(line: Vector3[], p: Vector3): { at: Vector3; d: number } {
  let at = line[0]!.clone(), d = at.distanceTo(p); for (let i = 0; i + 1 < line.length; i++) { const a = line[i]!, v = line[i + 1]!.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(v) / Math.max(1e-9, v.lengthSq()))), q = a.clone().addScaledVector(v, t), e = q.distanceTo(p); if (e < d) { d = e; at = q; } } return { at, d };
}
