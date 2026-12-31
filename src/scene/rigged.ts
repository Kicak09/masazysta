import * as THREE from 'three';
import { influence, J, JOINTS, matrices, RIGID, solve, top4, type JointId, type Pose, type Solved } from '../motion/rig';
import { depthMaterial, type Uniforms } from './materials';
import { base, type BodyData, type Chunk } from './body';

/** Podpina szkielet pod siatki ciała. Udziały stawów liczą się raz, przy pierwszym ruchu, osobno dla każdej warstwy. */
export class Rigged {
  on = false; now: Solved | null = null; private depth: THREE.MeshDepthMaterial; private done = new Set<THREE.Mesh>(); private f = new Float32Array(JOINTS.length);
  constructor(private body: BodyData, private u: Uniforms, private meshes: { mesh: THREE.Mesh; chunk: Chunk }[]) { this.depth = depthMaterial(u); }
  private weigh(mesh: THREE.Mesh, c: Chunk): void {
    if (this.done.has(mesh)) return; this.done.add(mesh); const g = mesh.geometry; if (g.getAttribute('aJ')) return; const n = c.pos.length / 3, idx = new Uint8Array(n * 4), w = new Uint8Array(n * 4), f = this.f;
    for (const p of this.body.parts) {
      if (c.part[p.v0] === undefined || this.chunkOf(p.kind) !== c) continue; const id = base(p.id), side = p.id.slice(-2), r = p.kind === 'bone' ? this.rigid(id, side) : null;
      for (let i = p.v0; i < p.v0 + p.v; i++) {
        if (r !== null) { idx[i * 4] = r; w[i * 4] = 255; continue; } let x = c.pos[i * 3]!; if (side === '.R') x = Math.min(x, -1e-4); else if (side === '.L') x = Math.max(x, 1e-4);
        const y = c.pos[i * 3 + 1]!, z = c.pos[i * 3 + 2]!; if (id === 'stopa' && p.kind === 'bone') { f.fill(0); f[J[`${z > 0.182 ? 'palce-stopy' : 'stopa'}${side}` as JointId]] = 1; } else if (id === 'dlon' && p.kind === 'bone') { f.fill(0); f[J[`${y < 0.735 ? 'palce' : 'dlon'}${side}` as JointId]] = 1; } else influence(x, y, z, f, c.arm ? c.arm[i] : -1); top4(f, idx, w, i * 4);
      }
    }
    g.setAttribute('aJ', new THREE.BufferAttribute(idx, 4)); g.setAttribute('aW', new THREE.BufferAttribute(w, 4, true));
  }
  private chunkOf(k: string): Chunk { const b = this.body; return k === 'skin' ? b.skin : k === 'muscle' ? b.muscle : k === 'bone' ? b.bone : b.vessel; }
  private rigid(id: string, side: string): number | null { const r = RIGID[id]; if (!r) return null; return J[(['.R', '.L'].includes(side) && !['miednica', 'glowa', 'klatka'].includes(r) ? r + side : r) as JointId]; }
  set(pose: Pose | null): void {
    const on = !!pose; if (pose) { this.now = solve(pose); matrices(this.now, this.u.uB.value); for (const { mesh, chunk } of this.meshes) if (mesh.visible) this.weigh(mesh, chunk); } else this.now = null;
    for (const { mesh, chunk } of this.meshes) { if (chunk.patch) mesh.geometry.setDrawRange(0, chunk.idx.length + chunk.patch.length); const m = mesh.material as THREE.MeshStandardMaterial, want = on && !!mesh.geometry.getAttribute('aJ'); if (!!m.defines?.RIG !== want && (want || m.defines?.RIG)) { m.defines ??= {}; if (want) m.defines.RIG = '1'; else delete m.defines.RIG; m.needsUpdate = true; } if (want) mesh.customDepthMaterial = this.depth; else delete (mesh as { customDepthMaterial?: THREE.Material }).customDepthMaterial; }
    this.on = on;
  }
  /** Cała skóra po ułożeniu, policzona na procesorze: do sprawdzania, co widzi kamera. */
  skin(): Float32Array {
    const { mesh, chunk } = this.meshes[0]!; if (!this.now) return chunk.pos; this.weigh(mesh, chunk); const J = mesh.geometry.getAttribute('aJ').array, W = mesh.geometry.getAttribute('aW').array, m = this.u.uB.value, p = chunk.pos, o = new Float32Array(p.length);
    for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3]!, y = p[i * 3 + 1]!, z = p[i * 3 + 2]!; for (let e = 0; e < 4; e++) { const w = W[i * 4 + e]! / 255; if (!w) continue; const k = J[i * 4 + e]! * 12; for (let r = 0; r < 3; r++) o[i * 3 + r] = o[i * 3 + r]! + w * (m[k + r * 4]! * x + m[k + r * 4 + 1]! * y + m[k + r * 4 + 2]! * z + m[k + r * 4 + 3]!); } } return o;
  }
  /** Punkt na ciele (ze stania) po ułożeniu. `part`: punkt należy do tej kości, więc jedzie z nią, a nie ze skórą nad nią. */
  carry(v: THREE.Vector3, part?: string): THREE.Vector3 {
    if (!this.now) return v.clone(); const r = part ? this.rigid(base(part), part.slice(-2)) : null; if (r === null) influence(v.x, v.y, v.z, this.f); else { this.f.fill(0); this.f[r] = 1; } const m = this.u.uB.value, o = new THREE.Vector3(); let s = 0; this.f.forEach((w, j) => { if (w <= 0) return; s += w; const k = j * 12; o.x += w * (m[k]! * v.x + m[k + 1]! * v.y + m[k + 2]! * v.z + m[k + 3]!); o.y += w * (m[k + 4]! * v.x + m[k + 5]! * v.y + m[k + 6]! * v.z + m[k + 7]!); o.z += w * (m[k + 8]! * v.x + m[k + 9]! * v.y + m[k + 10]! * v.z + m[k + 11]!); }); return s ? o.divideScalar(s) : v.clone();
  }
}
