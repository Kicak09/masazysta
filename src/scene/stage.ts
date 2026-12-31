import { paint, split, type Patch } from './pola';
import { TWO } from '../data/przyczepy';
import { Person, stance, stanceAlongX, stretch, type Place, type Reach } from './person';
import { HEADSIDE } from '../data/places';
import { PART_OF } from '../data/kosci';
import * as THREE from 'three';
import type { Grip, Motion, Pose, Side } from '../types';
import { PLACE } from '../data/places';
import { base, blocked, dirToScene, loadBody, nearestSkin, spineTip, through, toScene, type BodyData, type Chunk } from './body';
import { blanket } from './blanket';
import { EMPTY } from './empty';
import { boneMaterial, ghostMaterial, makeUniforms, MAX_M, muscleMaterial, skinMaterial, towelMaterial, vesselMaterial, type Uniforms } from './materials';
import { Hand, POSES, type Fit, type PoseDef } from './hands';
import { mix, Settler, type Dent } from './uklada';
import { active, plan, ribbon, Signs, type Role, type Touch } from './znaki';
import { Own, TO_BODY } from './own';
import { buildRoom, makeEnvironment, TOP, type Room } from './room';
import { Rigged } from './rigged';
import { Props } from './props';
import type { Help, Motion as Move, View } from '../motion/types';
import type { Pose as Pose3 } from '../motion/rig';
import { Finder, type Trace } from './finder';
import type { Where } from '../engine/droga';
import { Masaz, TOWEL, type Rub } from './masaz';
import { ZONES, type ZoneId } from '../masaz/typy';
import { lyingPose } from '../masaz/ulozenie';
import { NAMES, underSkin } from '../data/podskora';

const D = Math.PI / 180, SVG = 'http://www.w3.org/2000/svg';
const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export type BodyPose = Pose | 'stoi';
export type Tone = 'info' | 'stop' | 'ok';
export interface Insets { bottom: number; right: number; top: number; bar?: number }   // bar: dolny brzeg przycisków, pod nim zaczynają się podpisy
export interface Mark { at: THREE.Vector3; r: number; color: string; a: number; style?: 0 | 1 | 2 | 3 }
/** `d`: kierunek w głąb ciała. Z nim podpis znika, gdy miejsce jest po drugiej stronie ciała. */
export interface Label { at: THREE.Vector3; text: string; tone?: Tone; d?: THREE.Vector3; color?: string; part?: string; col?: true; who?: 'R' | 'L' | 'ty' | 'ruch' | 'pcha' | 'biodra' }   // who: podpis dłoni pomagającego albo jego samego, jedzie razem z nim; part: kość, z którą podpis jedzie; col: podpisy w jednej kolumnie, od góry do dołu
export interface Work { point: string; side: Side; grip: Grip; motion: Motion; from?: [number, number, number] | undefined; to?: [number, number, number] | undefined; two?: boolean | undefined; both?: boolean | undefined; cross?: boolean | undefined; via?: [number, number, number][] | undefined }   // via: długi ruch przez kilka miejsc (mm atlasu, strona prawa)
  // cross: skrzyżowane ręce, które powoli się rozsuwają
  //   // both: ta sama praca naraz po prawej i po lewej
  // from, to: droga dłoni w mm atlasu (strona prawa); two: dwie dłonie na zmianę
export interface Arrow { at: THREE.Vector3; dir: THREE.Vector3; color: string }
export interface Pin { at: THREE.Vector3; q: THREE.Vector3; color: string }
/** Wszystko, co scena ma pokazać. Widoki opisują stan, scena sama do niego dochodzi. */
export interface Show {
  pose: BodyPose; layer: number;                             // 0 skóra, 1–3 mięśnie coraz głębiej, 4 kości
  window: { point: string; side: Side } | null;              // okno anatomiczne nad punktem
  glow: string[]; bones: string[]; held?: string | string[] | null; patches?: Patch[] | null;                           // podświetlone mięśnie / kości (id struktur)
  only: boolean;                                             // reszta mięśni przygaszona
  marks: Mark[]; labels: Label[]; ring: { point: string; side: Side } | null;
  work: Work | null; hands: boolean; zones: boolean; vessels: boolean; arrows: Arrow[]; pins?: Pin[]; bump?: { at: THREE.Vector3; r: number; part?: string } | null; tension: number;   // bump: sam guzek w kolorze, reszta kości blada
  move: Move | null;                                         // ciało w ruchu: bieg, ćwiczenie, ruch sprawdzający
  trace: Trace | null;                                       // palec szukający drogi po ciele
  rub?: Rub | null;                                          // masaż płatu ciała: technika, okolica, strona
  blanket?: [number, number, number?] | null;                         // koc na leżącym: od, do (metry od stóp)
}
export { EMPTY };
/** `away`: strona, z której przychodzi przedramię (układ ciała); kamera staje po drugiej. */
export interface Look { at: THREE.Vector3; n?: THREE.Vector3; d: number; az?: number; el?: number; away?: THREE.Vector3; steep?: boolean; see?: { p: THREE.Vector3; n: THREE.Vector3 }[] }   // steep: prosto w głąb, do głębokich mięśni
interface Cam { t: THREE.Vector3; az: number; el: number; d: number }
export interface Picked { at: THREE.Vector3; n: THREE.Vector3; part: string | null; under: { id: string; depth: number }[] }
interface Contact { path: THREE.Vector3[]; d: THREE.Vector3; amp: number; r: number; turn?: THREE.Vector3 | undefined; ds?: THREE.Vector3[]; sec?: number }   // turn: drugi kierunek, gdy dłoń robi kółka

const LINE: Record<Tone, string> = { info: '#0f766e', stop: '#c2362b', ok: '#2f7d4f' };
const VERT = /^(c|th|l)\d+$/;
/** Tyle sekund ruch jest zwolniony, zanim pójdzie w prawdziwym tempie. */
const SLOWLY = 6;
export class Stage {
  onLook: (() => void) | null = null; onPick: ((p: Picked | null) => void) | null = null; onMoved: ((moved: boolean) => void) | null = null;
  show: Show = { ...EMPTY }; calm = false;
  readonly u: Uniforms; readonly body: BodyData;
  private r: THREE.WebGLRenderer; private world = new THREE.Scene(); private room: Room; private cam = new THREE.PerspectiveCamera(32, 1, 0.02, 30);
  private man = new THREE.Group(); private skin: THREE.Mesh; private ghost: THREE.Mesh; private muscle: THREE.Mesh; private bone: THREE.Mesh; private vessel: THREE.Mesh; private hands: [Hand, Hand]; private person = new Person(); private own: Own; private held: ReturnType<Own['fit']> extends infer T ? T extends { hold: infer H } ? H | null : never : never = null; private ring: THREE.Group; private arrows = new THREE.Group(); private track = new THREE.Group(); private key: THREE.DirectionalLight;
  private poseFrom: { q: THREE.Quaternion; p: THREE.Vector3 } | null = null; private poseK = 1; private footK = 0;
  private rig: Rigged; private props: Props; private finder: Finder; private traceT = 0; private cut: 'kosc' | 'punkt' | '' = ''; private moveT = 0; private moveNext = false; tempo = 1; onPhase: ((k: number) => void) | null = null;
  private settler!: Settler; private dt = 0; private signs = new Signs(); private contacts: Contact[] = []; private workT = 0; private press: number | null = null; private pressNow = 0;
  private cur: Cam = { t: new THREE.Vector3(0, 0.8, 0), az: 40, el: 32, d: 3 }; private from: Cam | null = null; private goal: Cam = this.cur; private k = 1; private kDur = 1; private home: Look | null = null;
  private inset: Insets = { bottom: 0, right: 0, top: 0 }; private w = 1; private h = 1; private raf = 0; private last = 0; private dirty = true; private frame = 0; private moved = false; private slow = 0; private level = 0; private ratios: number[];
  private pointers = new Map<number, { x: number; y: number }>(); private drag = 0; private pinch = 0;
  private svg: SVGSVGElement; private pills: { el: HTMLDivElement; line: SVGLineElement; dot: SVGCircleElement; l: Label; near?: number }[] = []; private off: (() => void)[] = [];

  static async create(canvas: HTMLCanvasElement, overlay: HTMLElement, o: { fixed?: boolean } = {}): Promise<Stage> { const st = new Stage(canvas, overlay, await loadBody(), o); const all = [st.skin, st.ghost, st.muscle, st.bone, st.vessel], was = all.map((m) => m.visible); all.forEach((m) => { m.visible = true; }); try { await st.r.compileAsync(st.world, st.cam); } catch { /* skompilują się przy pierwszym użyciu */ } all.forEach((m, i) => { m.visible = was[i]!; }); return st; }
  private constructor(readonly canvas: HTMLCanvasElement, private overlay: HTMLElement, body: BodyData, private opt: { fixed?: boolean }) {
    this.loop = this.loop.bind(this); this.body = body; this.u = makeUniforms(body.parts.length);
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.fixed })); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); this.ratios = [dpr, Math.min(dpr, 1.4), 1, 0.7];
    const w = this.world; w.background = new THREE.Color('#e6e9e2'); w.environment = makeEnvironment(r); w.environmentIntensity = 0.42; this.room = buildRoom(); w.add(this.room.group);
    const mesh = (c: Chunk, m: THREE.Material, colors?: Uint8Array) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(c.nor, 3)); g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(c.part), 1)); if (c.u) g.setAttribute('aU', new THREE.BufferAttribute(c.u, 1)); if (c.t) g.setAttribute('aT', new THREE.BufferAttribute(c.t, 1, true)); if (c.ao) g.setAttribute('aO', new THREE.BufferAttribute(c.ao, 1, true)); if (colors) g.setAttribute('color', new THREE.BufferAttribute(colors, 3, true)); if (c.patch) { const all = new Uint32Array(c.idx.length + c.patch.length); all.set(c.idx); all.set(c.patch, c.idx.length); g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, c.idx.length); } else g.setIndex(new THREE.BufferAttribute(c.idx, 1)); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.man.add(o); return o; };
    this.skin = mesh(body.skin, skinMaterial(this.u), linear(body.skin.col!)); this.skin.geometry.setAttribute('aZ', new THREE.BufferAttribute(new Float32Array(body.skin.pos.length / 3), 1)); this.ghost = new THREE.Mesh(this.skin.geometry, ghostMaterial(this.u)); this.ghost.frustumCulled = false; this.ghost.renderOrder = 3; this.man.add(this.ghost); this.muscle = mesh(body.muscle, muscleMaterial(this.u)); const two = new Float32Array(body.muscle.pos.length / 3); for (const [id, t] of Object.entries(TWO)) for (const s of ['R', 'L']) { const c = split(body, two, `${id}.${s}`, t.seed); if (c) this.pair.set(`${id}.${s}`, c.map((p, i) => ({ at: nearestSkin(body, new THREE.Vector3(...p)).at, text: t.names[i]! }))); } this.muscle.geometry.setAttribute('aTwo', new THREE.BufferAttribute(two, 1)); this.bone = mesh(body.bone, boneMaterial(this.u)); this.bone.geometry.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(body.bone.pos.length / 3), 1));
    const vc = new Uint8Array(body.vessel.part.length * 3); body.vessel.part.forEach((p, i) => { const c = { nerw: [220, 165, 40], tetnica: [165, 22, 18], zyla: [40, 62, 130], nerka: [105, 40, 34] }[body.parts[p]!.kind as 'nerw'] ?? [150, 60, 50]; vc.set(c, i * 3); }); this.vessel = mesh(body.vessel, vesselMaterial(this.u), vc);
    this.rig = new Rigged(body, this.u, [{ mesh: this.skin, chunk: body.skin }, { mesh: this.ghost, chunk: body.skin }, { mesh: this.muscle, chunk: body.muscle }, { mesh: this.bone, chunk: body.bone }, { mesh: this.vessel, chunk: body.vessel }]); this.props = new Props(body, this.rig); this.man.add(this.props.group);
    this.hands = [new Hand(body, false), new Hand(body, true)]; for (const h of this.hands) { h.fade = 0; this.man.add(h.root); } this.settler = new Settler(this.rig, () => { if (this.show.pose === 'stoi' || this.show.work?.grip === 'kolyska') return null; const g = this.pose(this.show.pose); return new THREE.Matrix4().compose(g.p, g.q, new THREE.Vector3(1, 1, 1)); }); this.own = new Own(this.hands, this.rig, this.settler);
    this.finder = new Finder(body, (x, side) => this.where(x, side)); this.man.add(this.finder.group);
    this.ring = targetRing(); this.man.add(this.ring, this.arrows, this.track, this.signs.group); w.add(this.man, this.person.group);
    const key = (this.key = new THREE.DirectionalLight('#fff6ea', 2.3)); key.position.set(1.7, 3.1, -1.5); key.target.position.set(0, 0.75, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const s = key.shadow.camera; s.left = -1.25; s.right = 1.25; s.top = 1.35; s.bottom = -1.35; s.near = 0.5; s.far = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 5; w.add(key, key.target);
    const fill = new THREE.DirectionalLight('#e4efff', 0.75); fill.position.set(-2, 1.8, 2.2); w.add(fill); w.add(new THREE.HemisphereLight('#f7faf8', '#cdbda4', 1.05));
    this.svg = document.createElementNS(SVG, 'svg'); this.svg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'); overlay.append(this.svg);
    const b = this.pose('plecy'); this.man.quaternion.copy(b.q); this.man.position.copy(b.p); this.state(); this.listen(); this.resize(); this.invalidate();
  }

  /* ---------- pozycja ciała ---------- */
  private pose(p: BodyPose): { q: THREE.Quaternion; p: THREE.Vector3 } {
    if (p === 'stoi') return { q: new THREE.Quaternion(), p: new THREE.Vector3(0, 0.013 + (this.show.move?.lift ?? 0), 0) };
    const m = p === 'plecy' ? new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)) : new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0));
    return { q: new THREE.Quaternion().setFromRotationMatrix(m), p: new THREE.Vector3(0, TOP + (p === 'plecy' ? 0.034 : 0.19), 0.79) };
  }
  private toWorld(v: THREE.Vector3, p = this.show.pose): THREE.Vector3 { const b = this.pose(p); return v.clone().applyQuaternion(b.q).add(b.p); }
  point(id: string, side: Side) { const p = this.body.marks.punkty[`${id}.${side}`]; if (!p && PLACE[id]) { const q = this.place(id, side), d = q.n.clone().negate(); return { m: '', s: q.at, q: q.at.clone().addScaledVector(d, 0.012), d, g: 0.012, over: [] as string[] }; } if (!p) throw new Error(`Nie ma punktu ${id}.${side}`); return { m: p.m, s: toScene(p.s), q: toScene(p.q), d: dirToScene(p.d), g: p.g / 1000, over: p.nad }; }
  place(id: string, side: Side): { at: THREE.Vector3; n: THREE.Vector3; r: number } { const p = PLACE[id]!; const q = toScene([side === 'L' && !p.mid ? -p.at[0] : p.at[0], p.at[1], p.at[2]]); return { ...nearestSkin(this.body, q), r: p.r / 1000 }; }
  /** Id struktury z końcówką strony, jeśli jest parzysta. */
  part(id: string, side: Side): string | null { return this.body.index.has(`${id}.${side}`) ? `${id}.${side}` : this.body.index.has(id) ? id : null; }
  hasPoint(id: string): boolean { return !!this.body.marks.punkty[`${id}.R`]; }
  /** Środek i zasięg całego mięśnia, żeby kamera objęła go z obu końcami. */
  extent(id: string): { c: THREE.Vector3; r: number } {
    const p = this.body.parts[this.body.index.get(id)!]!, a = (p.kind === 'bone' ? this.body.bone : this.body.muscle).pos, b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = p.v0; i < p.v0 + p.v; i++) b.expandByPoint(v.fromArray(a, i * 3)); return { c: b.getCenter(new THREE.Vector3()), r: b.getSize(new THREE.Vector3()).length() / 2 };
  }
  isMuscle(id: string): boolean { const i = this.body.index.get(id); return i !== undefined && this.body.parts[i]!.kind === 'muscle'; }
  layerOf(id: string): number { const i = this.body.index.get(id); return i === undefined ? 1 : this.body.parts[i]!.layer; }
  /** Miejsce opisane w drodze palca: guzek, punkt pracy, kolec kręgu albo milimetry atlasu. */
  private where(w: Where, side: Side): { at: THREE.Vector3; d: THREE.Vector3 } {
    if (w.k === 'punkt') { const p = this.point(w.id, side); return { at: p.s, d: p.d }; } if (w.k === 'kosc') { const sp = VERT.test(w.id), k = this.body.marks.kosci[`${w.id}.${side}`]; if (sp || k) { const at = sp ? this.spine(w.id).skin.clone() : toScene(k!.s), n = nearestSkin(this.body, at); const d = sp ? new THREE.Vector3(0, 0, 1) : dirToScene(k!.d); return { at, d: n.at.distanceTo(at) < 0.012 && -n.n.dot(d) > 0.3 ? n.n.clone().negate().add(d).normalize() : d }; } const s = this.spine(w.id); return { at: s.skin, d: new THREE.Vector3(0, 0, 1) }; }
    const at = w.k === 'mm' ? w.at : ([0, 0, 1000] as const); const s = nearestSkin(this.body, toScene([side === 'L' ? -at[0] : at[0], at[1], at[2]])); return { at: s.at, d: s.n.clone().negate() };
  }
  /** Guzek kości: skóra nad nim, kierunek nacisku, sama kość i jej nazwa w modelu. */
  /** Miejsce atlasu (mm, strona prawa) na skórze sceny. */
  /** Dokładne miejsce na kości: punkt kostny albo milimetry atlasu, bez przyklejania do skóry. */
  boneSpot(p: string | readonly (number | string | undefined)[], side: Side): THREE.Vector3 { return typeof p === 'string' ? this.boneAt(p, side).q : toScene([(p[0] as number) * (side === 'L' ? -1 : 1), p[1] as number, p[2] as number]); }
  mm(p: readonly number[], side: Side): THREE.Vector3 { return nearestSkin(this.body, toScene([p[0]! * (side === 'L' ? -1 : 1), p[1]!, p[2]!])).at; }
  boneAt(id: string, side: Side): { at: THREE.Vector3; d: THREE.Vector3; q: THREE.Vector3; part: string | null } { const { at, d } = this.where({ k: 'kosc', id }, side); const own = PART_OF[id] ? this.part(PART_OF[id], side) : null, hits = through(this.body, at.clone().addScaledVector(d, -0.004), d, ['bone'], 0.06), h = own ? hits.find((x) => this.body.parts[x.part]!.id === own) : hits[0]; return { at, d, q: h ? h.at : this.toBone(at.clone().addScaledVector(d, 0.012), own), part: own || (h ? this.body.parts[h.part]!.id : null) }; }
  /** Najbliższy punkt kości: dla miejsc, przy których prosta w głąb mija kość. */
  private toBone(p: THREE.Vector3, id: string | null): THREE.Vector3 { const b = this.body.bone.pos, l = id ? this.body.parts[this.body.index.get(id)!]! : null, v0 = l ? l.v0 : 0, n = l ? l.v : b.length / 3; let k = -1, m = 0.0025; for (let i = v0; i < v0 + n; i++) { const x = b[i * 3]! - p.x, y = b[i * 3 + 1]! - p.y, z = b[i * 3 + 2]! - p.z, e = x * x + y * y + z * z; if (e < m) { m = e; k = i; } } return k < 0 ? p : new THREE.Vector3(b[k * 3]!, b[k * 3 + 1]!, b[k * 3 + 2]!); }
  private spines = new Map<string, { tip: THREE.Vector3; skin: THREE.Vector3 }>();
  /** Koniec wyrostka kolczystego kręgu i skóra nad nim, prosto z siatki kości. */
  spine(id: string): { tip: THREE.Vector3; skin: THREE.Vector3 } {
    const c = this.spines.get(id); if (c) return c; const p = this.body.parts[this.body.index.get(id)!]!, b = this.body.bone.pos; const tip = spineTip(b, p.v0, p.v);
    const h = through(this.body, tip.clone().setZ(tip.z - 0.09), new THREE.Vector3(0, 0, 1), ['skin'], 0.1)[0]; const r = { tip, skin: h ? h.at : tip.clone().setZ(tip.z - 0.018) }; this.spines.set(id, r); return r;
  }
  land(id: string, side: Side, bone = false): THREE.Vector3 { if (bone) return this.boneAt(id, side).q; if (VERT.test(id) || !this.body.marks.kosci[`${id}.${side}`]) return this.spine(id).skin;  return toScene(this.body.marks.kosci[`${id}.${side}`]!.s); }

  /* ---------- stan ---------- */
  set(p: Partial<Show>, cut = false): void {
    const was = this.show, now = (this.show = { ...was, ...p });
    if (now.pose !== was.pose) { this.poseFrom = { q: this.man.quaternion.clone(), p: this.man.position.clone() }; this.poseK = cut || this.calm || !!now.move ? 1 : 0; if (this.poseK === 1) this.stand(); }
    if (now.work !== was.work || now.hands !== was.hands) this.prepare(now.work, was.work);
    if (now.rub !== was.rub || now.hands !== was.hands) this.kneading(now.rub ?? null);
    if (now.move !== was.move) { if (now.move?.id !== was.move?.id) { const same = was.move && now.move && was.move.id.split(':')[0] === now.move.id.split(':')[0]; this.moveT = same ? (this.moveT / was.move!.dur) * now.move!.dur : 0; } this.props.set(now.move?.props); for (const o of this.room.extras) o.visible = !now.move || now.pose !== 'stoi'; if ((now.move?.lift ?? 0) !== (was.move?.lift ?? 0) && this.poseK >= 1) this.stand(); }
    if (now.labels !== was.labels || now.work !== was.work || now.rub !== was.rub || now.move !== was.move || now.trace !== was.trace || now.hands !== was.hands) this.setLabels(now.labels);
    const lay = now.trace && now.move?.still ? now.move : null; if (now.trace?.id !== was.trace?.id || now.trace?.side !== was.trace?.side || (now.trace && now.move !== was.move)) { if (lay) this.rig.set(lay.pose(0)); else if (!now.move) this.rig.set(null); this.arm = null; this.finder.set(now.trace, lay ? (v) => this.rig.carry(v) : null, lay?.id); this.traceT = 0; this.cut = ''; }
    this.room.ground(this.ground); this.state(); if (now.move || was.move) this.moveNext = true; this.invalidate();
  }
  /** Zatrzymuje dłonie w miejscu. Kamera dalej słucha palca, więc można obejrzeć chwyt z każdej strony. */
  paused = false;
  pause(on: boolean): void { this.paused = on; this.invalidate(); }
  restart(): void { this.workT = 0; this.pressNow = 0; this.moveT = 0; this.traceT = 0; this.invalidate(); }
  /** Przewija ruch ręcznie do części cyklu 0–1. */
  scrub(k: number): void { if (this.show.trace) { this.traceT = k * this.finder.total; this.invalidate(); return; } const m = this.show.move; if (!m) return; this.moveT = k * m.dur; this.moveNext = true; this.invalidate(); }
  /** Skąd wychodzi ręka szukająca na ułożonym ciele: z zewnątrz i trochę z góry. */
  private outward(p: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 { const c = this.rig.carry(new THREE.Vector3(0, 1.05, 0)), f = p.clone().sub(c).setY(0).normalize().multiplyScalar(0.7).add(new THREE.Vector3(0, 0.75, 0)).addScaledVector(n, 0.2).normalize(); return f; }
  private arm: THREE.Vector3 | null = null;    // którędy wchodzi ręka szukająca
  /** Wybiera, z której strony wchodzi dłoń, żeby nie zasłaniała palca ani drogi, którą już przeszedł. */
  private enter(c: Cam, path: { p: THREE.Vector3; n: THREE.Vector3 }[]): void {
    const q = this.pose(this.show.pose).q.clone().invert(), aim = new THREE.Vector3(Math.cos(c.el * D) * Math.sin(c.az * D), Math.sin(c.el * D), Math.cos(c.el * D) * Math.cos(c.az * D)).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q); const e = path[path.length - 1]!, d = e.n.clone().negate(); const home = (this.rig.on ? this.outward(e.p, e.n) : this.reach(e.p, d, { point: '', side: this.show.trace!.side, grip: 'opuszki', motion: 'ucisk' }, this.show.trace!.side)).clone(); home.addScaledVector(e.n, -home.dot(e.n)).normalize(); const was = path[0]!.p.clone().sub(e.p); was.addScaledVector(e.n, -was.dot(e.n)); const long = was.length() > 0.02; was.normalize();
    let best = home, top = -9; for (let i = 0; i < 12; i++) { const f = home.clone().applyAxisAngle(e.n, i * 30 * D); const s = f.dot(home) * 0.7 - Math.max(0, f.dot(aim)) * 1.6 - (long ? Math.max(0, f.dot(was) - 0.3) * 1.1 : 0) + Math.min(0, f.dot(up)) * 0.6; if (s > top) { top = s; best = f; } } this.arm = best.addScaledVector(e.n, 0.35).normalize();
  }
  /** Kadr na całą drogę palca. */
  lookTrace(cut = false): void {
    if (this.show.trace?.route.turn) { this.turnSeg = -1; this.turnTo(0, cut); return; }
    const f = this.finder.frame(), lie = this.show.pose !== 'stoi', path = this.finder.path(4);
    if (this.show.move?.still) { const n = f.n.clone(); n.y += 0.3; n.normalize(); const c: Cam = { t: this.toWorld(f.at), az: Math.atan2(n.x, n.z) / D, el: Math.max(10, Math.min(62, Math.asin(n.y) / D)), d: f.d * 1.12 }; const skin = this.rig.skin(), kind = (this.show.move.views ?? []).map((v): Cam => ({ ...c, az: v.view.az, el: v.view.el })).find((v) => this.sight(v, path, skin) > 0.97); const s = kind ?? this.seek(c, path); this.enter(s, path); this.look({ at: f.at, d: s.d, az: s.az, el: s.el }, cut); return; } // Przy biodrze leży ręka: patrzymy z góry, żeby nie zasłaniała.
    if (lie && f.at.y > 0.66 && f.at.y < 1.05 && Math.abs(f.at.x) > 0.1) f.n.multiplyScalar(0.45).add(new THREE.Vector3(0, 0, this.show.pose === 'plecy' ? 1 : -1)).normalize(); const goal = this.show.trace?.route.legs.at(-1)?.to; const steep = goal?.k === 'punkt' && this.point(goal.id, this.show.trace!.side).g > 0.045; this.look({ at: f.at, n: f.n, d: f.d, ...(steep ? { steep } : {}), see: path }, cut); this.enter(this.goal, path);
  }
  private turnSeg = -1;
  /** Droga po obu stronach ciała: kamera przechodzi za palcem do następnego miejsca. */
  private turnTo(seg: number, cut = false): void { if (seg === this.turnSeg) return; this.turnSeg = seg; if (this.moved && !cut) return; const v = this.finder.part(seg); this.look({ at: v.at, n: v.n, d: v.d, see: [{ p: v.at, n: v.n }] }, cut); }
  /** Czy z tego ujęcia widać miejsca na skórze: 0–1, ostatnie miejsce waży najwięcej. */
  sight(c: Cam, pts: { p: THREE.Vector3; n: THREE.Vector3 }[], skin = this.rig.on ? this.rig.skin() : this.body.skin.pos): number {
    const b = this.pose(this.show.pose), q = b.q.clone().invert(), e = c.el * D, a = c.az * D, eye = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(c.d).add(c.t).sub(b.p).applyQuaternion(q); let got = 0, all = 0;
    pts.forEach(({ p, n }, i) => { const w = i === pts.length - 1 ? pts.length : 1; all += w; const o = p.clone().addScaledVector(n, 0.009), d = eye.clone().sub(o), l = d.length(); d.divideScalar(l); if (d.dot(n) < 0.1) return; if (!blocked(skin, this.body.skin.idx, o, d, Math.min(l, 1.6))) got += w; }); return all ? got / all : 1;
  }
  /** Obchodzi ciało z odległości danego ujęcia, aż będzie widać pracujące mięśnie. Zostaje przy ujęciu, jeśli już je widać. */
  lookParts(ids: string[], v: View): void {
    const m = this.show.move, pos = this.body.muscle.pos; if (m) this.rig.set(m.pose(0.4)); const pts = ids.slice(0, 3).flatMap((id) => { const x = this.body.parts[this.body.index.get(id) ?? -1]; if (!x) return []; const c = new THREE.Vector3(); for (let i = x.v0; i < x.v0 + x.v; i++) c.add(new THREE.Vector3(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!)); const s = nearestSkin(this.body, c.divideScalar(x.v)), out = this.rig.on ? this.rig.carry(s.at.clone().addScaledVector(s.n, 0.02)) : s.at.clone().addScaledVector(s.n, 0.02), p = this.rig.on ? this.rig.carry(s.at.clone()) : s.at; return [{ p, n: out.sub(p).normalize() }]; });
    this.moveNext = true; if (!pts.length) { this.view3(v); return; } const skin = this.rig.on ? this.rig.skin() : this.body.skin.pos, base: Cam = { t: this.toWorld(new THREE.Vector3(...v.at)), az: v.az, el: v.el, d: v.d }; let best = base, top = -9;
    const wall = m?.props?.find((x) => x.kind === 'sciana'), wz = wall && 'z' in wall ? wall.z! : null, along = this.rig.on ? this.rig.carry(new THREE.Vector3(0, 1.6, 0)).sub(this.rig.carry(new THREE.Vector3(0, 0.9, 0))).normalize() : null, lies = !!along && Math.abs(along.y) < 0.75, man = this.person.pose?.hips;
    // Nie zza ściany, nie wzdłuż leżącego ciała i nie zza pleców terapeuty.
    const bad = (c: Cam): number => { const e = c.el * D, a = c.az * D, dir = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)); if (wz !== null && (dir.z * c.d + c.t.z - wz) * wz > 0) return 3; if (lies && Math.abs(dir.dot(along)) > 0.62) return 2; if (man) { const g = Math.atan2(man.x - c.t.x, man.z - c.t.z) / D, o = Math.abs(((c.az - g + 540) % 360) - 180); if (o < 60) return 1.2; } return 0; };
    for (const az of [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180]) for (const el of [0, 24]) { const c: Cam = { ...base, az: base.az + az, el: Math.min(70, base.el + el) }, w = this.sight(c, pts, skin) - Math.abs(az) / 900 - el / 400 - bad(c); if (w > top) { top = w; best = c; } }
    if (!bad(base) && this.sight(best, pts, skin) - this.sight(base, pts, skin) < 0.45) best = base; this.look({ at: new THREE.Vector3(...v.at), az: best.az, el: best.el, d: v.d });
  }
  /** Gdy ciało zasłania miejsce, szuka najbliższego ujęcia, z którego je widać. */
  private seek(c: Cam, pts: { p: THREE.Vector3; n: THREE.Vector3 }[]): Cam {
    const skin = this.rig.on ? this.rig.skin() : this.body.skin.pos, first = this.sight(c, pts, skin); if (first > 0.97) return c; let best = c, top = first;
    for (const el of [0, 14, 28, -14, 42]) for (const az of [0, 18, -18, 36, -36, 54, -54, 74, -74, 96, -96]) { const n: Cam = { ...c, az: c.az + az, el: Math.max(this.show.pose === 'stoi' && !this.show.move ? -14 : 8, Math.min(80, c.el + el)) }; const v = this.sight(n, pts, skin) - (Math.abs(az) + Math.abs(el)) / 420; if (v > top) { top = v; best = n; } } return best;
  }
  private bumpOn(): void { const b = this.show.bump, p = this.u.uP.value; this.u.uPp.value = b?.part ? this.body.index.get(b.part) ?? -1 : -1; if (b) p.set(b.at.x, b.at.y, b.at.z, b.r); else p.w = 0; }
  private tracing(dt: number): boolean {
    const tr = this.show.trace, f = this.finder; if (!tr) { this.bumpOn(); return false; } if (this.calm) this.traceT = f.rest; else if (!this.paused && this.wait <= 0) this.traceT += dt * this.tempo;
    this.man.updateMatrixWorld(); const eye = this.cam.position.clone().applyMatrix4(this.man.matrixWorld.clone().invert()), n = f.at(this.traceT, eye), h = this.hands[tr.side === 'R' ? 0 : 1]!, amp = 0.0065 * n.press; this.onPhase?.(f.t / f.total); if (tr.route.turn && !this.calm) this.turnTo(f.seg);
    const hold = tr.route.hold, grip = POSES[hold?.pose ?? (tr.route.grab ? 'szczypta' : 'palec')], side = tr.side === 'R' ? 1 : -1; const other = this.hands[tr.side === 'R' ? 1 : 0]!; other.fade = 0;
    const put = (hand: Hand, m: 1 | -1) => {
      const at = n.at.clone(), nd = n.d.clone(); if (hold?.both) at.x -= hold.both * side * Math.max(0, 1 - Math.abs(at.x) / 0.03); if (m < 0) { at.x *= -1; nd.x *= -1; } const from = hold ? new THREE.Vector3(hold.from[0] * side * m, hold.from[1], hold.from[2]).normalize() : null;
      if (this.rig.on) { const p = this.rig.carry(at), d = this.rig.carry(at.clone().addScaledVector(nd, 0.02)).sub(p).normalize(); this.follow(hand, grip, p, d, amp, -n.lift, from ? this.rig.carry(at.clone().addScaledVector(from, 0.02)).sub(p).normalize() : this.arm ?? this.outward(p, d.clone().negate()), dt); }
      else this.follow(hand, grip, at, nd, amp, -n.lift, from ?? this.arm ?? this.reach(n.at, n.d, { point: '', side: tr.side, grip: 'opuszki', motion: 'ucisk' }, tr.side), dt);
      hand.short = !!tr.route.own; hand.fade = this.show.hands ? n.fade * (tr.route.own ? 0.5 : 1) : 0;
    };
    put(h, 1); if (hold?.both) put(other, -1); this.u.uC.value[0]!.set(n.at.x, n.at.y, n.at.z, grip.r); this.u.uD.value[0]!.set(n.d.x, n.d.y, n.d.z, amp);
    const kind = n.spot?.kind === 'kosc' && n.spot.bump ? 'kosc' : n.spot?.kind === 'punkt' ? 'punkt' : ''; if (kind !== this.cut) { this.cut = kind; this.state(); if (this.rig.on && this.show.move) this.rig.set(this.show.move.pose(this.moveT / this.show.move.dur)); } const w = this.u.uW.value, p = this.u.uP.value; const bump = kind === 'kosc' ? n.spot!.bump! : null; if (bump) { p.set(bump.x, bump.y, bump.z, bump.w * n.open); this.u.uPp.value = n.spot!.part ?? -1; } else this.bumpOn();
    if (n.spot && kind && this.show.layer === 0) { const c = n.spot.at, r = kind === 'kosc' ? (f.small ? 0.026 : f.long ? 0.04 : 0.033) : f.small ? 0.028 : 0.036; const deep = bump ? c.distanceTo(new THREE.Vector3(bump.x, bump.y, bump.z)) + 0.014 : (this.show.trace!.part ? this.depth(tr) : 0.02) + 0.022; w.set(c.x, c.y, c.z, r * n.open); this.u.uWd.value.set(-n.spot.n.x, -n.spot.n.y, -n.spot.n.z, deep); } else w.w = 0;
    return !this.paused && !this.calm;
  }
  /** Dłoń, która wędruje po ciele: co kawałek drogi liczy nowe ułożenie i dochodzi do niego płynnie. */
  private trail = new Map<Hand, { at: THREE.Vector3; d: THREE.Vector3; from: THREE.Vector3; key: string; goal: Fit }>();
  private follow(h: Hand, p: PoseDef, at: THREE.Vector3, d: THREE.Vector3, amp: number, lift: number, from: THREE.Vector3, dt: number): void {
    const key = `${this.show.trace!.id}|${this.show.move?.id ?? ''}|${this.show.pose}`; let t = this.trail.get(h); if (!t || t.key !== key || t.at.distanceTo(at) > 0.012 || t.d.dot(d) < 0.985 || t.from.dot(from) < 0.97) {
      t = { at: at.clone(), d: d.clone(), from: from.clone(), key, goal: h.settle(p, at.clone().addScaledVector(d, 0.004), d, from, this.settler.around(key, at, d, from, [{ at, d, r: p.r, deep: 0.004 }], undefined, !this.show.move)) }; this.trail.set(h, t); }
    h.pose(p, this.settler.ease(h, key, t.goal, dt), at.clone().addScaledVector(d, amp + lift), d, from);
  }
  /** Jak głęboko leży cel drogi. */
  private depth(tr: Trace): number { const w = tr.route.legs.at(-1)?.to ?? tr.route.from; return w?.k === 'punkt' ? this.point(w.id, tr.side).g : 0.02; }
  /** Ułożenie osoby przy masażu, jeśli inne niż zwykłe. */
  private lain: Pose3 | null = null;
  private moving(dt: number): boolean {
    const m = this.show.move; if (!m) { const r = this.show.rub, lie = r ? lyingPose(r.zone, r.side) : null; if (this.rig.on !== !!lie || (lie && this.lain !== lie)) { this.rig.set(lie); this.u.uFlex.value = -1; this.u.uSwell.value = 0; } this.lain = lie; return false; } this.lain = null; const go = !this.paused && !this.calm, step = go && this.wait <= 0 ? (dt * this.tempo) / (m.linger?.(this.moveT / m.dur) ?? 1) : 0; this.moveT = (this.moveT + step) % m.dur; if (step || this.moveNext || !this.rig.on) { const k = this.moveT / m.dur, own = this.own.fit(m, k, dt); this.held = own?.hold ?? null; this.rig.set(own?.pose ?? m.pose(k)); this.props.step((v) => this.rig.carry(v), (m.belt ?? 0) * step, m.phase ? (s) => m.phase!(k, s) : undefined, k); const f = m.flex ? m.flex(k) : -1; this.u.uFlex.value = f; this.u.uSwell.value = f < 0 ? 0 : 0.0001 + 0.0035 * f; if (!this.show.trace) this.onPhase?.(k); this.moveNext = false; } return go && !m.still;
  }
  /** Dłonie drugiej osoby przy ruchu: jadą razem z miejscem, które trzymają. */
  private helpers(): void {
    const rug = this.cover.mesh; if (rug) { rug.matrixAutoUpdate = false; if (this.rig.on) { const o = new THREE.Vector3(0, 0.95, 0), a = this.rig.carry(o), ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => this.rig.carry(o.clone().addScaledVector(new THREE.Vector3(...(v as [number, number, number])), 0.02)).sub(a).normalize()); rug.matrix.makeBasis(ax[0]!, ax[1]!, ax[2]!).setPosition(a.sub(o.applyMatrix4(rug.matrix))); } else rug.matrix.identity(); }
    const m = this.show.move, o = this.rig.on && m?.hands && this.held?.length === m.hands.length ? this.held : null; const mine = [0, 0]; if (o) m!.hands!.forEach((x, i) => o[i] && (mine[x.hand === 'L' ? 1 : 0] = 1)); this.u.uOwn.value.set(mine[0]!, mine[1]!); this.hands.forEach((h, i) => (h.own = !!mine[i]));
    if (!m?.hands || !this.rig.on) return; const k = this.moveT / m.dur; if (o) m.hands.forEach((x, i) => { const h = this.hands[x.hand === 'L' ? 1 : 0]!, f = o[i]; if (!f) return; h.pose(POSES[x.pose], f.lies, new THREE.Vector3(...f.at), new THREE.Vector3(...f.push), new THREE.Vector3(...f.from)); h.follow(f.arm, TO_BODY); h.fade = 1; });
    m.hands.forEach((x, i) => {
      if (o?.[i] || (x.show && x.show(k) < 0.01)) return; const h = this.hands[(x.hand ?? (i ? 'L' : 'R')) === 'R' ? 0 : 1]!, g = this.touch(m, x, i, k), p = POSES[x.pose]; if (g.dent && !x.lies) { this.u.uC.value[i]!.set(g.dent.at.x, g.dent.at.y, g.dent.at.z, g.dent.r); this.u.uD.value[i]!.set(g.dent.d.x, g.dent.d.y, g.dent.d.z, g.dent.deep); }
      h.short = !!m.probe; h.pose(p, this.phase(m, x, i, k, h), x.recznik ? g.at.clone().addScaledVector(g.d, -TOWEL) : g.at, g.d, g.from); h.fade = x.show ? x.show(k) : m.probe && !i && !m.still && this.show.vessels && this.show.layer ? 0.3 : m.probe && !i && !m.still && x.pose === 'opuszki' && !x.fix ? 1 - 0.5 * smooth(Math.max(0, Math.min(1, m.flex?.(k) ?? 0))) : 1; // w szczycie ruchu dłoń robi się przejrzysta, żeby było widać, co się rusza
    });
    this.props.elbows = this.hands.map((h) => (h.root.visible ? h.elbow.clone() : null));
  }
  /** Gdzie dłoń pomocnika dotyka ciała w tej chwili ruchu. */
  private touch(m: Move, x: Help, i: number, k: number): { at: THREE.Vector3; d: THREE.Vector3; from: THREE.Vector3; dent: Dent | null } {
    const at = new THREE.Vector3(...x.at).add(new THREE.Vector3(...(x.slide?.(k) ?? [0, 0, 0]))), d = new THREE.Vector3(...x.push).normalize(), deep = x.dent?.(k) ?? 0, dent = deep ? { at: at.clone(), d: d.clone(), r: x.wide ?? POSES[x.pose].r, deep } : null; if (deep) at.addScaledVector(d, deep); const p = this.rig.carry(at, x.part), q = this.rig.carry(at.clone().addScaledVector(d, 0.02), x.part).sub(p).normalize();
    return { at: p, d: q, from: (m.probe && !i && !x.fix && this.arm) || new THREE.Vector3(...x.from).normalize(), dent };
  }
  /** Ułożenie dłoni w tej fazie: policzone w kilku chwilach ruchu, pomiędzy nimi płynne przejście. */
  private phase(m: Move, x: Help, i: number, k: number, h: Hand): Fit {
    const N = m.still ? 1 : Math.max(6, Math.min(12, Math.round(m.dur / 1.2))), dir = m.probe && !i && !x.fix && this.arm ? this.arm.toArray().map((v) => v.toFixed(1)).join() : '', id = `${i}|${dir}|${this.show.pose}`; let was: Pose3 | null = null;
    const f = this.settler.among(x, id, N, N > 1 ? (((k % 1) + 1) % 1) * N : 0, true, (n, near) => {
      if (!was) was = this.rig.last; this.rig.set(m.pose(n / N)); const g = this.touch(m, x, i, n / N), dents: Dent[] = g.dent ? [{ at: this.rig.carry(g.dent.at), d: g.d, r: g.dent.r, deep: g.dent.deep }] : [];
      return h.settle(POSES[x.pose], g.at, g.d, g.from, this.settler.around(`${m.id}|${n}|${this.show.pose}`, g.at, g.d, g.from, dents), false, near, m.id.startsWith('m-') ? 50 : 0); });
    if (was) this.rig.set(was); return this.settler.ease(h, `${m.id}|${id}`, f, this.dt);
  }
  /** Ujęcie ruchu. Gdy palec sprawdza miejsce, szuka kąta, z którego je widać, i strony, z której wejdzie ręka. */
  lookMove(m: Move, v: View, cut = false): void {
    if (!m.probe || !m.hands?.[0]) { this.view3(m.place && v.d > 2.2 ? { ...v, az: this.past(v.az, new THREE.Vector3(...v.at)), el: Math.min(22, v.el), d: v.d + 0.2 } : v, cut); return; } const x = m.hands[0], a = new THREE.Vector3(...x.at), b = a.clone().addScaledVector(new THREE.Vector3(...x.push).normalize(), 0.02); this.rig.set(m.pose(0.36)); const p = this.rig.carry(a, x.part), n = p.clone().sub(this.rig.carry(b, x.part)).normalize(), path = [{ p, n }]; const c = v === m.view ? this.seek({ t: this.toWorld(new THREE.Vector3(...v.at)), az: v.az, el: v.el, d: v.d }, path) : null; if (c || !this.arm) this.enter(c ?? { t: p, az: v.az, el: v.el, d: v.d }, path); this.moveNext = true; this.look({ at: new THREE.Vector3(...v.at), d: v.d, az: c?.az ?? v.az, el: c?.el ?? v.el }, cut);
  }
  view3(v: View, cut = false): void { this.look({ at: new THREE.Vector3(...v.at), d: v.d, az: v.az, el: v.el }, cut); }
  /** Siła nacisku 0–1 sterowana z zewnątrz (ćwiczenie). null = scena sama pokazuje pracę. */
  setPress(p: number | null): void { this.press = p; this.invalidate(); }
  /** Dwa mięśnie pod jedną nazwą: gdzie podpisać każdy z nich. */
  readonly pair = new Map<string, { at: THREE.Vector3; text: string }[]>();
  private patched: Patch[] | null = null;
  private state() {
    const s = this.show, b = this.body, d = this.u.uState.value.image.data as Uint8Array; const win = s.window ? this.point(s.window.point, s.window.side) : null; const wl = win ? b.parts[b.index.get(win.m)!]!.layer : 0; const tr = !win && s.layer === 0 ? this.cut : ''; const open = (!!win && s.layer === 0) || !!tr; const tm = tr === 'punkt' ? s.trace?.part : undefined, tl = tm ? b.parts[b.index.get(tm)!]!.layer : 0, goal = tr === 'punkt' ? s.trace!.route.legs.at(-1)?.to ?? s.trace!.route.from : null, to = new Set(goal?.k === 'punkt' ? this.point(goal.id, s.trace!.side).over : []);
    const kept = new Set(typeof s.held === 'string' ? [s.held] : s.held ?? []), glow = new Set(tm ? [...s.glow, tm] : s.glow), bones = new Set(s.bones), over = new Set(win?.over ?? []);
    b.parts.forEach((p, i) => {
      let vis = true; if (p.kind === 'muscle') vis = open || (s.layer > 0 && p.layer >= s.layer); if (['nerw', 'tetnica', 'zyla', 'nerka'].includes(p.kind)) vis = s.vessels || (s.zones && s.layer > 0); if (glow.has(p.id)) vis = true;
      d[i * 4] = kept.has(p.id) ? 120 : glow.has(p.id) || bones.has(p.id) ? 255 : 0; d[i * 4 + 1] = tr ? (p.kind === 'muscle' && (tr === 'kosc' || (p.id !== tm && (p.layer < tl || to.has(p.id)))) ? 255 : 0) : open && p.id !== win!.m && (over.has(p.id) || p.layer < wl) ? 255 : 0; d[i * 4 + 2] = vis ? 255 : 0; d[i * 4 + 3] = Math.round(s.tension * 255);
    });
    if (this.patched !== (s.patches ?? null)) { this.patched = s.patches ?? null; const f = this.bone.geometry.getAttribute('aF') as THREE.BufferAttribute; paint(b, f.array as Float32Array, this.patched ?? []); f.needsUpdate = true; }
    this.u.uState.value.needsUpdate = true; this.u.uFocus.value = s.only || open ? 1 : 0; this.u.uClip.value = open ? 1 : 0;
    this.skin.visible = s.layer === 0; this.ghost.visible = s.layer > 0 && (s.layer === 4 || !!s.work || !!s.rub || !!s.ring); this.muscle.visible = open || (s.layer > 0 && (s.layer < 4 || s.glow.length > 0)); this.bone.visible = open || s.layer > 0; this.vessel.visible = (open || s.layer > 0) && (s.vessels || s.zones);
    if (win && open) { this.u.uW.value.set(win!.s.x, win!.s.y, win!.s.z, Math.max(0.042, Math.min(0.06, 0.03 + win!.g))); this.u.uWd.value.set(win!.d.x, win!.d.y, win!.d.z, win!.g + 0.022); } else if (!tr) this.u.uW.value.w = 0;
    this.skin.castShadow = !open; this.room.brow.visible = s.pose === 'brzuch'; this.room.knees.visible = s.pose === 'plecy'; this.room.ankles.visible = s.pose === 'brzuch'; this.room.pillow.visible = s.pose === 'plecy' && s.work?.grip !== 'kolyska' && !(s.work && this.point(s.work.point, s.work.side).s.y > 1.3);
    const marks: Mark[] = [...s.marks]; if (s.zones) for (const z of Object.values(b.marks.strefy)) { const n = nearestSkin(b, toScene(z.c)); marks.push({ at: n.at, r: z.r / 1000 * 1.15, color: '#d23b2e', a: 0.8, style: 1 }); }
    const c = new THREE.Color(); marks.slice(0, MAX_M).forEach((m, i) => { this.u.uM.value[i]!.set(m.at.x, m.at.y, m.at.z, m.r); c.set(m.color); this.u.uMc.value[i]!.set(c.r, c.g, c.b, m.a); this.u.uMs.value[i] = m.style ?? 0; }); this.u.uMn.value = Math.min(MAX_M, marks.length);
    this.ring.visible = !!s.ring && !s.move; if (s.ring) { const p = this.point(s.ring.point, s.ring.side); this.ring.position.copy(open || s.layer > 0 ? p.q : p.s).addScaledVector(p.d, -0.003); this.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.d.clone().negate()); }
    const bl = s.blanket && (s.pose !== 'stoi' || s.move) && s.layer === 0 ? s.blanket : null, back = s.pose === 'brzuch' || (!!s.move && new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...(s.move.pose(0).q ?? [0, 0, 0, 1]))).y < -0.5), key = bl ? `${back}|${bl}` : ''; if (key !== this.cover.key) { if (this.cover.mesh) { this.man.remove(this.cover.mesh); this.cover.mesh.geometry.dispose(); } this.cover = { key, mesh: bl ? blanket(b, back ? -1 : 1, bl[0], bl[1], bl[2], (m) => towelMaterial(m, this.u)) : null }; if (this.cover.mesh) this.man.add(this.cover.mesh); }
    this.arrows.clear(); for (const a of s.arrows) this.arrows.add(arrow(a)); if (s.pins) for (const p of s.pins) this.arrows.add(pin(p)); if (s.ring && s.layer > 0 && !s.move) { const p = this.point(s.ring.point, s.ring.side); this.arrows.add(pin({ at: p.s, q: p.q, color: '#0d8f83' })); }
  }

  /* ---------- praca dłoni ---------- */
  private prepare(w: Work | null, was: Work | null) {
    if (!w || !was || w.from !== was.from || w.two !== was.two || w.both !== was.both || w.cross !== was.cross || w.via !== was.via || w.point !== was.point || w.side !== was.side || w.grip !== was.grip) this.workT = 0; this.contacts = []; this.track.clear(); this.signs.clear(); this.moveFor = null; if (!w) return;
    const one = (side: Side, def: { r: number; deep: number }): Contact => {
      const p = this.point(w.point, side); if (HOOD(w)) { /* Kaptur chwyta się od góry: kciuk z tyłu, palce pod przednim brzegiem. */ p.d = new THREE.Vector3(side === 'R' ? 0.12 : -0.12, -1, 0.1).normalize(); p.s = through(this.body, p.s.clone().add(new THREE.Vector3(0, 0, 0.012)).addScaledVector(p.d, -0.08), p.d, ['skin'], 0.16)[0]?.at ?? p.s; } const amp = w.grip === 'szczypta' && LIFTS.test(w.point) ? -0.016 : (Math.min(p.g * 0.7, 0.014) + 0.003) * def.deep; let axis = new THREE.Vector3(), turn: THREE.Vector3 | undefined; let len = 0;
      if (w.motion === 'wzdluz' || w.motion === 'w-poprzek') { const f = this.fibre(p.m, p.q, p.d); axis = w.motion === 'wzdluz' ? f : f.clone().cross(p.d).normalize(); len = w.motion === 'wzdluz' ? 0.045 : 0.012; } else if (w.motion === 'ugniatanie') { const f = this.fibre(p.m, p.q, p.d); axis = f.clone().cross(p.d).normalize(); len = w.two ? 0.021 : 0.008; if (w.grip === 'opuszki' || w.grip === 'kciuk') turn = f.multiplyScalar(len); }
      const path = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((k) => { if (!len || !k) return p.s.clone(); const o = p.s.clone().addScaledVector(axis, k * len).addScaledVector(p.d, -0.06), h = through(this.body, o, p.d, ['skin'], 0.12)[0]; return h ? h.at : p.s.clone().addScaledVector(axis, k * len); });
      return { path, d: p.d, amp, r: def.r, turn };
    };
    if (w.via) { this.contacts = (w.both ? (['R', 'L'] as const) : [w.side]).map((side) => this.long(w, side)); for (const c of this.contacts) this.track.add(line(c.path, c.d)); return; }
    if (w.from && w.to) { const m = w.side === 'L' ? -1 : 1, a = toScene([w.from[0] * m, w.from[1], w.from[2]]), b = toScene([w.to[0] * m, w.to[1], w.to[2]]), p = this.point(w.point, w.side); const n = new THREE.Vector3(), path = Array.from({ length: 13 }, (_, i) => { const s = nearestSkin(this.body, a.clone().lerp(b, i / 12)); n.add(s.n); return s.at; }); n.normalize().negate(); /* Prosta droga: punkty rzutowane na skórę w jednym kierunku, bez skakania po wierzchołkach. */ const ends = [path[0]!.clone(), path[12]!.clone()]; path.forEach((_, i) => { const o = ends[0]!.clone().lerp(ends[1]!, i / 12), h = through(this.body, o.clone().addScaledVector(n, -0.07), n, ['skin'], 0.14)[0]; if (h) path[i] = h.at; }); this.contacts = [{ path, d: n, amp: Math.min(p.g * 0.7, 0.012) + 0.002, r: poseOf(w.grip).r }]; this.track.add(line(path, this.contacts[0]!.d)); return; }
    if (w.two) { const c = one(w.side, POSES.chwyt), p = this.point(w.point, w.side), f = this.fibre(p.m, p.q, p.d); const low = p.s.y > 0.55 && p.s.y < 0.8 ? 0.095 * -Math.sign(f.y) : 0; /* na udzie dłonie pracują bliżej kolana niż pachwiny */ this.contacts = [1, -1].map((g) => ({ ...c, path: c.path.map((x) => nearestSkin(this.body, x.clone().addScaledVector(f, 0.058 * g + low)).at) })); return; }
    if (w.grip === 'oburacz') { const a = one(w.side, POSES.dlon), s0 = a.path[4]!; let deep = 0.03; for (let k = 0.02; k < 0.14; k += 0.004) { const q = nearestSkin(this.body, s0.clone().addScaledVector(a.d, k)); if (q.n.dot(a.d) > 0.4) { deep = k; break; } } const b = nearestSkin(this.body, s0.clone().addScaledVector(a.d, deep + 0.02)); this.contacts = [a, { ...a, path: a.path.map(() => b.at), d: a.d.clone().negate(), amp: a.amp * 0.5 }]; return; }
    if (w.cross) { const c = one(w.side, POSES.dlon), p = this.point(w.point, w.side); this.contacts = [1, -1].map((g) => ({ ...c, amp: c.amp * 0.5, path: [0.062, 0.071, 0.08, 0.089].map((o) => { const x = p.s.clone(); x.y += o * g; const h = through(this.body, x.clone().addScaledVector(p.d, -0.06), p.d, ['skin'], 0.12)[0]; return h ? h.at : nearestSkin(this.body, x).at; }) })); return; }
    if (w.both) { this.contacts = [one('R', poseOf(w.grip)), one('L', poseOf(w.grip))]; return; }
    if (w.grip === 'kolyska') this.contacts = [one('R', POSES.opuszki), one('L', POSES.opuszki)]; else this.contacts = [one(w.side, poseOf(w.grip))];
  }
  /** Długi ruch przez kilka miejsc: dłoń jedzie po skórze i na bieżąco układa się do jej krzywizny. */
  private long(w: Work, side: Side): Contact {
    const m = side === 'L' ? -1 : 1, v = w.via!.map((p) => toScene([p[0] * m, p[1], p[2]])), at = [0]; for (let i = 1; i < v.length; i++) at.push(at[i - 1]! + v[i]!.distanceTo(v[i - 1]!)); const len = at.at(-1)!, n = Math.max(12, Math.round(len / 0.022));
    const hit = Array.from({ length: n + 1 }, (_, i) => { const x = (i / n) * len; let a = 0; while (a < v.length - 2 && at[a + 1]! < x) a++; return nearestSkin(this.body, v[a]!.clone().lerp(v[a + 1]!, (x - at[a]!) / (at[a + 1]! - at[a]!))); });
    const soft = (f: (i: number) => THREE.Vector3): THREE.Vector3[] => hit.map((_, i) => { const s = new THREE.Vector3(); let k = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n, i + 3); j++) { s.add(f(j)); k++; } return s.divideScalar(k); });
    const ds = soft((i) => hit[i]!.n).map((x) => x.normalize().negate()), line = soft((i) => hit[i]!.at), path = line.map((p, i) => through(this.body, p.clone().addScaledVector(ds[i]!, -0.05), ds[i]!, ['skin'], 0.1)[0]?.at ?? hit[i]!.at); const p = this.point(w.point, side);
    return { path, d: ds[Math.round(n / 2)]!, ds, amp: Math.min(p.g * 0.5, 0.006) + 0.002, r: poseOf(w.grip).r, sec: Math.max(9, Math.min(19, len / 0.042)) };
  }
  /** Kierunek włókien przy punkcie, z gradientu współrzędnej u zapisanej w modelu. */
  private fibre(part: string, q: THREE.Vector3, d: THREE.Vector3): THREE.Vector3 {
    const c = this.body.muscle, p = this.body.parts[this.body.index.get(part) ?? -1]; const plain = () => { const a = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y); return a.lengthSq() < 1e-4 ? new THREE.Vector3(0, 0, 1) : a.normalize(); }; if (!p || p.kind !== 'muscle') return plain(); const v = (i: number) => new THREE.Vector3(c.pos[i * 3]!, c.pos[i * 3 + 1]!, c.pos[i * 3 + 2]!); const sum = new THREE.Vector3(); let ref: THREE.Vector3 | null = null;
    for (let f = p.f0 * 3; f < (p.f0 + p.f) * 3; f += 3) { const a = c.idx[f]!, b = c.idx[f + 1]!, e = c.idx[f + 2]!; const A = v(a); if (A.distanceToSquared(q) > 0.0007) continue; const e1 = v(b).sub(A), e2 = v(e).sub(A), n = e1.clone().cross(e2); const l = n.lengthSq(); if (l < 1e-16) continue; const g = e2.clone().cross(n).multiplyScalar(c.u![b]! - c.u![a]!).add(n.clone().cross(e1).multiplyScalar(c.u![e]! - c.u![a]!)).divideScalar(l); if (g.lengthSq() < 0.05) continue; const along = n.normalize().cross(g).normalize(); if (ref && along.dot(ref) < 0) along.negate(); ref ??= along.clone(); sum.add(along); }
    if (sum.lengthSq() < 1e-6) sum.set(0, 1, 0); sum.addScaledVector(d, -sum.dot(d)); return sum.lengthSq() < 1e-6 ? new THREE.Vector3(0, 1, 0) : sum.normalize();
  }
  /** Masaż: który to już ruch pętli i zdanie, które do niego pasuje. */
  private masaz: Masaz | null = null; onCue: ((i: number) => void) | null = null; private cueWas = -1;
  private kneading(r: Rub | null): void {
    const m = this.masaz; if (r && m && m.rub.zone === r.zone && m.rub.stroke === r.stroke && m.rub.side === r.side) return; if (!r && !m) return;
    this.u.uOwn.value.set(0, 0); this.hands.forEach((h) => (h.own = false)); /* po pracy na sobie dłonie znów są białe */ this.outline(r); this.masaz = r ? new Masaz(this.body, r, this.hands, this.settler, this.u, this.signs) : null; this.workT = 0; this.pressNow = 0; this.cueWas = -1; this.crewKey = null; this.signs.clear(); this.invalidate();
  }
  /** Tu zdejmujesz dłonie: miejsce na skórze i dlaczego. */
  /** Kropki wzdłuż kręgosłupa, od góry: tam dłonie nie naciskają. */
  spineLine(z: ZoneId): THREE.Vector3[] { const a = toScene(ZONES[z].a), b = toScene(ZONES[z].b), n = Math.min(20, Math.round(a.distanceTo(b) / 0.016)); return Array.from({ length: n + 1 }, (_, i) => nearestSkin(this.body, b.clone().lerp(a, i / n)).at); }
  zoneStop(z: ZoneId, side: Side): { at: THREE.Vector3; t: string } | null { const s = ZONES[z].stop; return s ? this.stopAt(s.at, s.t, side) : null; }
  stopAt(at: [number, number, number], t: string, side: Side): { at: THREE.Vector3; t: string } { const p = toScene(at); if (side === 'L') p.x *= -1; return { at: nearestSkin(this.body, p).at, t }; }
  /** Zarys masowanych mięśni na skórze. */
  private outline(r: Rub | null): void {
    this.u.uZ.value = r ? 1 : 0; if (!r) return; const g = this.skin.geometry, n = this.body.skin.pos.length / 3, id = this.under ??= underSkin(), want = new Set(ZONES[r.zone].muscles.map((m) => NAMES.indexOf(m) + 1)), p = this.body.skin.pos, mid = ZONES[r.zone].srodek, s = r.side === 'R' ? -1 : 1, za = ZONES[r.zone].a[2] / 1000, zb = ZONES[r.zone].b[2] / 1000, lo = Math.min(za, zb) - 0.3, hi = Math.max(za, zb) + 0.13; let v = new Float32Array(n); for (let i = 0; i < n; i++) if (want.has(id[i]!) && (mid || p[i * 3]! * s > 0) && p[i * 3 + 1]! > lo && p[i * 3 + 1]! < hi) v[i] = 1;
    const wide = ZONES[r.zone].plama; if (wide) { v.fill(0); const f = new Masaz(this.body, r, this.hands, this.settler, this.u, this.signs).plat, a = f.at(0, 0).p, q = new THREE.Vector3(), o = this.body.skin.nor, up = (ZONES[r.zone].plamaWyzej ?? 0) * Math.sign(f.s.y); for (let i = 0; i < n; i++) { q.set(p[i * 3]! - a.x, p[i * 3 + 1]! - a.y, p[i * 3 + 2]! - a.z); const u = q.dot(f.t) / f.len; if (u > -0.15 && u < 1.2 && Math.abs(q.dot(f.s) - up) < wide && Math.abs(q.dot(f.n)) < 0.08 && o[i * 3]! * f.n.x + o[i * 3 + 1]! * f.n.y + o[i * 3 + 2]! * f.n.z > 0.1) v[i] = 1; } }
    const e = this.body.skin.idx; for (let k = 0; k < 2; k++) { const a = new Float32Array(n), c = new Float32Array(n); for (let i = 0; i < e.length; i += 3) { const t = v[e[i]!]! + v[e[i + 1]!]! + v[e[i + 2]!]!; for (let q = 0; q < 3; q++) { a[e[i + q]!]! += t; c[e[i + q]!]! += 3; } } v = a.map((x, i) => (c[i] ? x / c[i]! : v[i]!)); }
    g.setAttribute('aZ', new THREE.BufferAttribute(v, 1));
  }
  private under: Uint8Array | null = null;
  private rubbing(dt: number): boolean {
    const m = this.masaz!; if (this.paused) dt = 0; this.workT += dt * this.tempo * (m.rub.szybko && this.workT > 1.2 + SLOWLY ? 1 + (m.rub.szybko - 1) * Math.min(1, (this.workT - 1.2 - SLOWLY) / 3) : 1); const t = this.workT, enter = this.calm ? 1 : smooth(t / 1.4), k = this.calm ? 0.3 : (Math.max(0, t - 1.2) / m.dur) % 1; this.pressNow = this.calm ? 1 : smooth((t - 0.9) / 1.2);
    for (let i = 0; i < 4; i++) this.u.uD.value[i]!.w = 0; this.hands.forEach((h) => { h.fade = 0; h.short = false; });
    const r = m.frame(k, enter, this.pressNow, dt, this.show.hands, 1); if (this.crewKey !== this.show.rub && this.show.hands) { this.crew(m.reaches()); } this.crew(r); this.signs.size = Math.max(1, Math.min(2.6, this.cur.d / 0.85)); if (this.show.hands) m.clues(k, enter, t, (p) => this.eye(p));
    const c = m.cue(k); if (c !== this.cueWas) { this.cueWas = c; this.onCue?.(c); } return !this.calm && !this.paused;
  }
  /** Zdania na żywo dla masażu, który właśnie widać. */
  get rubCues() { return this.masaz?.cues ?? []; }
  /** Ujęcie masażu: cała okolica i obie dłonie, z drugiej strony niż masażysta. */
  lookRub(view: 'dlonie' | 'gora' | 'calosc' = 'dlonie', cut = false): void {
    const m = this.masaz; if (!m) return; const at = m.centre, n = m.plat.n.clone(); if (view === 'gora') { this.look({ at, n: n.clone().addScaledVector(m.plat.s, -0.12), d: 1.15 }, cut); return; } const sg = m.stroke.sign, [un, us, ut] = m.rub.zone === 'klatka' ? [0.85, -0.2, -0.5] /* masażysta stoi po stronie barku, patrzymy znad drugiego */ : sg === 'droga' && !(m.rub.zone === 'przedramie' && m.stroke.id === 'kciuki') ? [0.8, -0.55, 0.35] : sg === 'poprzek' ? [0.85, -0.12, 0.55] : sg === 'unies' || m.stroke.id === 'oklepywanie' ? [0.6, -0.62, 0.42] : m.rub.zone === 'przedramie' ? [0.6, 0.35, 0.85] : [0.8, -0.3, 0.5]; /* strzałka ma być widoczna z boku, a nie od czubka */ this.look({ at, n: n.clone().multiplyScalar(un!).addScaledVector(m.plat.s, us!).addScaledVector(m.plat.t, ut!).normalize(), d: 1.12 }, cut);
  }
  private animate(dt: number): boolean {
    if (this.masaz) return this.rubbing(dt);
    const w = this.show.work, on = !!w; if (this.paused) dt = 0; this.workT += dt; const t = this.workT; const enter = this.calm ? 1 : smooth(t / 1.4);
    const target = !on ? 0 : this.press ?? (w!.motion === 'trzymanie' ? 0.35 : 1) * (this.calm ? 1 : smooth((t - 1.3) / 3)); this.pressNow += (target - this.pressNow) * (this.calm ? 1 : Math.min(1, dt * 7)); if (!on) this.pressNow = 0;
    const live = on && !this.calm; let k = 0; const tt = Math.max(0, t - 4.3), T = (this.contacts[0]?.sec ?? 8.8) / 0.8;
    if (live && w!.motion === 'wzdluz') { const c = (tt % T) / T; k = c < 0.8 ? -1 + 2 * smooth(c / 0.8) : 1; } else if (live && w!.motion === 'w-poprzek') k = Math.sin(tt * 2); else if (live && w!.motion === 'ugniatanie') k = Math.sin(tt * 1.5);
    const lift = live && w!.motion === 'wzdluz' ? smooth(((tt % T) / T - 0.8) / 0.08) * (1 - smooth(((tt % T) / T - 0.92) / 0.08)) : 0; if (lift && (tt % T) / T > 0.86) k = -1;
    const breathe = live && this.press === null ? 1 + 0.06 * Math.sin(t * 1.2) + (w!.motion === 'ugniatanie' ? 0.35 * Math.sin(tt * 1.5 + 1.2) : 0) : 1;
    for (let i = 0; i < 4; i++) this.u.uD.value[i]!.w = 0;
    this.hands.forEach((h) => { h.fade = 0; h.short = false; }); this.helpers(); const crew: Reach[] = [];
    this.contacts.forEach((c, i) => {
      const ph = tt * 1.25 + (i ? Math.PI : 0), up = w?.two && live ? Math.max(0, Math.sin(ph)) : 0; const kk = w?.two ? (live ? -Math.cos(ph) : 0) : w?.cross ? (live ? -1 + 2 * smooth((tt % 26) / 20) : 0) : k; const x = ((kk + 1) / 2) * (c.path.length - 1), a = Math.min(c.path.length - 2, Math.floor(x)); const s = c.path[a]!.clone().lerp(c.path[a + 1]!, x - a), cd = c.ds ? c.ds[a]!.clone().lerp(c.ds[a + 1]!, x - a).normalize() : c.d; if (c.turn && live) s.addScaledVector(c.turn, Math.cos(tt * 1.5) * smooth(tt)); /* Ugniatanie: jedna dłoń chwyta, unosi mięsień od kości i oddaje go drugiej. */ const amp = w?.two ? this.pressNow * (0.003 - 0.024 * up) : c.amp * this.pressNow * breathe * (1 - lift);
      this.u.uC.value[i]!.set(s.x, s.y, s.z, c.r); this.u.uD.value[i]!.set(cd.x, cd.y, cd.z, amp); if (!w || !this.show.hands) return;
      const side: Side = w.cross ? (i === (w.side === 'R' ? 0 : 1) ? 'L' : 'R') : w.both || w.grip === 'kolyska' || w.grip === 'oburacz' || w.two ? (i ? 'L' : 'R') : w.side; const at = s.clone().addScaledVector(cd, amp - 0.11 * (1 - enter) - 0.03 * lift); const from = c.ds ? this.behind(c, a, cd, side)  : this.reach(c.path[c.path.length >> 1]!, c.d, w, w.two || w.grip === 'oburacz' ? w.side : side); if (w.two) { if (s.y > 0.42 && s.y < 0.8) from.y = 0.45; /* udo: przedramiona od strony biodra, więc palce patrzą w stronę kolana */ from.applyAxisAngle(c.d, (i ? 1 : -1) * 12 * D); } if (w.cross) from.set(w.side === 'R' ? -0.72 : 0.72, i ? 1 : -1, this.show.pose === 'brzuch' ? -0.55 : 0.55); const R = side === 'R';
      const g = w.two ? 'chwyt' : w.grip === 'kciuki' ? 'kciuk' : w.grip === 'kolyska' ? 'opuszki' : w.grip === 'oburacz' ? 'dlon' : w.grip; const flip = w.grip === 'przedramie' || (HOOD(w) && this.show.pose === 'brzuch') || (this.swap === w && w.grip === 'kciuki') ? !R : R; const h = this.hands[flip ? 0 : 1]!, def = g === 'opuszki' && w.point.startsWith('zwacz') ? POSES.dwie : POSES[g]; const goalFrom = (j: number, e: THREE.Vector3) => (c.ds ? this.behind(c, j, e, side) : from); this.lay(h, def, c, x, w.two ? (live ? smooth(up * 1.6) : 0.4) : null, goalFrom, at, cd, from, ''); h.fade = enter; const still = cd.clone().multiplyScalar(0.11 * (1 - enter) + 0.03 * lift).add(c.path[c.path.length >> 1]!).sub(s); crew.push({ side: flip ? 'L' : 'R', elbow: h.elbow.clone().add(still), wrist: h.wrist.clone().add(still) }); this.point2(i, c, { at: s, d: cd, from, on: enter * (0.35 + 0.65 * this.pressNow) }, up, t);
      if (w.grip === 'kciuki') { const o = this.hands[flip ? 1 : 0]!; const turned = from.clone().applyAxisAngle(c.d, (flip ? 1 : -1) * 55 * D); this.lay(o, POSES.kciuk, c, x, null, () => turned, at.clone().addScaledVector(c.d, -0.0165), c.d, turned, 'b'); o.fade = enter; crew.push({ side: flip ? 'R' : 'L', elbow: o.elbow.clone().add(still), wrist: o.wrist.clone().add(still) }); }
    });
    this.crew(crew); this.signs.size = Math.max(1, Math.min(2.6, this.cur.d / 0.85)); this.clues();
    const pulse = this.show.ring && !this.calm; if (pulse) this.ring.scale.setScalar(1 + 0.09 * Math.sin(performance.now() / 260));
    return (live && !this.paused) || !!pulse || (!this.paused && Math.abs(target - this.pressNow) > 0.002);
  }
  /** Zdanie o tym, gdzie stoi pomagający: po której stronie osoby i przy której części ciała. */
  onCrew: ((where: string) => void) | null = null; private standing2: { n: Reach[]; go: THREE.Vector3 } | null = null;
  whereabouts(): string {
    const p = this.person.pose; if (!p) return ''; const w = (x: number, y: number, z = 0) => { const v = new THREE.Vector3(x, y, z); return (this.rig.on ? this.rig.carry(v) : v).applyMatrix4(this.man.matrixWorld); }, mid = w(0, 0.95), top = w(0, 1.62), low = w(0, 0.06), across = w(-0.1, 0.95).sub(mid).normalize(), right = across.clone().setY(0).normalize(), axis = top.clone().sub(mid);
    const verb = p.legs === 'siedzi' ? 'Siedzisz' : p.legs === 'kleczy' ? 'Klęczysz' : 'Stoisz', off = p.hips.clone().sub(mid).setY(0), side = off.dot(right); if (this.spot === 'glowa') return `${verb} za głową osoby`; const hand = side > 0 ? 'po prawej stronie osoby' : 'po lewej stronie osoby';
    if (Math.abs(axis.y) > axis.length() * 0.7) { const front = w(0, 0.95, 0.1).sub(mid).setY(0).normalize(), f = off.dot(front); return `${verb} ${Math.abs(f) > Math.abs(side) ? (f > 0 ? 'przodem do osoby' : 'za plecami osoby') : hand}`; }
    const a = low.clone().setY(0), b = top.clone().setY(0), l = b.distanceTo(a), t = (p.hips.clone().setY(0).sub(a).dot(b.clone().sub(a)) / (l * l)) * 1.56 + 0.06, near = t < 0.2 ? 'przy stopach' : t < 0.42 ? 'przy łydce' : t < 0.6 ? 'przy kolanie' : t < 0.84 ? 'przy udzie' : t < 1.08 ? 'przy biodrze' : t < 1.2 ? 'przy pasie' : t < 1.55 ? 'przy barku' : 'przy głowie';
    if (Math.abs(across.y) > 0.6) { const f = off.dot(w(0, 0.95, 0.1).sub(mid).setY(0).normalize()); if (Math.abs(f) > 0.3) return `${verb} ${f > 0 ? 'od strony brzucha osoby' : 'za plecami osoby'}, ${near}`; } else if (Math.abs(side) >= 0.3) return `${verb} ${hand}, ${near}`;
    return t > 1.2 ? `${verb} za głową osoby` : `${verb} przy stopach osoby`;
  }
  /** Podgląd w rogu: cały stół i Ty przy nim. Rysowany raz na krok, więc nie obciąża telefonu. */
  onPeek: (() => void) | null = null; private small: { el: HTMLElement; to: CanvasRenderingContext2D; key: unknown } | null = null;
  private peek(): { x: number; y: number; w: number; h: number } | null {
    const on = !!this.onPeek && !!this.person.pose && !!this.standing2 && this.crewKey !== null && this.poseK === 1 && this.k >= 1 && this.cur.d < 1.9 && this.show.hands && this.h - this.inset.bottom > 300, was = this.small; if (!on || (was?.key !== this.crewKey && this.workT < 1.5 && !this.show.move)) { if (was) was.el.style.display = 'none'; return null; }
    if (!this.small) { const el = document.createElement('div'), c = document.createElement('canvas'), t = document.createElement('div'); el.className = 'peek'; c.width = c.height = 208; t.textContent = 'Tu stoisz'; el.append(c, t); el.addEventListener('click', () => this.onPeek?.()); this.overlay.append(el); this.small = { el, to: c.getContext('2d')!, key: null }; }
    const q = this.small; if (q.key !== this.crewKey) {
      q.key = this.crewKey; const P = 208, r = this.r, pr = r.getPixelRatio(), v = this.whole(this.goal), e = v.el * D, a = v.az * D, cam = new THREE.PerspectiveCamera(33, 1, 0.05, 30); cam.position.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(v.d).add(v.t); cam.position.y = Math.min(2.6, cam.position.y); cam.lookAt(v.t); cam.updateMatrixWorld(true);
      this.person.hold(this.standing2!.n, 1, this.standing2!.go); this.signs.group.visible = this.ring.visible = false; this.props.near(false); r.shadowMap.needsUpdate = true; r.setViewport(0, 0, P / pr, P / pr); r.render(this.world, cam); q.to.drawImage(this.canvas, 0, this.canvas.height - P, P, P, 0, 0, P, P); r.setViewport(0, 0, this.w, this.h);
      this.person.hold(this.standing2!.n, smooth(this.mate), this.standing2!.go); this.signs.group.visible = true; this.ring.visible = !!this.show.ring && this.show.layer === 0 && !this.show.move; this.props.near(this.cur.d <= 2.4); r.shadowMap.needsUpdate = true;
    }
    const legs = this.person.pose!.legs, t = legs === 'siedzi' ? 'Tu siedzisz' : legs === 'kleczy' ? 'Tu klęczysz' : 'Tu stoisz'; if (q.el.lastChild!.textContent !== t) q.el.lastChild!.textContent = t;
    // Podgląd siada w tym dolnym rogu, w którym nie zasłania dłoni. Raz wybrany róg zostaje do zmiany kroku albo ujęcia.
    const y = this.h - this.inset.bottom - 124 - 10, sides = [this.w - this.inset.right - 104 - 10, 10], turn = `${this.crewKey}|${Math.round(this.cur.az / 30)}|${Math.round(this.cur.d * 4)}`; if (this.sat.key !== turn) {
      const at = this.hands.flatMap((h) => { if (h.fade < 0.3) return []; const l: Label = { at: new THREE.Vector3(), text: '', who: h === this.hands[0] ? 'R' : 'L' }; if (!this.track2(l)) return []; const e = l.at.applyMatrix4(this.man.matrixWorld).project(this.cam); return [{ x: ((e.x + 1) / 2) * this.w, y: ((1 - e.y) / 2) * this.h }]; });
      const near = (x: number) => at.reduce((n, p) => n + Math.max(0, 1 - Math.hypot(Math.max(x - p.x, 0, p.x - x - 104), Math.max(y - p.y, 0, p.y - y - 124)) / 70), 0); if (at.length) { this.sat = { key: turn, i: near(sides[0]!) > near(sides[1]!) + 0.15 ? 1 : 0 }; } }
    const x = sides[this.sat.i]!; q.el.style.display = ''; q.el.style.transform = `translate(${x}px,${y}px)`; return { x, y, w: 104, h: 124 };
  }
  private sat = { key: '', i: 0 };
  /** Kierunek od kamery w układzie ciała. */
  private eye(at: THREE.Vector3): THREE.Vector3 { const m = this.man.matrixWorld; return at.clone().applyMatrix4(m).sub(this.cam.position).normalize().transformDirection(m.clone().invert()); }
  /** Znak przy dłoni, która teraz pracuje: w głąb, po skórze, w poprzek, w kółko albo do góry. */
  private point2(i: number, c: Contact, t: Touch, up: number, time: number): void {
    const w = this.show.work!, id = `praca${i}`; if (this.track.children.length || w.grip === 'kolyska') return;
    if (w.grip === 'szczypta' && !w.two) { const h = this.hands[(w.both ? i === 0 : w.side === 'R') ? 0 : 1]!; this.signs.squeeze(id, h.tip('kciuk'), h.tip('wskazujacy'), this.eye(t.at), t.on, time); return; }
    if (w.two) { this.signs.press(id, { ...t, on: up * t.on }, time, this.eye(t.at), true); return; }
    const a = c.path[0]!, b = c.path[c.path.length - 1]!, ax = b.clone().sub(a), len = ax.length(); if (len > 1e-4) ax.divideScalar(len);
    if (w.cross) { this.signs.road(id, [0.03, 0.055, 0.08].map((k) => b.clone().addScaledVector(ax, k + 0.03).addScaledVector(c.d, -0.012)), t.on); return; }
    if (w.motion === 'wzdluz') this.signs.road(id, c.path.map((p) => p.clone().addScaledVector(c.d, -0.006)), t.on); else if (w.motion === 'w-poprzek') this.signs.rub(id, t, ax, time); else if (w.motion === 'ugniatanie') this.signs.rub(id, w.point.startsWith('skroniowy') ? { ...t, at: t.at.clone().addScaledVector(t.from.clone().addScaledVector(t.d, -t.from.dot(t.d)).normalize(), -0.045) } /* obok palców, nie na nich */ : t, null, time); else if (w.motion !== 'trzymanie') this.signs.press(id, t, time, this.eye(t.at));
  }
  /** Osoba na modelu jako kilka kul: sylwetka pomagającego nie może w nie wejść. */
  private solid(): [THREE.Vector3, number][] { const m = this.man.matrixWorld, c = this.show.move; const arms = (): [THREE.Vector3, number][] => ([-1, 1] as const).flatMap((s) => ([[0.24, 1.06, 0.01, 0.05], [0.265, 0.93, 0.05, 0.05], [0.285, 0.8, 0.07, 0.06], [0.29, 0.7, 0.07, 0.05]] as const).map(([x, y, z, r]): [THREE.Vector3, number] => { const v = new THREE.Vector3(x * s, y, z); return [(this.rig.on ? this.rig.carry(v) : v).applyMatrix4(m), r]; })); let far: [THREE.Vector3, number][] = []; if (c?.hands && this.rig.on) { const t = this.moveT / c.dur; for (const k of [0.2, 0.45]) { this.rig.set(c.pose(k)); far = far.concat(arms()); } this.rig.set(c.pose(t)); } else far = arms(); return far.concat(([[0, 1.66, 0.03, 0.12], [0, 1.46, 0, 0.09], [0, 1.32, 0.02, 0.15], [0, 1.12, 0.02, 0.14], [0, 0.95, 0, 0.16], [-0.1, 0.72, 0.01, 0.09], [0.1, 0.72, 0.01, 0.09], [-0.09, 0.5, 0.02, 0.07], [0.09, 0.5, 0.02, 0.07], [-0.09, 0.25, 0, 0.06], [0.09, 0.25, 0, 0.06]] as const).map(([x, y, z, r]) => { const v = new THREE.Vector3(x, y, z); return [(this.rig.on ? this.rig.carry(v) : v).applyMatrix4(m), r] as [THREE.Vector3, number]; })); }
  private roles(m: Move): Role[] { const was = this.rig.last, c = (t: number) => { this.rig.set(m.pose(t)); return m.hands!.map((x) => this.rig.carry(new THREE.Vector3(...x.at))); }, a = c(0), far = a.map(() => 0); for (const t of [0.25, 0.4, 0.55]) c(t).forEach((p, i) => (far[i] = Math.max(far[i]!, p.distanceTo(a[i]!)))); this.rig.set(was); return m.hands!.map((_, i) => plan(m, i, far[i]!)); }
  /** Znaki przy ruchu nagranym jako klip: co robią dłonie i którędy rusza się ciało. */
  private moveFor: Move | null = null; private plans: Role[] = [];
  private clues(): void {
    const m = this.show.move, skin = this.show.layer === 0 || !!m?.hands; if (m !== this.moveFor) { this.moveFor = m; this.signs.clear(); this.signs.arc(m); this.plans = m?.hands?.length ? this.roles(m) : []; } if (!m || !this.rig.on) return; const k = this.moveT / m.dur, live = !this.show.trace; this.signs.body(k, live && skin && this.show.hands && !m.hands?.some((x) => x.opor && k > x.opor[0] && k < x.opor[1]), this.signs.mid ? this.eye(this.signs.mid) : null);
    m.hands?.forEach((x, i) => {
      const id = `ruch${i}`, q = this.plans[i]!, twice = i > 0 && Math.hypot(...x.at.map((v, e) => v - m.hands![0]!.at[e]!)) < 0.04, seen = live && !m.probe && !x.lies && !twice && (q.kind !== 'trzyma' || q.push) && (!x.show || x.show(k) > 0.3) && (!x.opor || (k > x.opor[0] && k < x.opor[1])) && (!Array.isArray(x.pcha) || (k > x.pcha[0] && k < x.pcha[1])); if (!seen) { this.signs.hide(id); return; } const on = q.max > 0.001 ? 0.25 + 0.75 * Math.min(1, x.dent!(k) / q.max) : 1;
      if (q.kind === 'jazda' && x.slide) { const go = x.slide((k + 0.01) % 1), now = x.slide(k), a = q.path[0]!, b = q.path[q.path.length - 1]!; if ([0, 1, 2].reduce((s, e) => s + (go[e]! - now[e]!) * (b[e]! - a[e]!), 0) < -1e-7) { this.signs.hide(id); return; } /* w drodze powrotnej strzałka znika */ }
      if (q.kind === 'jazda') { const n = new THREE.Vector3(...x.push).normalize(); this.signs.moving(id, longer(q.path.map((p) => this.rig.carry(new THREE.Vector3(...p).addScaledVector(n, -0.008))), 0.13 * Math.max(1, this.goal.d / 1.1)), on); return; }
      const g = this.touch(m, x, i, k), t: Touch = x.opor ? { at: g.at.clone().addScaledVector(g.d, -0.055).add(new THREE.Vector3(0, 0.085, 0)), d: g.d.clone().negate(), from: g.from, on } : { at: x.pcha ? g.at.clone().addScaledVector(g.d, -0.05) : g.at, d: g.d, from: g.from, on }; if (q.kind === 'kolko') this.signs.rub(id, t, null, this.moveT, x.own ? 0.55 : 1); else this.signs.press(id, t, this.moveT, this.eye(g.at), false, !!x.opor && !x.own);
    });
  }
  /** Kładzie dłoń na skórze w tym miejscu drogi: ułożenie liczy w kilku miejscach i przechodzi między nimi płynnie. */
  private lay(h: Hand, p: PoseDef, c: Contact, x: number, up: number | null, from: (j: number, d: THREE.Vector3) => THREE.Vector3, at: THREE.Vector3, d: THREE.Vector3, f: THREE.Vector3, tag: string): void {
    const n = c.path.length - 1, same = c.path.every((q) => q.distanceTo(c.path[0]!) < 0.003), N = same ? 1 : Math.max(5, Math.ceil(n / 5) + 1), id = `${tag}${h.left ? 'L' : 'R'}`;
    const row = (lift: 0 | 1) => this.settler.among(c, `${id}|${lift}`, N, N > 1 ? (x / n) * (N - 1) : 0, false, (i, near) => { const j = N > 1 ? Math.round((i / (N - 1)) * n) : 0, e = c.ds?.[j] ?? c.d, amp = up === null ? c.amp : lift ? -0.021 : 0.003, s = c.path[j]!, o = s.clone().addScaledVector(e, amp - (tag ? 0.0165 : 0)), g = from(Math.min(j, n - 1), e); const other = up === null ? [] : this.contacts.filter((q) => q !== c).map((q) => ({ at: q.path[q.path.length >> 1]!, d: q.d, r: q.r, deep: lift ? 0.003 : -0.021 })); return h.settle(p, o, e, g, this.settler.around('stoi', o, e, g, [{ at: s, d: e, r: c.r, deep: amp }, ...other], undefined, true), false, near); });
    h.pose(p, this.settler.ease(h, c, up === null ? row(0) : mix(row(0), row(1), up), this.dt), at, d, f);
  }
  /** Przy czym stoi osoba, której dłonie widać. */
  private get spot(): Place | null { const s = this.show; if (!s.hands) return null; return s.move ? (s.move.hands && !s.move.probe && !this.held ? s.move.place ?? null : null) : s.rub ? (ZONES[s.rub.zone].stoj === 'glowa' ? 'glowa' : 'stol') : s.work ? (s.pose === 'stoi' ? null : s.work.grip === 'kolyska' || (s.pose === 'plecy' && HEADSIDE.test(s.work.point)) ? 'glowa' : 'stol') : null; }
  private floored = false;
  /** Masaż na macie zamiast na stole: podłoga podchodzi pod osobę, a masażysta klęka. */
  podloga(on: boolean): void { if (on === this.floored) return; this.floored = on; this.crewKey = null; this.room.ground(this.ground); this.stand(); this.state(); this.invalidate(); }
  /** Wysokość podłogi: pod matą, gdy masaż jest na podłodze. */
  private get ground(): number { const s = this.show; return !this.floored ? 0 : s.rub ? TOP - 0.075 : s.move?.place === 'stol' ? 0.541 : 0; }
  /** Sylwetka terapeuty: miejsce wybierane raz dla każdego ułożenia rąk, potem ramiona idą za dłońmi. Z bliska znika, żeby nic nie zasłaniać. */
  private crew(goal: Reach[]): void {
    const at = this.spot, key = this.show.move?.id ?? this.show.rub ?? this.show.work ?? null, m = this.man.matrixWorld; if (!at || this.poseK < 1) { if (this.person.pose) this.person.stand(null, 0); this.crewKey = null; return; }
    const now = this.seen(); if (this.show.move) goal = this.seen(); this.man.updateMatrixWorld(); const w = (l: Reach[]) => l.map((x) => ({ side: x.side, elbow: x.elbow.applyMatrix4(m), wrist: x.wrist.applyMatrix4(m) })); const mean = (l: Reach[]) => l.reduce((s, x) => s.add(x.elbow), new THREE.Vector3()).divideScalar(l.length || 1);
    const g = w(goal), n = w(now); if (this.crewKey !== key && g.length) { this.crewKey = key; const all = this.show.move ? w(this.sweep(this.show.move)) : g, solid = this.solid(), sit = this.show.move?.kleczy || this.ground ? 'kleczy' as const : this.show.work?.grip === 'oburacz' && this.show.work.point === 'dlon', put = this.show.move?.props?.some((p) => (p.kind === 'mata' && p.long === 'x') || (p.kind === 'poduszka' && p.size[0] > 1.5)) ? stanceAlongX : (a: Reach[], b: Place, c: number, d: [THREE.Vector3, number][]) => stance(a, b, c, d, sit), fl = this.ground, first = put(g, at, fl, solid), far = stretch(first, all) > 0.52; this.person.stand(far ? put(all, at, fl, solid) : first, fl); this.crewAt.copy(mean(far ? all : g)); this.uncross(g, key); this.onCrew?.(this.whereabouts()); } if (!n.length) return; const go = mean(n).sub(this.crewAt).setY(0), f = this.person.pose?.face; if (f) go.addScaledVector(f, -go.dot(f)); this.standing2 = { n, go: go.multiplyScalar(0.85) }; this.person.hold(n, smooth(this.mate), this.standing2.go);
  }
  private seen(): Reach[] { return this.hands.flatMap((h, i): Reach[] => (h.root.visible ? [{ side: i ? 'L' : 'R', elbow: h.elbow.clone(), wrist: h.wrist.clone() }] : [])); }
  /** Gdzie są ręce przez cały ruch, a nie tylko w pierwszej chwili: stamtąd terapeuta musi dosięgnąć także na końcu. */
  private sweep(m: Move): Reach[] { const t = this.moveT, out: Reach[] = [], at = (x: number) => { this.moveT = x; this.rig.set(m.pose(x / m.dur)); this.helpers(); }; for (const k of [0, 0.2, 0.4, 0.6, 0.8]) { at(k * m.dur); out.push(...this.seen()); } at(t); return out; }
  /** Dwie dłonie na jednym mięśniu: prawa ma być po prawej ręce osoby, która pracuje, inaczej skrzyżowałaby ramiona. */
  private uncross(g: Reach[], key: unknown): void { const w = this.show.work, f = this.person.pose?.face, r = g.find((x) => x.side === 'R'), l = g.find((x) => x.side === 'L'); if (!w || !f || !r || !l || !(w.two || w.cross || w.grip === 'kciuki') || this.crossed === key) return; const thumbs = w.grip === 'kciuki', d = thumbs ? r.elbow.clone().sub(l.elbow) : r.wrist.clone().sub(l.wrist); if (d.dot(f.clone().cross(new THREE.Vector3(0, 1, 0))) < -0.02) { this.crossed = key; if (thumbs) this.swap = key; else this.contacts.reverse(); this.crewKey = null; this.invalidate(); } }
  private swap: unknown = null;
  private crossed: unknown = null;
  private crewKey: unknown = null; private crewAt = new THREE.Vector3();
  /** Kamera nie patrzy na leżącą osobę przez plecy terapeuty. */
  private past(az: number, t: THREE.Vector3): number {
    if (!this.spot) return az; if (this.poseK < 1) { /* osoba dopiero się kładzie: licz tak, jakby już leżała */ const k = this.poseK, f = this.poseFrom; this.poseK = 1; this.stand(); this.crewKey = this.crossed = null; const a = this.past(az, t); this.poseK = k; this.poseFrom = f; this.stand(); return a; }
    if (!this.person.pose || this.crewKey !== (this.show.move?.id ?? this.show.rub ?? this.show.work)) { if (this.show.move) this.moveNext = true; this.moving(0); this.animate(0); } const p = this.person.pose; if (!p) return az; const a = Math.atan2(p.hips.x - t.x, p.hips.z - t.z) / D; let best = az, low = 1e9; for (let k = -150; k <= 180; k += 10) { const g = Math.abs(((az + k - a + 540) % 360) - 180), c = Math.abs(k) + (g < 72 ? (72 - g) * 4 : g > 150 ? (g - 150) * 0.5 : 0); if (c < low) { low = c; best = az + k; } } return best;
  }
  /** Przy długim ruchu przedramię jest za dłonią, a palce patrzą w stronę jazdy. */
  private behind(c: Contact, a: number, d: THREE.Vector3, side: Side): THREE.Vector3 { const n = c.path.length - 1, t = c.path[Math.min(n, a + 3)]!.clone().sub(c.path[Math.max(0, a - 3)]!).normalize(); return t.negate().addScaledVector(d, -0.55).add(new THREE.Vector3(side === 'R' ? -0.2 : 0.2, 0, 0)); }
  /** Skąd sięga terapeuta: z boku stołu, a do głowy i karku od szczytu. */
  private reach(s: THREE.Vector3, d: THREE.Vector3, w: Work, side: Side): THREE.Vector3 {
    const x = side === 'R' ? -1 : 1; const out = this.show.pose === 'brzuch' ? -1 : 1; if (HOOD(w)) return out < 0 ? new THREE.Vector3(-x, 0.8, 0.25) : new THREE.Vector3(x * 0.1, 0.4, 1); if (w.grip === 'kolyska') return new THREE.Vector3(x * 0.12, 1, -0.05); if (w.from && w.to && w.grip === 'dlon' && s.y < 0.8) return new THREE.Vector3(x * 0.22, w.to[2] > w.from[2] ? -1 : 1, 0.42 * out); /* długi ruch po nodze: przedramię za dłonią, palce w stronę jazdy, więc nie zaglądają na wewnętrzną stronę uda */ if (w.both && s.y > 0.3 && s.y < 1.3) return new THREE.Vector3(s.x < 0 ? -0.6 : -0.12, -1, 0.42 * out); if (d.x * x > 0.45) return new THREE.Vector3(x * 0.1, -0.5, out);
    if (s.y > 1.3) return new THREE.Vector3(x * 0.45, 1, 0.1 * out); if (Math.abs(d.x) > 0.8 && this.show.pose !== 'stoi') return new THREE.Vector3(x * 0.2, -0.55, out); if (w.grip === 'nasada' && this.show.pose === 'brzuch' && Math.abs(s.x) < 0.09 && s.y > 0.85 && s.y < 1.12) return new THREE.Vector3(-x, -0.35, 0.55 * out); /* krzyż: nasada obok kręgosłupa, palce w stronę boku, stoi się po drugiej stronie */ if (w.grip === 'przedramie' && this.show.pose === 'brzuch' && Math.abs(s.x) < 0.06 && s.y > 0.85 && !w.point.startsWith('posladkowy')) return new THREE.Vector3(x * 0.12, -1, 0.3 * out); /* przy kręgosłupie przedramię leży wzdłuż wałka, nigdy w poprzek kolców */ if (w.grip === 'przedramie' || w.grip === 'lokiec') return new THREE.Vector3(x, 0.15, 0.25 * out); return new THREE.Vector3(x, -0.35, 0.25 * out);
  }

  /* ---------- kamera ---------- */
  look(v: Look, cut = false): void { this.home = v; this.over = 0; this.wait = 0; this.closeUp = null; if (this.low) { this.low = false; this.room.table.visible = this.show.pose !== 'stoi'; } this.onLook?.(); this.setMoved(false); const c = this.toCam(v); this.go(v.az === undefined && v.n ? this.seek(c, v.see ?? [{ p: v.at, n: v.n }]) : c, cut || this.calm ? 0 : 1.1); }
  /** Cała sylwetka z tej samej strony, z której patrzymy z bliska. */
  private whole(c: Cam): Cam {
    const at = (x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z); return this.toWorld(this.rig.on ? this.rig.carry(v) : v); }, a = at(0, 1.62, 0.02), b = at(0, 0.02, 0.05).lerp(at(-0.1, 0.03, 0.1), 0.5); return { t: a.clone().add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, this.spot ? 0.12 : 0, 0)).lerp(this.beside(a, b), this.spot ? 0.36 : 0), az: this.past(c.az, a.clone().lerp(b, 0.5)), el: Math.max(4, Math.min(this.spot ? 24 : 46, c.el)), d: Math.min(3.9, 1.35 + a.distanceTo(b) * 1.2 + (this.spot ? 0.4 : 0)) + (this.spot && this.person.pose ? 0.45 * Math.max(0, Math.hypot(this.person.pose.hips.x, this.person.pose.hips.z) - 0.7) : 0) };
  }
  /** Środek tułowia osoby, która pracuje, żeby zmieściła się w kadrze. */
  private beside(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 { const m = a.clone().lerp(b, 0.5); this.past(0, m); const p = this.person.pose; return p ? p.hips.clone().setY(1) : m; }
  /** Kamera jest już tuż przy ciele, więc następne stuknięcie nie musi jej ruszać. */
  get close(): boolean { return this.goal.d < 0.95 && this.cur.d < 1.1; }
  /** Jeden palec przesuwa ciało zamiast je obracać. */
  hand = false; private over = 0; private tall = true;
  /** Odległość kamery: ponad metr znaczy, że widać większą część ciała. */
  get near(): boolean { return this.goal.d < 1.35 && this.cur.d < 1.6; }
  /** Najazd na stuknięte miejsce, z tej samej strony, z której patrzy człowiek. */
  zoomTo(p: THREE.Vector3, turn = 0, n?: THREE.Vector3): void {
    this.setMoved(true); const c = { ...this.cur, az: this.cur.az + turn }, w = (v: THREE.Vector3) => this.toWorld(this.rig.on ? this.rig.carry(v) : v), t = w(p);
    if (n) { // miejsce na krawędzi sylwetki: obróć je do oka, u leżącej osoby także od góry
      const out = w(p.clone().addScaledVector(n, 0.02)).sub(t).normalize(), lie = this.show.pose !== 'stoi';
      if (!lie) { const off = ((((c.az - Math.atan2(out.x, out.z) / D) % 360) + 540) % 360) - 180; if (Math.abs(off) > 45) c.az -= off - Math.sign(off) * 45; }
      else { const eye = new THREE.Vector3(Math.sin(c.az * D) * Math.cos(c.el * D), Math.sin(c.el * D), Math.cos(c.az * D) * Math.cos(c.el * D)), far = eye.angleTo(out) / D; if (far > 38) { eye.lerp(out, 1 - 38 / far).normalize(); c.el = Math.max(14, Math.min(80, Math.asin(eye.y) / D)); const az = Math.atan2(eye.x, eye.z) / D; c.az += ((((az - c.az) % 360) + 540) % 360) - 180; } }
    }
    this.go({ ...c, t, d: 0.72 }, this.calm ? 0 : 0.8);
  }
  /** Czy kamera patrzy na tył stojącej osoby. */
  get rear(): boolean { return Math.cos(this.cur.az * D) < 0; } onRear: ((rear: boolean) => void) | null = null; private wasRear = false;
  /** Druga strona stojącego ciała na tej samej wysokości i z tej samej odległości. */
  face(rear: boolean): void { this.setMoved(true); this.go({ ...this.cur, az: rear ? 180 : 0, t: this.cur.t.clone().setZ(0.02) }, this.calm ? 0 : 0.9); }
  /** Przełącza całą postać i zbliżenie. */
  far(on: boolean): void { const c = this.goal; if (on) { this.closeUp = { ...c, t: c.t.clone() }; this.go(this.whole(c), this.calm ? 0 : 0.9); } else if (this.closeUp) this.go(this.closeUp, this.calm ? 0 : 0.9); }
  /** Głowa w dłoniach od spodu, bez stołu: tylko stąd widać, gdzie leżą opuszki. */
  below(on: boolean): void { const w = this.show.work; if (!w || on === this.low) return; if (on) { const p = this.point(w.point, w.side).s; this.look({ at: new THREE.Vector3(0, p.y + 0.055, p.z), az: 90, el: -52, d: 0.6 }); this.set({ marks: (['R', 'L'] as const).map((x) => ({ at: this.point(w.point, x).s, r: 0.011, color: '#c2362b', a: 0.95, style: 0 as const })) }); } else { this.set({ marks: [] }); this.lookAtPoint(w.point, w.side, w, 0.95); } this.low = on; this.stand(); this.invalidate(); }
  private low = false;
  private closeUp: Cam | null = null;
  private cover: { key: string; mesh: THREE.Mesh | null } = { key: '', mesh: null };
  /** Początek pokazu: najpierw chwila na całe ciało, żeby było wiadomo, gdzie jesteśmy, potem najazd. Palec czeka. */
  intro(): void { if (this.calm) return; const near = this.goal, w = this.whole(near); this.cur = w; this.from = { ...w, t: w.t.clone() }; this.goal = near; this.kDur = 1.5; this.k = -0.75; this.wait = 2.6; this.invalidate(); }
  private wait = 0;
  /** Najazd na miejsce wewnątrz ciała, bez zmiany kadru, do którego wraca „Wróć”. */
  closer(p: THREE.Vector3, n: THREE.Vector3, d: number): void { const c = this.toCam({ at: p, n, d }); this.setMoved(true); this.go(c, this.calm ? 0 : 0.8); }
  recenter(): void { if (this.home) this.look(this.home); }
  private toCam(v: Look): Cam {
    const lie = this.show.pose !== 'stoi', t = this.toWorld(v.at); if (v.az !== undefined && v.el !== undefined) return { t, az: v.az, el: v.el, d: v.d };
    const n = (v.n ?? new THREE.Vector3(0, 0, 1)).clone().applyQuaternion(this.pose(this.show.pose).q).normalize(); if (!lie) { n.y += 0.12; n.normalize(); return { t, az: Math.atan2(n.x, n.z) / D, el: Math.max(-12, Math.min(50, Math.asin(n.y) / D)), d: v.d }; }
    // Leżące ciało: patrzymy trochę z ukosa, znad tkanki i zza przedramienia, żeby dłoń nie zasłaniała miejsca.
    const c = n.clone(); if (v.away) { const f = v.away.clone().applyQuaternion(this.pose(this.show.pose).q); f.y = 0; f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() > 1e-4) c.addScaledVector(f.normalize(), -1.05); c.z += 0.18; } else if (v.steep) c.z += 0.16; else { c.z += 0.5; c.x += Math.abs(n.x) < 0.25 ? (t.x < 0 ? 0.35 : -0.35) : 0; }
    if (n.y < -0.2) { c.set(t.x <= 0.02 ? -1 : 1, 0.2, -0.45); } if (c.y < 0.3) c.y = n.y < -0.2 ? 0.2 : 0.3; c.normalize(); return { t, az: Math.atan2(c.x, c.z) / D, el: Math.max(7, Math.min(v.steep ? 84 : 74, Math.asin(c.y) / D)), d: v.d };
  }
  /** Gotowe ujęcie na punkt pracy: kamera omija przedramię terapeuty. */
  lookAtPoint(id: string, side: Side, w: Work | null, d = 0.72, cut = false): void { const p = this.point(id, side), n = p.d.clone().negate(); if (w?.grip === 'kolyska' && this.show.pose === 'plecy') { /* głowa w dłoniach: z boku i od szczytu, żeby widać było twarz, palce pod czaszką i przedramiona na stole, a bark nie zasłaniał */ const c = new THREE.Vector3(-0.8, 0.62, 0).applyQuaternion(this.pose('plecy').q); this.look({ at: new THREE.Vector3(0, p.s.y + 0.06, p.s.z + 0.04), az: Math.atan2(c.x, c.z) / D, el: 24, d: Math.max(1.05, d) }, cut); return; } if (w?.grip === 'opuszki' && this.show.pose === 'plecy' && /^(zwacz|skroniowy)/.test(id)) { const sk = id.startsWith('sk'); /* od strony stóp i z góry: strzałka idzie w policzek, a nie wzdłuż palców, i nie zasłania opuszek */ this.look({ at: p.s, az: (side === 'L' ? -1 : 1) * (sk ? -66 : 14), el: sk ? 38 : 40, d: 0.72 }, cut); return; } if (w && !w.both && w.grip === 'szczypta' && this.show.pose === 'plecy' && /^(trapez-1|bark-gora)$/.test(id)) { /* fałd nad barkiem: z boku i z góry, bo zza czubka głowy zasłania go czaszka */ this.look({ at: p.s, az: side === 'L' ? 58 : -58, el: 44, d: Math.max(0.85, d) }, cut); return; } if (w?.via) { const v = w.via.map((q) => toScene([w.both ? 0 : q[0] * (side === 'L' ? -1 : 1), q[1], q[2]])), len = v[0]!.distanceTo(v.at(-1)!); this.look({ at: v[0]!.clone().lerp(v.at(-1)!, 0.5), n, d: Math.max(0.85, 0.62 + len * 1.25) }, cut); return; } const cr = w?.grip === 'kolyska' || !!w?.both; if (w?.both) { n.x *= 0.15; if (p.s.y > 1.2 && Math.abs(n.z) < 0.6) n.z = this.show.pose === 'brzuch' ? -0.9 : 0.9; } const pair = w?.two && this.show.work === w && this.contacts.length === 2 ? this.contacts.map((c) => c.path[c.path.length >> 1]!) : null; this.look({ at: pair ? pair[0]!.clone().lerp(pair[1]!, 0.62) : cr ? new THREE.Vector3(0, p.s.y, p.s.z) : p.s, n, d: pair ? Math.min(d, 0.72) : d, ...(w ? { away: this.reach(p.s, p.d, w, side) } : {}) }, cut); }
  private go(c: Cam, dur: number) { const a = this.cur; let daz = (c.az - a.az) % 360; if (daz > 180) daz -= 360; if (daz < -180) daz += 360; this.goal = { ...c, az: a.az + daz }; this.from = { ...a, t: a.t.clone() }; this.k = dur ? 0 : 1; this.kDur = dur || 1; if (!dur) { this.cur = { ...this.goal, t: this.goal.t.clone() }; this.from = null; } this.invalidate(); }
  private setMoved(m: boolean) { if (this.moved !== m) { this.moved = m; this.onMoved?.(m); } }
  private stand() {
    const b = this.pose(this.show.pose), f = this.poseFrom, e = smooth(this.poseK); if (f && this.poseK < 1) { this.man.quaternion.copy(f.q).slerp(b.q, e); this.man.position.copy(f.p).lerp(b.p, e); this.man.position.y += Math.sin(Math.PI * e) * 0.32; } else { this.man.quaternion.copy(b.q); this.man.position.copy(b.p); this.poseFrom = null; }
    const up = this.show.pose === 'stoi'; this.room.table.visible = up ? e < 0.35 && this.poseK < 1 : !this.low; this.footK = this.show.pose === 'brzuch' ? Math.max(this.footK, e) : this.footK * (1 - e); this.room.foot.rotation.x = this.ground ? 0 : this.footK * 86 * D; this.key.target.position.y = up ? 0.9 : 0.75;
  }

  /* ---------- rysowanie ---------- */
  invalidate(): void { this.dirty = true; if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  private loop(now: number) {
    this.raf = 0; const raw = (now - this.last) / 1000, dt = Math.min(Math.max(raw, 0), 0.1); this.last = now; if (this.w < 2 || this.h < 2) return; if (this.wasBusy && !this.opt.fixed) this.adapt(raw); const busy = this.wasBusy = this.draw(dt); if (busy || this.dirty) { this.dirty = false; this.raf = requestAnimationFrame(this.loop); }
  }
  /** Sylwetka osoby, która masuje: cała w widoku z daleka, z bliska wcale. Półprzezroczysta wyglądała jak chmura kropek. */
  private mate = 0;
  private draw(dt: number): boolean {
    this.dt = dt; this.pinT += dt; const mate = this.goal.d > 2.45 ? 1 : 0; if (this.mate !== mate) { this.mate = this.calm || this.opt.fixed ? mate : mate > this.mate ? Math.min(1, this.mate + dt * 2.2) : Math.max(0, this.mate - dt * 3.5); this.dirty = true; } this.settler.budget = this.opt.fixed ? Infinity : 1; let busy = this.animate(dt); if (this.moving(dt)) busy = true; if (this.tracing(dt)) busy = true; if (this.poseK < 1) { this.poseK = Math.min(1, this.poseK + dt / 1.5); this.stand(); if (this.poseK === 1) this.crewKey = this.crossed = null; /* osoba już leży: dopiero teraz wiadomo, gdzie stanąć */ busy = true; }
    if (this.wait > 0) this.wait -= dt; if (this.k < 1 && this.from) { this.k = Math.min(1, this.k + dt / this.kDur); const e = smooth(this.k), a = this.from, b = this.goal, f = (x: number, y: number) => x + (y - x) * e; this.cur = { t: a.t.clone().lerp(b.t, e), az: f(a.az, b.az), el: f(a.el, b.el), d: f(a.d, b.d) }; busy = true; }
    if (this.frame % (this.level > 3 ? 8 : 2) === 0 || !busy) this.r.shadowMap.needsUpdate = true; this.view(); if (this.rear !== this.wasRear) { this.wasRear = this.rear; this.onRear?.(this.rear); } this.corner = this.peek(); this.labels(); this.props.through(this.man.worldToLocal(this.cam.position.clone())); this.r.render(this.world, this.cam); this.frame++; return busy;
  }
  /** Jedna klatka po `t` sekundach pracy, bez animacji. Do testów obrazu. */
  still(t = 3): void { this.dt = 0; this.mate = this.goal.d > 2.45 ? 1 : 0; this.settler.budget = Infinity; this.poseK = 1; this.stand(); this.workT = t; this.pressNow = 1; this.k = 1; this.cur = { ...this.goal, t: this.goal.t.clone() }; this.from = null; this.r.shadowMap.needsUpdate = true; this.moveNext = true; this.moving(0); this.animate(0); if (this.show.trace) this.traceT = Math.min(t, this.finder.total - 1e-3); this.view(); this.tracing(0); this.corner = this.peek(); this.labels(); this.props.through(this.man.worldToLocal(this.cam.position.clone())); this.r.render(this.world, this.cam); }
  get info() { return { calls: this.r.info.render.calls, triangles: this.r.info.render.triangles, level: this.level }; }
  private view() {
    this.props.near(this.cur.d <= 2.4);
    const c = this.cur, e = c.el * D, a = c.az * D, { w, h } = this, fw = Math.max(w * 0.4, w - this.inset.right), fh = Math.max(h * 0.24, h - this.inset.bottom - this.inset.top), af = fw / fh, half = Math.tan(16 * D) * (af < 1.1 ? 1.1 / af : 1);
    const p = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)).multiplyScalar(c.d).add(c.t); p.y = Math.max(0.08, Math.min(2.68, p.y)); const far = this.show.move ? 2.2 : 0; p.x = Math.max(-2.42 - far, Math.min(2.42 + far, p.x)); p.z = Math.max(-3.35 - far, Math.min(3.4 + far, p.z));
    this.cam.position.copy(p); this.cam.lookAt(c.t); this.cam.fov = (2 * Math.atan((half * h) / fh)) / D; this.cam.aspect = w / h; this.cam.setViewOffset(w, h, this.inset.right / 2, (this.inset.bottom - this.inset.top) / 2, w, h); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(true);
  }
  private wasBusy = false;
  /** Wolny telefon: najpierw mniejsza rozdzielczość, na końcu rzadziej liczony cień. Zmiana zawsze przed rysowaniem klatki, żeby obraz nie mignął. */
  private adapt(raw: number) { if (raw > 0.5) return; this.slow = raw > 0.042 ? this.slow + 1 : Math.max(0, this.slow - 0.5); if (this.slow > 14 && this.level < 4) { this.level++; this.slow = 0; if (this.level < 4) this.r.setPixelRatio(this.ratios[this.level]!); } }

  /* ---------- etykiety ---------- */
  private corner: { x: number; y: number; w: number; h: number } | null = null;
  private pinT = 0;
  private setLabels(all: Label[]) {
    this.pinT = 0; const l = [...all, ...this.names()];
    for (const p of this.pills) { p.el.remove(); p.line.remove(); p.dot.remove(); }
    this.pills = l.map((x) => { const tone = x.tone ?? 'info', c = x.color ?? LINE[tone], el = document.createElement('div'); el.className = `pin pin-${tone}`; el.textContent = x.text; this.overlay.append(el); const line = document.createElementNS(SVG, 'line'), dot = document.createElementNS(SVG, 'circle'); line.setAttribute('stroke', c); line.setAttribute('stroke-width', '1.75'); dot.setAttribute('r', '4.5'); dot.setAttribute('fill', c); if (x.color) el.style.borderColor = c; dot.setAttribute('stroke', '#fff'); dot.setAttribute('stroke-width', '1.75'); this.svg.append(line, dot); return { el, line, dot, l: x }; });
  }
  /** Podpisy dłoni: od razu wiadomo, którą ręką pracujesz i gdzie stoisz. */
  private names(): Label[] {
    const s = this.show, w = s.work, m = s.move; if (!s.hands || s.trace) return []; const at = () => new THREE.Vector3(); if (m?.probe) return []; const both = ['R', 'L'] as const, ty: Label[] = [{ at: at(), text: 'Tu jesteś Ty', who: 'ty' }, ...(m && active(m) ? [{ at: at(), text: 'Ruch tej osoby', who: 'ruch', color: '#b4551a' } as Label] : m?.rusza === 'ty' ? [{ at: at(), text: 'Ty prowadzisz', who: 'ruch', color: '#0b7a6c' } as Label] : []), ...(m?.hands?.some((x) => x.opor) ? [{ at: at(), text: 'Osoba pcha', who: 'pcha', color: '#b4551a' } as Label] : []), ...(m?.props?.some((p) => p.kind === 'druga-osoba') ? [{ at: at(), text: 'Twoje biodra', who: 'biodra' } as Label] : [])];
    return w || s.rub || m?.hands ? [...both.map((who): Label => ({ at: at(), text: '', who })), ...ty] : [];
  }
  /** Podpis dłoni: czyja, która i co teraz robi. */
  private say(who: 'R' | 'L'): [string, string] {
    const s = this.show, w = s.work, m = s.move, i = who === 'R' ? 0 : 1, name = (g: string) => (/kciuk/.test(g) ? ['Twój prawy kciuk', 'Twój lewy kciuk'] : g === 'przedramie' ? ['Twoje prawe przedramię', 'Twoje lewe przedramię'] : g === 'lokiec' ? ['Twój prawy łokieć', 'Twój lewy łokieć'] : g === 'palec' ? ['Twój prawy palec', 'Twój lewy palec'] : ['Twoja prawa dłoń', 'Twoja lewa dłoń'])[i]!;
    if (this.masaz) return this.masaz.has(who) ? [name(this.masaz.shape), this.masaz.say(who)] : ['', ''];
    if (w) { const low = (w.side === 'R') !== (this.swap === w) ? 'R' : 'L'; return [name(w.grip), w.grip === 'kciuki' && who !== low ? 'dociska z góry' : w.two ? 'unosi i puszcza na zmianę' : w.grip === 'szczypta' ? (/^(przywodziciel-kciuka|zwacz)/.test(w.point) ? 'ściska z obu stron' : 'ściska i unosi') : w.via || w.motion === 'wzdluz' ? 'jedzie po strzałce' : w.cross ? 'odsuwa się po strzałce' : w.grip === 'kolyska' ? 'podpiera i czeka' : w.motion === 'w-poprzek' ? 'przesuwa skórę w poprzek' : w.motion === 'ugniatanie' ? 'robi małe kółka' : w.motion === 'trzymanie' ? 'leży i czeka' : 'naciska w głąb']; }
    const n = m?.hands?.findIndex((x, k) => (x.hand ?? (k ? 'L' : 'R')) === who) ?? -1; return n < 0 ? ['', ''] : [name(m!.hands![n]!.pose), this.plans[n]?.say ?? ''];
  }
  /** Gdzie jest teraz to, co podpis nazywa. */
  private track2(l: Label): boolean {
    if (l.who === 'ty') { const p = this.person.pose; if (!p || !this.person.group.visible || this.mate < 0.6) return false; const m = this.man.matrixWorld.clone().invert(); l.at.copy(this.person.head()).applyMatrix4(m); return true; }
    if (l.who === 'biodra') { const p = this.show.move?.props?.find((x) => x.kind === 'druga-osoba'); if (p?.kind !== 'druga-osoba') return false; l.at.set(...p.hips); l.at.y += 0.04; return true; }
    if (l.who === 'pcha') { const m = this.show.move, i = m?.hands?.findIndex((x) => x.opor) ?? -1; if (!m || i < 0) return false; const x = m.hands![i]!, k = this.moveT / m.dur; if (k <= x.opor![0] || k >= x.opor![1]) return false; const g = this.touch(m, x, i, k); l.at.copy(g.at).addScaledVector(g.d, 0.06).add(new THREE.Vector3(0, 0.085, 0)); return true; }
    if (l.who === 'ruch') { if (!this.signs.mid || !this.signs.moves) return false; l.at.copy(this.signs.mid); return true; }
    const h = this.hands[l.who === 'R' ? 0 : 1]!; if (!h.root.visible || (h.mat.userData.fade as { value: number }).value < 0.6 || this.cur.d > 3.6) return false; l.at.copy(h.wrist).lerp(h.elbow, 0.12); return true;
  }
  /** Miejsca, których podpis nie może zasłonić: droga palca, cel i dłoń, która tam pracuje. */
  private guard(): THREE.Vector3[] {
    const s = this.show, o: THREE.Vector3[] = []; if (s.trace) { const p = this.finder.path(3); p.forEach((x) => o.push(x.p)); const e = p[p.length - 1]!, d = e.n.clone().negate(); const f = (this.arm ?? (this.rig.on ? this.outward(e.p, e.n) : this.reach(e.p, d, { point: '', side: s.trace.side, grip: 'opuszki', motion: 'ucisk' }, s.trace.side))).clone().normalize(); for (const k of [0.03, 0.06, 0.1]) o.push(e.p.clone().addScaledVector(f, k).addScaledVector(e.n, k * 0.4)); }
    for (const c of this.contacts) { const m = c.path[c.path.length >> 1]!; o.push(c.path[0]!.clone(), m.clone(), c.path[c.path.length - 1]!.clone()); if (s.work) { const f = this.reach(m, c.d, s.work, s.work.side).normalize(); for (const k of [0.04, 0.09]) o.push(m.clone().addScaledVector(f, k).addScaledVector(c.d, -k * 0.4)); } }
    if (this.masaz) o.push(...this.masaz.busy());
    if (s.move?.hands) for (const h of s.move.hands) { const a = this.rig.carry(new THREE.Vector3(...h.at)); o.push(a); for (const k of [0.04, 0.09]) o.push(a.clone().addScaledVector(new THREE.Vector3(...h.from).normalize(), k)); }
    return o;
  }
  /** Czy miejsce podpisu jest po stronie kamery. */
  private faces(l: Label): boolean {
    if (!l.d) return true; const c = (x: THREE.Vector3) => (this.rig.on ? this.rig.carry(x, l.part) : x.clone()).applyMatrix4(this.man.matrixWorld), a = c(l.at), out = c(l.at.clone().addScaledVector(l.d, -0.04)).sub(a); return out.normalize().dot(this.cam.position.clone().sub(a).normalize()) > -0.15;
  }
  /** Mała sylwetka w rogu zbliżenia z kropką w miejscu pracy: sama kość albo kawałek skóry nie mówi, gdzie się jest. */
  private mini: { el: HTMLElement; img: HTMLElement; dot: HTMLElement; text: HTMLElement } | null = null; private hereKey: unknown = null; private hereAt: { x: number; y: number; back: boolean } | null = null;
  private map(): { x: number; y: number; w: number; h: number } | null {
    const s = this.show; if (this.hereKey !== s) {
      this.hereKey = s; const leg = s.trace?.route.legs.filter((l) => l.to.k !== 'rog').at(-1)?.to, side = s.trace?.side ?? 'R'; const at = leg && leg.k !== 'rog' ? this.where(leg, side).at : s.work && this.hasPoint(s.work.point) ? this.point(s.work.point, s.work.side).s : s.bump?.at ?? s.marks[0]?.at ?? null;
      const n = at ? nearestSkin(this.body, at).n : null; this.hereAt = at && n ? { x: at.x, y: at.y, back: n.z < -0.1 } : null;
    }
    const q = this.hereAt, on = !!q && this.cur.d < 0.86; if (!on) { if (this.mini) this.mini.el.style.opacity = '0'; return null; } const W = this.w - this.inset.right, H = this.h - this.inset.bottom, w = 50, h = 112, x = W - w - 8, y = H - h - 8;
    if (!this.mini) {
      const c = document.createElement('canvas'); c.width = 84; c.height = 184; const g = c.getContext('2d')!, p = this.body.skin.pos; g.fillStyle = '#7fa79c'; for (let i = 0; i < p.length; i += 3) g.fillRect(42 + p[i]! * 108 - 1.5, 180 - p[i + 1]! * 108 - 1.5, 3, 3);
      const el = document.createElement('div'), img = document.createElement('div'), dot = document.createElement('div'), text = document.createElement('div'); el.className = 'mini'; img.style.backgroundImage = `url(${c.toDataURL()})`; el.append(img, dot, text); this.overlay.append(el); this.mini = { el, img, dot, text };
    }
    const m = this.mini, u = q!.back ? -1 : 1; m.el.style.opacity = '1'; m.el.style.transform = `translate(${x}px,${y}px)`; m.img.style.transform = `scaleX(${u})`; m.dot.style.transform = `translate(${(4 + 21 + q!.x * u * 54).toFixed(1)}px,${(2 + 90 - q!.y * 54).toFixed(1)}px)`; const t = q!.back ? 'tył' : 'przód'; if (m.text.textContent !== t) m.text.textContent = t; return { x, y, w, h };
  }
  /** Miejsce nacisku zawsze na wierzchu: kciuk albo dłoń zwykle je zasłania. */
  private target: SVGGElement | null = null;
  private aim(): void {
    const s = this.show, on = !!s.ring && s.hands && s.layer === 0 && !s.trace && (!!s.work || !!s.move?.hands?.some((x) => !x.own)); if (!on) { if (this.target) this.target.style.display = 'none'; return; }
    if (!this.target) { const g = document.createElementNS(SVG, 'g'); for (const [r, w, c] of [[11, 6, '#fff'], [11, 3, LINE.stop]] as const) { const o = document.createElementNS(SVG, 'circle'); o.setAttribute('r', String(r)); o.setAttribute('fill', 'none'); o.setAttribute('stroke', c); o.setAttribute('stroke-width', String(w)); g.append(o); } this.svg.append(g); this.target = g; }
    this.ring.visible = false; const p = this.point(s.ring!.point, s.ring!.side).s.clone(), v = (this.rig.on ? this.rig.carry(p) : p).applyMatrix4(this.man.matrixWorld).project(this.cam); this.target.style.display = v.z < 1 ? '' : 'none'; this.target.setAttribute('transform', `translate(${(((v.x + 1) / 2) * this.w).toFixed(1)} ${(((1 - v.y) / 2) * this.h).toFixed(1)})`);
  }
  private labels() {
    this.aim();
    const small = this.map(), map = this.corner ?? small; if (this.corner && this.mini) this.mini.el.style.opacity = '0'; if (!this.pills.length) return; const signs = this.signs.spots(), own = signs.length, taboo = [...signs, ...this.guard()].map((q, i) => { const e = q.applyMatrix4(this.man.matrixWorld).project(this.cam); return { x: ((e.x + 1) / 2) * this.w, y: ((1 - e.y) / 2) * this.h, c: i < own ? 13 : 5 }; }); const W = this.w - this.inset.right, H = this.h - this.inset.bottom, boxes: { x: number; y: number; w: number; h: number }[] = map ? [map] : [], v = new THREE.Vector3(); this.man.updateMatrixWorld();
    const live = this.pills.map((p) => { const mine = p.l.who ? this.track2(p.l) : true; if (mine && (p.l.who === 'R' || p.l.who === 'L')) { const [a, full] = this.say(p.l.who), b = this.w < 700 && this.pinT > 6 && !/^(ugniatanie|na-zmiane)$/.test(this.show.rub?.stroke ?? '') ? '' : full; /* na telefonie po pierwszym obejrzeniu wystarczy, która to dłoń */ if (p.l.text !== a + b) { p.l.text = a + b; const t = document.createElement('span'); t.className = 'pin-do'; t.textContent = b; p.el.replaceChildren(a, ...(b ? [t] : [])); } } v.copy(this.rig.on && !p.l.who ? this.rig.carry(p.l.at, p.l.part) : p.l.at).applyMatrix4(this.man.matrixWorld).project(this.cam); return { p, x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h, on: mine && v.z < 1 && this.faces(p.l) }; });
    const hand = (q: { l: Label }) => q.l.who === 'R' || q.l.who === 'L';
    // Kręgi i inne szeregi: podpisy jeden pod drugim po tej samej stronie, żeby linie się nie krzyżowały.
    const col = new Map<unknown, { x: number; y: number }>(), row = live.filter((q) => q.p.l.col && q.on && q.y > 0 && q.y < H).sort((a, b) => a.y - b.y);
    if (row.length) { const wide = Math.max(...row.map((q) => q.p.el.offsetWidth)), x1 = Math.max(...row.map((q) => q.x)), x0 = Math.min(...row.map((q) => q.x)), right = x1 + 48 + wide < W - 8, left = right ? x1 + 48 : Math.max(8, x0 - 48 - wide); let low = (this.inset.bar ?? this.inset.top) + 6, off = 0; const ys = row.map((q) => { const h = q.p.el.offsetHeight, t = Math.max(low, q.y - h / 2); off += t - (q.y - h / 2); low = t + h + 6; return t; }); const up = Math.min(off / row.length, ys[0]! - (this.inset.bar ?? this.inset.top) - 6); row.forEach((q, i) => col.set(q.p, { x: left, y: ys[i]! - Math.max(0, up) })); }
    for (const { p, x, y, on } of live.sort((a, b) => a.y - b.y)) {
      const vis = on && (!p.l.who || H > 240) && x > -30 && x < W + 30 && y > 0 && y < H + 30; p.el.style.opacity = vis ? '1' : '0'; p.line.style.display = p.dot.style.display = vis ? '' : 'none'; if (!vis) continue; const w = p.el.offsetWidth, h = p.el.offsetHeight, right = x > W * 0.5, top = (this.inset.bar ?? this.inset.top) + 6; let bx = 0, by = 0, low = 1e9, pick = 0;
      for (let n = 0; n < 40; n++) { const far = 1 + Math.floor(n / 8) * 1.15, [sx, sy] = AROUND[n % 8]!, gx = (right ? sx : -sx) * 34 * far, gy = sy * 26 * far; const cx = Math.max(8, Math.min(W - w - 8, gx > 0 ? x + gx : gx < 0 ? x + gx - w : x - w / 2)), cy = Math.max(top, Math.min(H - h - 8, gy > 0 ? y + gy : gy < 0 ? y + gy - h : y - h / 2));
        let cost = far * 2 + (n % 8) * 0.35 - (p.near === n ? 16 : 0); for (const b of boxes) if (cx < b.x + b.w + 6 && cx + w + 6 > b.x && cy < b.y + b.h + 6 && cy + h + 6 > b.y) cost += 40 + (Math.min(cy + h, b.y + b.h) - Math.max(cy, b.y)) * 0.5; for (const t of taboo) if (t.x > cx - 12 && t.x < cx + w + 12 && t.y > cy - 12 && t.y < cy + h + 12) cost += t.c; if (p.l.who || p.l.tone === 'stop') for (const o of live) if (o.p !== p && o.on && o.p.l.who !== 'ruch') { if (o.x > cx - 8 && o.x < cx + w + 8 && o.y > cy - 8 && o.y < cy + h + 8) cost += o.p.l.tone === 'stop' ? 60 : 16; if (hand(p) && hand(o.p)) { const mx = cx + w / 2, my = cy + h / 2; if (Math.hypot(mx - o.x, my - o.y) < Math.hypot(mx - x, my - y)) cost += 14; /* podpis stoi przy swojej dłoni, nie przy drugiej */ } } if (x > cx - 6 && x < cx + w + 6 && y > cy - 6 && y < cy + h + 6) cost += 20; if (cost < low) { low = cost; bx = cx; by = cy; pick = n; } }
      const fix = col.get(p); if (fix) { bx = fix.x; by = fix.y; } p.near = pick; boxes.push({ x: bx, y: by, w, h }); p.el.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
      const ex = Math.max(bx, Math.min(bx + w, x)), ey = Math.max(by, Math.min(by + h, y)); for (const [k, n] of [['x1', x], ['y1', y], ['x2', ex], ['y2', ey]] as const) p.line.setAttribute(k, n.toFixed(1)); p.dot.setAttribute('cx', x.toFixed(1)); p.dot.setAttribute('cy', y.toFixed(1));
    }
  }

  /* ---------- palec i mysz ---------- */
  private listen() {
    const c = this.canvas, on = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => { c.addEventListener(k, f as EventListener, o); this.off.push(() => c.removeEventListener(k, f as EventListener)); }; c.style.touchAction = 'none';
    on('pointerdown', (e) => { this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.tall = this.standing(); this.drag = this.pointers.size > 1 ? 99 : 0; this.pinch = 0; try { c.setPointerCapture(e.pointerId); } catch { /* wskaźnik już zniknął */ } });
    on('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; this.drag += Math.abs(dx) + Math.abs(dy); if (this.drag < 8) return; this.k = 1; this.from = null; this.setMoved(true);
      if (this.pointers.size === 1 && !e.shiftKey && !this.hand) { this.cur.az -= dx * 0.32; if (this.tall) this.rise(dy); else this.tilt(dy * 0.28); } else { const [a, b] = [...this.pointers.values()]; if (a && b) { const q = Math.hypot(a.x - b.x, a.y - b.y); if (this.pinch) this.zoom(this.pinch / q); this.pinch = q; } this.pan(dx / this.pointers.size, dy / this.pointers.size); } this.bump();
    });
    const up = (e: PointerEvent) => { const had = this.pointers.delete(e.pointerId); this.pinch = 0; if (had && e.type === 'pointerup' && this.drag < 8 && !this.pointers.size) this.pick(e.clientX, e.clientY); }; on('pointerup', up); on('pointercancel', up);
    on('wheel', (e) => { e.preventDefault(); this.setMoved(true); this.k = 1; this.from = null; this.zoom(Math.exp(e.deltaY * 0.0012)); this.bump(); }, { passive: false });
    for (const [k, f] of [['webglcontextlost', (e: Event) => e.preventDefault()], ['webglcontextrestored', () => this.invalidate()]] as const) { c.addEventListener(k, f); this.off.push(() => c.removeEventListener(k, f)); }
  }
  private tilt(a: number) { this.cur.el = Math.max(-12, Math.min(88, this.cur.el + a)); }
  /** Czy głowa jest wysoko nad stopami: wtedy palec w górę i w dół wozi wzrok wzdłuż ciała. */
  private standing(): boolean { const at = (y: number) => { const v = new THREE.Vector3(0, y, 0.02); return this.toWorld(this.rig.on ? this.rig.carry(v) : v).y; }; return at(1.62) - at(0.02) > 0.9; }
  /** Przesuwa w pionie, a gdy ciało się kończy, przechyla kamerę: nad barki albo ku stopom. Ruch z powrotem najpierw prostuje. */
  private rise(dy: number) {
    if (this.over && Math.sign(dy) !== Math.sign(this.over)) { const b = Math.min(Math.abs(dy * 0.28), Math.abs(this.over)) * Math.sign(dy); this.tilt(b); this.over += b; if (Math.abs(this.over) < 0.01) this.over = 0; return; }
    const s = (2 * Math.tan((this.cam.fov * D) / 2) * this.cur.d) / this.h, y = this.cur.t.y + dy * s, c = Math.max(0.04, Math.min(1.62, y)); this.cur.t = this.cur.t.clone().setY(c); const rest = ((y - c) / s) * 0.28; if (rest) { const e = this.cur.el; this.tilt(rest); this.over += this.cur.el - e; }
  }
  private bump() { this.cur.t = this.cur.t.clone(); this.invalidate(); }
  private zoom(f: number) { this.cur.d = Math.max(0.22, Math.min(4.2, this.cur.d * f)); }
  private pan(dx: number, dy: number) { const s = (2 * Math.tan((this.cam.fov * D) / 2) * this.cur.d) / this.h, x = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0), y = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 1); this.cur.t.addScaledVector(x, -dx * s).addScaledVector(y, dy * s); this.cur.t.clamp(new THREE.Vector3(-0.8, 0, -1.1), new THREE.Vector3(0.8, 1.8, 1.1)); }
  nudge(o: { az?: number; el?: number; zoom?: number }): void { this.setMoved(true); this.from = null; this.k = 1; this.cur.az += o.az ?? 0; this.cur.el = Math.max(-12, Math.min(88, this.cur.el + (o.el ?? 0))); if (o.zoom) this.zoom(o.zoom); this.bump(); }
  /** Co leży pod wskazanym miejscem ekranu, w układzie ciała. */
  probe(cx: number, cy: number): Picked | null {
    const b = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), this.cam); this.man.updateMatrixWorld(); const inv = this.man.matrixWorld.clone().invert(), o = ray.ray.origin.clone().applyMatrix4(inv), d = ray.ray.direction.clone().transformDirection(inv);
    const s = this.show, st = this.u.uState.value.image.data as Uint8Array, parts = this.body.parts; const posed = this.rig.on && s.layer === 0 ? this.rig.under(o, d) : undefined; if (posed === null) return null; const all = posed ? [{ part: this.body.skin.part[0]!, dist: 0, at: posed }] : through(this.body, o, d, ['skin', 'muscle', 'bone', 'vessel'], 8); const seen = all.find((h) => { const p = parts[h.part]!; if (p.kind === 'skin') return s.layer === 0; return s.layer > 0 && st[h.part * 4 + 2]! > 0; }); if (!seen) return null;
    // Pod palcem: prostopadle do skóry, a nie wzdłuż spojrzenia.
    const top = s.layer > 0 ? all.find((h) => parts[h.part]!.kind === 'skin') : undefined; const n = nearestSkin(this.body, top ? top.at : seen.at), dn = top ? d.clone() : n.n.clone().negate(); // Pod skórą liczy się to, w co człowiek stuknął, a nie najbliższa skóra z drugiej strony.
 const under = through(this.body, n.at.clone().addScaledVector(dn, -0.004), dn, ['muscle', 'vessel', 'bone'], 0.09).filter((h) => parts[h.part]!.kind !== 'skin').map((h) => ({ id: parts[h.part]!.id, depth: h.dist })); const bone = under.findIndex((x) => parts[this.body.index.get(x.id)!]!.kind === 'bone');
    return { at: top ? top.at : seen.at, n: n.n.clone(), part: parts[seen.part]!.kind === 'skin' ? null : parts[seen.part]!.id, under: bone >= 0 ? under.slice(0, bone + 1) : under };
  }
  /** Stuknięcie o włos obok ciała liczy się jak stuknięcie w jego brzeg: opuszek palca jest szerszy niż jeden punkt. */
  private pick(x: number, y: number) { let p = this.onPick ? this.probe(x, y) : null; for (const r of [10, 20, 30]) for (let i = 0; !p && this.onPick && i < 12; i++) p = this.probe(x + r * Math.cos((i * Math.PI) / 6), y + r * Math.sin((i * Math.PI) / 6)); this.onPick?.(p); }

  /* ---------- rozmiar i koniec ---------- */
  setInsets(i: Partial<Insets>): void { this.inset = { ...this.inset, ...i }; this.invalidate(); }
  resize(): void { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (w < 2 || h < 2) { this.w = this.h = 0; return; } this.w = w; this.h = h; this.r.setPixelRatio(this.opt.fixed ? window.devicePixelRatio : this.ratios[Math.min(this.level, 3)]!); this.r.setSize(w, h, false); this.invalidate(); }
  dispose(): void { cancelAnimationFrame(this.raf); this.raf = 0; this.off.forEach((f) => f()); this.show = { ...EMPTY }; this.setLabels([]); this.svg.remove(); this.small?.el.remove(); this.world.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.r.dispose(); }
}
/** Kolory skóry są zapisane w sRGB, shader liczy w przestrzeni liniowej. */
function linear(c: Uint8Array): Uint8Array { const t = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); }); return c.map((v) => t[v]!); }
function targetRing(): THREE.Group {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#0d8f83', toneMapped: false, transparent: true, opacity: 0.95, depthTest: false }), w = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.9, depthTest: false });
  const a = new THREE.Mesh(new THREE.RingGeometry(0.0125, 0.0165, 48), m), b = new THREE.Mesh(new THREE.RingGeometry(0.0165, 0.0182, 48), w), c = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 24), m); for (const o of [a, b, c]) { o.renderOrder = 5; o.castShadow = false; g.add(o); } g.visible = false; return g;
}
/** Pinezka: kropka na skórze i cienka linia w głąb, aż do celu. */
function pin(a: Pin): THREE.Group {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: a.color, toneMapped: false, depthTest: false, transparent: true }), w = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, depthTest: false, transparent: true, opacity: 0.9 }); const ball = (at: THREE.Vector3, r: number) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 20, 14), w), i = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); o.renderOrder = 6; i.renderOrder = 7; o.position.copy(at); i.position.copy(at); g.add(o, i); };
  ball(a.at, 0.0036); const v = a.q.clone().sub(a.at), l = v.length(); if (l > 0.003) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, l, 10), m); c.renderOrder = 7; c.position.copy(a.at).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(c); ball(a.q, 0.0028); } return g;
}
/** Kark, kaptur i głowa osoby leżącej na plecach: pracuje się na siedząco, za jej głową. */
/** Fałdy, które szczypta odciąga od ciała, zamiast je wciskać. */
const HOOD = (w: Work): boolean => w.grip === 'szczypta' && (w.point === 'trapez-1' || w.point === 'bark-gora') && !w.two && !w.both;
const LIFTS = /^(trapez-1$|bark-gora$|mos-|najszerszy-)/;
const poseOf = (g: Grip) => POSES[g === 'kciuki' ? 'kciuk' : g === 'kolyska' ? 'opuszki' : g === 'oburacz' ? 'dlon' : g];
/** Droga dłoni narysowana na skórze: pas i grot na końcu. */
const line = (path: THREE.Vector3[], d: THREE.Vector3): THREE.Group => ribbon(path.map((p) => p.clone().addScaledVector(d, -0.006)), 0.0052);
function arrow(a: Arrow): THREE.Group {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: a.color, toneMapped: false, depthTest: false, transparent: true }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.065, 12), m), h = new THREE.Mesh(new THREE.ConeGeometry(0.0125, 0.028, 20), m); s.position.y = 0.0325; h.position.y = 0.078; for (const o of [s, h]) { o.renderOrder = 6; g.add(o); } g.position.copy(a.at); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.dir.clone().normalize()); return g;
}
/** Krótka droga dłoni chowałaby się cała pod czerwonym kółkiem, więc strzałka wystaje poza nie, głównie w stronę, w którą jedzie dłoń. */
const longer = (l: THREE.Vector3[], min: number): THREE.Vector3[] => { const a = l[0]!, b = l[l.length - 1]!, miss = min - a.distanceTo(b); if (miss <= 0 || a.distanceTo(b) < 0.004) return l; const d = b.clone().sub(a).normalize(); return [a.clone().addScaledVector(d, -miss * 0.3), ...l.slice(1, -1), b.clone().addScaledVector(d, miss * 0.7)]; };
/** Dokąd może odsunąć się podpis, od najchętniej wybieranych. */
const AROUND: [number, number][] = [[1, -1], [1, 0], [1, 1], [0, -1], [0, 1], [-1, -1], [-1, 1], [-1, 0]];
export { base };
