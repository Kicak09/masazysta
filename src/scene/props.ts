import * as THREE from 'three';
import type { Anchor, Prop } from '../motion/types';
import type { V3 } from '../motion/math';
import type { BodyData } from './body';
import type { Rigged } from './rigged';
import { Shoe } from './shoe';

const mat = (color: string, roughness = 0.8, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const soft = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0.02) => { const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2, false); s.absarc(-a, b, r, Math.PI / 2, Math.PI, false); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5, false); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2, false); const e = Math.min(h * 0.3, 0.012), g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + e, 0); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const FLOOR = -0.0135;                                       // wysokość podeszwy w układzie ciała
type Carry = (v: THREE.Vector3) => THREE.Vector3; type Phase = (s: 'L' | 'R') => { stance: boolean; k: number };
const isAnchor = (a: Anchor | V3): a is Anchor => !Array.isArray(a);

/** Sprzęt do ćwiczeń. Siedzi w tym samym układzie co ciało, więc stopa i podłoże zawsze się zgadzają. */
export class Props {
  readonly group = new THREE.Group(); private live: ((c: Carry, ph?: Phase) => void)[] = []; private belt: THREE.Texture | null = null; private key: Prop[] | undefined; private shoes: Shoe[] = [];
  constructor(private body: BodyData, private rig: Rigged) {}
  set(list: Prop[] | undefined): void {
    if (list === this.key) return; this.key = list; this.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.dispose(); } }); this.group.clear(); this.live = []; this.shoes = []; this.belt = null; for (const p of list ?? []) this.add(p);
  }
  private line(color: string, r = 0.0055): THREE.Mesh { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.92, depthTest: false })); o.renderOrder = 6; this.group.add(o); return o; }
  private span(o: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void { const d = b.clone().sub(a), l = d.length() || 1e-6; o.position.copy(a).addScaledVector(d, 0.5); o.scale.y = l; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l)); }
  private add(p: Prop): void {
    const g = this.group;
    if (p.kind === 'pion') { const o = this.line(p.color ?? '#0f766e'), v = new THREE.Vector3(...p.at.on); this.live.push((c) => { const a = c(v), b = a.clone(); b.y = FLOOR; this.span(o, a, b); }); return; }
    if (p.kind === 'laczy') { const o = this.line(p.color ?? '#0f766e', 0.0065), a = new THREE.Vector3(...p.a.on), b = new THREE.Vector3(...p.b.on); this.live.push((c) => { const x = c(a), y = c(b), d = y.clone().sub(x).normalize().multiplyScalar(p.more ?? 0); this.span(o, x.sub(d), y.add(d)); }); return; }
    if (p.kind === 'tor') { const o = this.line(p.color ?? '#0f766e', 0.005); this.span(o, new THREE.Vector3(p.x, FLOOR + 0.002, -0.84), new THREE.Vector3(p.x, FLOOR + 0.002, 0.84)); return; }
    if (p.kind === 'slad' || p.kind === 'fala') {
      const wave = p.kind === 'fala', col = p.kind === 'slad' ? p.color ?? '#0f766e' : '#c2362b', rings = (wave ? [0, 1, 2] : [0]).map(() => { const o = new THREE.Mesh(new THREE.RingGeometry(wave ? 0.93 : 0.72, 1, 48), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); o.rotation.x = -Math.PI / 2; o.renderOrder = 5; g.add(o); return o; }); const s = p.side === 'R' ? -1 : 1, at = new THREE.Vector3(s * 0.09, FLOOR, 0.02); let hit = new THREE.Vector3(0, FLOOR, 0.3);
      this.live.push((c, ph) => { const st = ph?.(p.side); if (!st) return; if (st.stance && st.k < 0.1) { hit = c(at); hit.y = FLOOR + 0.004; } const age = st.stance ? st.k * 0.35 : 0.35 + st.k * 0.65; rings.forEach((o, i) => { o.position.copy(hit); if (!wave) { o.scale.setScalar(0.05); (o.material as THREE.Material).opacity = 0.95 * (1 - Math.max(0, age - 0.5) * 2); return; } const t = age * 2.2 - i * 0.16; o.visible = t > 0 && t < 1; o.scale.setScalar(0.06 + 0.3 * Math.max(0, t)); (o.material as THREE.Material).opacity = 0.9 * (1 - t); }); }); return;
    }
    if (p.kind === 'bieznia') {
      const t = new THREE.Group(); const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d')!; x.fillStyle = '#3c4644'; x.fillRect(0, 0, 128, 512); for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.05)`; x.fillRect(Math.random() * 128, Math.random() * 512, 2, 2); } x.fillStyle = '#7e8d88'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 128, 128, 7);
      const tex = (this.belt = new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 1.7 / 1.2); tex.anisotropy = 8; const belt = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.7), mat('#ffffff', 0.9, { map: tex })); belt.rotation.x = -Math.PI / 2; belt.position.y = 0.001; belt.receiveShadow = true;
      const rim = mat('#f1f2ee', 0.5), dark = mat('#2c3533', 0.7); t.add(belt, box(0.52, 0.05, 1.72, dark, 0, -0.027, 0), box(0.07, 0.075, 1.84, rim, 0.297, -0.03, 0), box(0.07, 0.075, 1.84, rim, -0.297, -0.03, 0)); for (const z of [-0.88, 0.88]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.52, 20), dark); r.rotation.z = Math.PI / 2; r.position.set(0, -0.031, z); t.add(r); }
      t.position.y = FLOOR; t.rotation.set(((p.slope ?? 0) * Math.PI) / 180, 0, ((p.camber ?? 0) * Math.PI) / 180, 'XYZ'); g.add(t); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) g.add(box(0.05, 0.4, 0.05, dark, sx * 0.297, FLOOR - 0.24, sz * 0.8));
    } else if (p.kind === 'mata') { const w = p.long === 'x' ? 1.85 : 0.72, d = p.long === 'x' ? 0.72 : 1.85; g.add(soft(w, 0.016, d, mat('#5f9488', 0.95), 0, FLOOR + 0.013, p.z ?? 0, 0.03)); }
    else if (p.kind === 'stopien') g.add(soft(p.size[0], p.size[1], p.size[2], mat('#c69c6d', 0.6), p.at[0], p.at[1] + p.size[1] / 2, p.at[2], 0.015));
    else if (p.kind === 'poduszka') g.add(soft(p.size[0], p.size[1], p.size[2], mat(p.color ?? '#dfe9e4', 0.95), p.at[0], p.at[1] + p.size[1] / 2, p.at[2], Math.min(0.04, p.size[2] * 0.3)));
    else if (p.kind === 'sciana') { const w = box(1.5, 2.05, 0.06, mat('#d9dfd6', 0.95), 0, FLOOR + 1.025, p.z); w.castShadow = false; g.add(w, box(1.5, 0.09, 0.075, mat('#f7f6f1', 0.7), 0, FLOOR + 0.045, p.z)); }
    else if (p.kind === 'krzeslo') { const m = mat('#c69c6d', 0.6), s = mat('#5f9488', 0.9); g.add(soft(0.42, 0.05, 0.4, s, 0, 0.4, p.z, 0.03), soft(0.42, 0.34, 0.03, m, 0, 0.72, p.z - 0.2, 0.012)); for (const [x, z, h] of [[-0.18, 0.17, 0.39], [0.18, 0.17, 0.39], [-0.18, -0.2, 0.9], [0.18, -0.2, 0.9]] as const) g.add(box(0.03, h, 0.03, m, x, FLOOR + h / 2, p.z + z)); }
    else if (p.kind === 'buty') { this.shoes = (['R', 'L'] as const).map((s) => new Shoe(this.body, s, p.stack, p.color, p.plate)); g.add(...this.shoes.map((s) => s.group)); }
    else if (p.kind === 'pilka') { const o = new THREE.Mesh(new THREE.SphereGeometry(p.r, 32, 24), mat('#d08a3c', 0.6)); o.castShadow = o.receiveShadow = true; g.add(o); const [a, b] = p.between; this.live.push((c) => { const x = c(new THREE.Vector3(...a.on)), y = c(new THREE.Vector3(...b.on)); o.position.copy(x).lerp(y, 0.5); const d = x.distanceTo(y) / 2; o.scale.set(Math.min(1.02, d / p.r), 1.02, 1.02); }); }
    else if (p.kind === 'hantel') { const o = new THREE.Group(), m = mat('#3b4744', 0.45); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.16, 16), m); o.add(bar); for (const y of [-0.075, 0.075]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.045, 24), m); h.position.y = y; h.castShadow = true; o.add(h); } g.add(o); const a = new THREE.Vector3(...p.at.on); this.live.push((c) => { const q = c(a), t = c(a.clone().add(new THREE.Vector3(0.05, 0, 0))); o.position.copy(q); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t.sub(q).normalize()); }); }
    else if (p.kind === 'guma') { const m = mat('#c2473a', 0.6), n = p.path.length - 1, seg = Array.from({ length: n }, () => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 1, 12), m); o.castShadow = true; g.add(o); return o; }); this.live.push((c) => { const q = p.path.map((a) => (isAnchor(a) ? c(new THREE.Vector3(...a.on)) : new THREE.Vector3(...a))); seg.forEach((o, i) => { const a = q[i]!, b = q[i + 1]!, d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, 0.5); o.scale.y = l; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l || 1)); }); }); }
  }
  /** Przesuwa taśmę bieżni i rzeczy trzymane przez ciało. */
  step(carry: Carry, beltMetres: number, phase?: Phase): void { for (const s of this.shoes) s.update(this.rig); for (const f of this.live) f(carry, phase); if (this.belt) this.belt.offset.y = (this.belt.offset.y - beltMetres / 1.2 + 1000) % 1; }
}
