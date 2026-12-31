import type { Q4, V3 } from './math';
import type { Pose } from './rig';
import type { Motion, Prop } from './types';

const mv = (p: V3): V3 => [-p[0], p[1], p[2]], mq = (q: Q4): Q4 => [q[0], -q[1], -q[2], q[3]], mt = (t: V3 | undefined): V3 | undefined => t && [t[0], -t[1], -t[2]];
const mp = (p: Pose): Pose => ({ at: p.at && mv(p.at), q: p.q && mq(p.q), ledzwie: mt(p.ledzwie), klatka: mt(p.klatka), szyja: mt(p.szyja), glowa: mt(p.glowa), R: p.L, L: p.R });
const mw = (v: Motion['view']) => ({ ...v, az: -v.az, at: mv(v.at) });
const mprop = (p: Prop): Prop => { const q = { ...p } as Prop & Record<string, unknown>; const turn = (x: unknown): unknown => (Array.isArray(x) && x.length === 3 && typeof x[0] === 'number' ? mv(x as V3) : Array.isArray(x) ? x.map(turn) : x && typeof x === 'object' && 'on' in x ? { on: mv((x as { on: V3 }).on) } : x); for (const k of ['at', 'path', 'between', 'a', 'b', 'dir', 'push', 'hips', 'face', 'arms', 'axis', 'from']) if (k in q) (q as Record<string, unknown>)[k] = turn(q[k]); if (p.kind === 'luk') (q as unknown as { deg: number }).deg = -p.deg; if (typeof (p as { at?: unknown }).at === 'function') { const f = (p as { at: (k: number) => V3 }).at; (q as { at: unknown }).at = (k: number) => mv(f(k)); } if ('side' in q) (q as { side: string }).side = q.side === 'R' ? 'L' : 'R'; if (q.kind === 'tor') q.x = -q.x; return q; };
const made = new WeakMap<Motion, Motion>();
/** Ten sam ruch na drugą stronę. */
export const mirror = (m: Motion): Motion => { let r = made.get(m); if (!r) made.set(m, (r = flip(m))); return r; };
const flip = (m: Motion): Motion => { const views = m.views?.map((v) => ({ ...v, view: mw(v.view) })), at = m.views?.findIndex((v) => v.view === m.view) ?? -1; return { ...m, id: `${m.id}.L`, ...(m.drobno ? { drobno: { ...m.drobno, koniec: m.drobno.koniec.replace(/\.R$/, '.L'), bok: mv(m.drobno.bok), obok: mv(m.drobno.obok), ciag: mv(m.drobno.ciag) } } : {}), pose: (k) => mp(m.pose(k)), props: m.props?.map(mprop), hands: m.hands?.map((x) => ({ ...x, at: mv(x.at), push: mv(x.push), from: mv(x.from), ...(x.part ? { part: x.part.replace(/\.[RL]$/, (e) => (e === '.R' ? '.L' : '.R')) } : {}), ...(x.slide ? { slide: (k: number) => mv(x.slide!(k)) } : {}), hand: x.hand === 'L' ? 'R' : 'L' })), phase: m.phase && ((k, s) => m.phase!(k, s === 'R' ? 'L' : 'R')), view: at >= 0 ? views![at]!.view : mw(m.view), views }; };
