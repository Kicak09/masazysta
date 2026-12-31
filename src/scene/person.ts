import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), RAD = Math.PI / 180;
/** Ramię od barku do łokcia i od łokcia do nadgarstka. */
const ARM = 0.28;
export type Legs = 'stoi' | 'kleczy' | 'siedzi';
export interface Reach { side: 'R' | 'L'; elbow: THREE.Vector3; wrist: THREE.Vector3 }
export interface Stance { hips: THREE.Vector3; face: THREE.Vector3; lean: number; legs: Legs }
/** Gdzie wolno stanąć: przy stole do masażu, przy macie albo przy krześle. */
export type Place = 'stol' | 'mata' | 'krzeslo' | 'glowa';

const axes = (s: Stance) => { const f = s.face.clone().normalize(), side = UP.clone().cross(f), up = UP.clone().applyAxisAngle(side, s.lean * RAD); return { f, side, up }; };
/** Prawy bark osoby patrzącej w stronę `face` leży po stronie minus `side`. */
const shoulder = (s: Stance, hand: 'R' | 'L') => { const { side, up } = axes(s); return s.hips.clone().addScaledVector(up, 0.45).addScaledVector(side, hand === 'R' ? -0.185 : 0.185); };

/** Szuka miejsca, z którego oba łokcie wypadają na długość ramienia od barków, bez skręcania się i bez wchodzenia na stół. */
export function stance(arms: Reach[], place: Place, floor: number, body: [THREE.Vector3, number][] = [], sit: boolean | 'kleczy' = false): Stance {
  const e = arms.reduce((s, a) => s.add(a.elbow), V()).divideScalar(arms.length), w = arms.reduce((s, a) => s.add(a.wrist), V()).divideScalar(arms.length); let best: Stance | null = null, low = 1e9;
  const box = place === 'glowa' ? { x: 0.37, z0: -1.04, z1: 0.93 } : place === 'stol' ? { x: 0.37, z0: -0.99, z1: 0.93 } : place === 'mata' ? { x: 0.3, z0: -0.95, z1: 0.95 } : { x: 0.52, z0: -0.42, z1: 0.82 }; const kinds: [Legs, number[]][] = sit === 'kleczy' ? [['kleczy', [0.4, 0.5, 0.6]]] : place === 'mata' ? [['kleczy', [0.3, 0.4, 0.5]]] : place === 'glowa' || sit ? [['siedzi', [0.5, 0.58]]] : [['stoi', [0.74, 0.82, 0.9]], ['siedzi', [0.5, 0.58]]];
  const ring: { at: (t: number, o: number) => THREE.Vector3; f: THREE.Vector3; c: number }[] = [1, -1].map((s) => ({ at: (t: number, o: number) => V(s * (box.x + o), 0, t), f: V(-s, 0, 0), c: e.z })); ring.push({ at: (t, o) => V(t, 0, box.z0 - o), f: V(0, 0, 1), c: e.x }, { at: (t, o) => V(t, 0, box.z1 + o), f: V(0, 0, -1), c: e.x });
  if (place === 'glowa') ring.splice(0, 4, ring[2]!);   // za głową osoby
  for (const r of ring) for (const [legs, hs] of kinds) for (const h of hs) for (const o of [0.14, 0.24, 0.36]) for (let t = -0.36; t <= 0.37; t += 0.12) for (const yaw of [-35, 0, 35]) for (const lean of [0, 12, 24, 36, 48]) {
    const s: Stance = { hips: r.at(r.c + t, legs === 'siedzi' ? o + 0.12 : o).setY(floor + h), face: r.f.clone().applyAxisAngle(UP, yaw * RAD), lean, legs }, { f } = axes(s); let c = (lean / 48) ** 2 * (legs === 'siedzi' ? 1.6 : 0.5) + (yaw / 35) ** 2 * 0.12 + (hs.at(-1)! - h) ** 2 * 4 + (legs === 'siedzi' ? 0.3 : 0);
    for (const a of arms) { const b = shoulder(s, a.side), d = a.elbow.clone().sub(b), l = d.length(); c += (l - ARM) ** 2 * 45 + Math.max(0, a.elbow.y - b.y + 0.05) ** 2 * 30 + Math.max(0, -d.dot(f) - 0.04) ** 2 * 30; }
    const look = w.clone().sub(s.hips).setY(0).normalize().dot(f); c += (1 - look) * 0.8; const chest = s.hips.clone().addScaledVector(axes(s).up, 0.33); if (Math.abs(chest.x) < box.x - 0.05 && chest.z > box.z0 && chest.z < box.z1 && chest.y < floor + (place === 'mata' || (sit === 'kleczy' && floor > 0) ? 0.45 : 1.02)) c += 2;
    if (c < low && body.length) { const { up } = axes(s); for (const [h, r] of [[0.7, 0.12], [0.55, 0.09], [0.36, 0.17], [0.16, 0.14], [0, 0.15]] as const) { const p = s.hips.clone().addScaledVector(up, h); for (const [q, w] of body) c += Math.max(0, r + w + 0.02 - p.distanceTo(q)) ** 2 * 160; } }
    if (c < low) { low = c; best = s; }
  }
  return best!;
}

/** Najdłuższe ramię, jakiego wymaga to miejsce: ponad pół metra wygląda jak z gumy. */
/** To samo, gdy stół albo mata leży wzdłuż osi X: liczy w obróconym układzie i obraca wynik z powrotem. */
export function stanceAlongX(arms: Reach[], place: Place, floor: number, body: [THREE.Vector3, number][] = []): Stance {
  const t = (v: THREE.Vector3) => v.clone().applyAxisAngle(UP, Math.PI / 2), s = stance(arms.map((a) => ({ side: a.side, elbow: t(a.elbow), wrist: t(a.wrist) })), place, floor, body.map(([p, r]) => [t(p), r])); s.hips.applyAxisAngle(UP, -Math.PI / 2); s.face.applyAxisAngle(UP, -Math.PI / 2); return s;
}
export const stretch = (s: Stance, arms: Reach[]): number => Math.max(0, ...arms.map((a) => a.elbow.distanceTo(shoulder(s, a.side))));

/** Prosta, jasna sylwetka osoby, która pracuje rękami. Dłonie to te same modele co z bliska, sylwetka dochodzi do łokci. */
export class Person {
  readonly group = new THREE.Group(); private mat = new THREE.MeshStandardMaterial({ color: '#dbe6e2', roughness: 0.9, alphaHash: true }); private trunk = new THREE.Group(); private legs = new THREE.Group(); private arms: { side: 'R' | 'L'; upper: THREE.Mesh; fore: THREE.Mesh; el: THREE.Mesh; palm: THREE.Mesh }[] = [];
  pose: Stance | null = null;
  constructor() {
    this.group.add(this.trunk, this.legs); this.group.visible = false; const t = this.trunk;
    this.ball(t, V(), 0.15, [1.05, 0.8, 0.72]); this.ball(t, V(0, 0.33), 0.17, [1.05, 1.25, 0.68]); this.ball(t, V(0, 0.16), 0.135, [1, 1.2, 0.72]); this.put(this.tube(t, 0.052, 0.05), V(0, 0.46), V(0, 0.6)); this.ball(t, V(0, 0.7, 0.015), 0.1, [0.86, 1.18, 1]); for (const s of [-1, 1]) this.ball(t, V(0.185 * s, 0.45), 0.062);
    for (const side of ['R', 'L'] as const) this.arms.push({ side, upper: this.tube(this.group, 0.05, 0.042), fore: this.tube(this.group, 0.042, 0.032), el: this.ball(this.group, V(), 0.043), palm: this.ball(this.group, V(), 0.042, [0.7, 1.25, 1]) });
  }
  private tube(on: THREE.Object3D, r0: number, r1: number) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 20), this.mat); c.castShadow = c.receiveShadow = true; on.add(c); return c; }
  private ball(on: THREE.Object3D, at: THREE.Vector3, r: number, s?: [number, number, number]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), this.mat); c.castShadow = c.receiveShadow = true; c.position.copy(at); if (s) c.scale.set(...s); on.add(c); return c; }
  private put(o: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) { const d = b.clone().sub(a), l = d.length() || 1e-4; o.position.copy(a).addScaledVector(d, 0.5); o.scale.y = l; o.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); }
  /** Środek głowy sylwetki. */
  head(): THREE.Vector3 { this.group.updateMatrixWorld(true); return this.trunk.localToWorld(V(0, 0.72, 0.015)); }
  stand(s: Stance | null, floor: number): void {
    this.pose = s; this.legs.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.legs.clear(); if (!s) { this.group.visible = false; return; }
    const { f, side, up } = axes(s); this.trunk.position.copy(s.hips); this.trunk.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, side.clone().cross(up)));
    for (const k of [-1, 1]) {
      const h = s.hips.clone().addScaledVector(side, 0.09 * k).addScaledVector(up, -0.04), fl = floor + 0.06, top = h.y - fl; let kn: THREE.Vector3, an: THREE.Vector3;
      if (s.legs === 'kleczy') { kn = V(h.x, fl, h.z).addScaledVector(f, Math.sqrt(Math.max(0.0004, 0.42 * 0.42 - Math.min(0.41, top) ** 2))).addScaledVector(side, 0.04 * k); an = kn.clone().addScaledVector(f, -0.4); } else if (s.legs === 'siedzi') { kn = V(h.x, floor + 0.47, h.z).addScaledVector(f, 0.36).addScaledVector(side, 0.12 * k); an = V(kn.x, fl, kn.z).addScaledVector(f, -0.06); } else { kn = V(h.x, fl + top * 0.5, h.z).addScaledVector(f, Math.sqrt(Math.max(0.0004, 0.42 * 0.42 - (top * 0.5) ** 2)) * 0.8).addScaledVector(side, 0.05 * k); an = V(h.x, fl, h.z).addScaledVector(f, k > 0 ? 0.1 : -0.16).addScaledVector(side, 0.06 * k); }
      this.put(this.tube(this.legs, 0.078, 0.052), h, kn); this.ball(this.legs, kn, 0.053); this.put(this.tube(this.legs, 0.05, 0.034), kn, an); const ft = this.ball(this.legs, an.clone().addScaledVector(f, s.legs === 'kleczy' ? -0.04 : 0.06), 0.05, [0.8, 0.7, 1.7]); ft.quaternion.copy(this.trunk.quaternion); if (s.legs !== 'kleczy') ft.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, UP, f));
    }
    if (s.legs === 'siedzi') { const y = s.hips.y - 0.1; const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 32), this.mat), post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.2, y - floor - 0.03, 20), this.mat); seat.position.set(s.hips.x, y - 0.03, s.hips.z); post.position.set(s.hips.x, floor + (y - floor - 0.03) / 2, s.hips.z); seat.castShadow = post.castShadow = true; this.legs.add(seat, post); }
  }
  /** Ręce idą za dłońmi, tułów przesuwa się razem z nimi wzdłuż stołu. */
  hold(arms: Reach[], k: number, slide = V()): void {
    const s = this.pose; this.group.visible = !!s && k > 0.02 && arms.length > 0; this.mat.opacity = k; if (!s || !this.group.visible) return; this.legs.position.copy(slide); this.trunk.position.copy(s.hips).add(slide);
    for (const a of this.arms) { const r = arms.find((x) => x.side === a.side), b = shoulder(s, a.side).add(slide); if (r) { this.put(a.upper, b, r.elbow); this.put(a.fore, r.elbow, r.elbow.clone().lerp(r.wrist, 0.5)); a.el.position.copy(r.elbow); a.palm.visible = false; } else { const { f, side } = axes(s), e = b.clone().addScaledVector(UP, -0.26).addScaledVector(side, a.side === 'R' ? -0.05 : 0.05).addScaledVector(f, 0.02), w = e.clone().addScaledVector(UP, -0.17).addScaledVector(f, 0.17); this.put(a.upper, b, e); this.put(a.fore, e, w); a.el.position.copy(e); a.palm.visible = true; a.palm.position.copy(w).addScaledVector(UP, -0.03).addScaledVector(f, 0.03); } }
  }
}
