import { useEffect, useMemo, useRef, useState } from 'react';
import type { Motion } from '../motion/types';
import { carry, J, JOINTS, REST, solve, type JointId } from '../motion/rig';
import type { V3 } from '../motion/math';

const N = 24, still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOE: V3 = [0.115, -0.006, 0.23], HEEL: V3 = [0.08, 0.0, 0.02], TOP: V3 = [0, 1.61, 0.09];
/** Mała ruchoma figurka na listach: ten sam ruch co na modelu 3D, narysowany kreską. */
export function Figure({ move, az, bad, className = '', fit, box: box0 = [-0.62, -0.06, 1.24, 1.78] }: { move: Motion; az?: number; bad?: boolean; className?: string; fit?: boolean; box?: [number, number, number, number] }) {
  const root = useRef<SVGSVGElement>(null);
  const frames = useMemo(() => {
    const a = ((az ?? move.view.az) * Math.PI) / 180, px = (v: V3): [number, number, number] => [v[0] * Math.cos(a) - v[2] * Math.sin(a), v[1], v[0] * Math.sin(a) + v[2] * Math.cos(a)];
    return Array.from({ length: N }, (_, i) => {
      const s = solve(move.pose(i / N)), at = (j: JointId) => px(s.p[J[j]]!), tip = (j: JointId, v: V3) => px(carry(s, J[j], v)); const side = (S: 'L' | 'R') => { const m = S === 'R' ? -1 : 1, f = (v: V3): V3 => [v[0] * m, v[1], v[2]]; return { arm: [at(`ramie.${S}`), at(`przedramie.${S}`), at(`dlon.${S}`)], leg: [at(`udo.${S}`), at(`podudzie.${S}`), at(`stopa.${S}`)], foot: [tip(`stopa.${S}`, f(HEEL)), tip(`palce-stopy.${S}`, f(TOE))] }; };
      const sh = (['R', 'L'] as const).map((S) => at(`ramie.${S}`)), hp = (['R', 'L'] as const).map((S) => at(`udo.${S}`)); const mid = (p: [number, number, number][]): [number, number, number] => [(p[0]![0] + p[1]![0]) / 2, (p[0]![1] + p[1]![1]) / 2, 0];
      return { R: side('R'), L: side('L'), near: hp[0]![2] > hp[1]![2] ? 'R' : 'L', torso: [mid(hp), at('klatka'), mid(sh)], sh, hp, neck: [mid(sh), at('glowa')], head: tip('glowa', TOP), skull: at('glowa') };
    });
  }, [move, az]);
  const box = useMemo((): [number, number, number, number] => { if (!fit) return box0; let a = 9, b = -9, h = 0; for (const f of frames) for (const q of [...f.R.arm, ...f.L.arm, ...f.R.leg, ...f.L.leg, ...f.R.foot, ...f.L.foot, f.head]) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); h = Math.max(h, q[1]); } const w = Math.max(b - a + 0.24, (h + 0.22) * 0.9, 1.1), c = (a + b) / 2; return [c - w / 2, -0.06, w, w / 0.98]; }, [frames, fit]); // eslint-disable-line
  const near0 = frames[0]!.near as 'L' | 'R'; const has = (k: string) => !!move.props?.some((p) => p.kind === k), belt = move.props?.find((p) => p.kind === 'bieznia'), side = Math.abs(Math.sin(((az ?? move.view.az) * Math.PI) / 180)) > 0.7;
  // Kreski, które mówią, na co patrzeć: poziom miednicy, pion od biodra, tor stóp, pochylenie drogi.
  const tip = belt && 'slope' in belt && side ? -(belt.slope ?? 0) : belt && 'camber' in belt && !side ? (belt.camber ?? 0) : 0, hip = has('pion') && side, pelvis = has('laczy') && !side, track = has('tor') && !side, fall = Math.tan((tip * Math.PI) / 180);
  const d = (p: [number, number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(3)} ${(-q[1]).toFixed(3)}`).join('');
  const paint = (k: number) => { const el = root.current; if (!el) return; const f = frames[Math.floor(k * N) % N]!, far = near0 === 'R' ? 'L' : 'R'; const set = (id: string, v: string) => el.querySelector(`[data-p="${id}"]`)?.setAttribute('d', v); for (const [n, S] of [['far', far], ['near', near0]] as const) { const q = f[S as 'L' | 'R']; set(`${n}-arm`, d(q.arm)); set(`${n}-leg`, d(q.leg)); set(`${n}-foot`, d([q.leg[2]!, ...q.foot])); } set('torso', d(f.torso)); set('girdle', d(f.sh) + d(f.hp)); if (hip) { const x = ((f.hp[0]![0] + f.hp[1]![0]) / 2).toFixed(3); set('mark', `M${x} ${(-f.hp[0]![1]).toFixed(3)}L${x} 0.04`); } else if (pelvis) { const a = f.hp[0]!, b = f.hp[1]!, w = b[0] - a[0] || 1, s = (b[1] - a[1]) / w, c = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; set('mark', `M${(c - 0.34).toFixed(3)} ${(-(y - 0.34 * s)).toFixed(3)}L${(c + 0.34).toFixed(3)} ${(-(y + 0.34 * s)).toFixed(3)}`); } set('neck', d(f.neck)); const h = el.querySelector('circle')!; h.setAttribute('cx', ((f.head[0] + f.skull[0]) / 2).toFixed(3)); h.setAttribute('cy', (-(f.head[1] + f.skull[1]) / 2 - 0.01).toFixed(3)); };
  useEffect(() => {
    paint(0.02); if (still || !root.current) return; let raf = 0, seen = false, last = 0; const slow = Math.max(1.5, move.belt ? move.dur * 2.6 : move.dur); const loop = (t: number) => { raf = 0; if (!seen) return; if (t - last > 40) { last = t; paint((t / 1000 / slow) % 1); } raf = requestAnimationFrame(loop); }; const o = new IntersectionObserver((e) => { seen = e[0]!.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); }); o.observe(root.current); return () => { o.disconnect(); cancelAnimationFrame(raf); };
  }, [frames]); // eslint-disable-line
  const lift = -box[1] - box[3]; const line = (id: string, w: number, c: string) => <path data-p={id} strokeWidth={w} className={c} />;
  const near = bad ? 'stroke-stop' : 'stroke-main', far = bad ? 'stroke-stop/45' : 'stroke-main/40';
  return <svg ref={root} viewBox={`${box[0]} ${lift} ${box[2]} ${box[3]}`} className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1={box[0]} x2={box[0] + box[2]} y1={0.045 - fall * box[0]} y2={0.045 - fall * (box[0] + box[2])} strokeWidth={tip ? 0.03 : 0.018} className={tip ? 'stroke-ink' : 'stroke-line'} />{track && <line x1="0" x2="0" y1="-1.7" y2="0.06" strokeWidth="0.026" strokeDasharray="0.07 0.06" className="stroke-ink" />}{line('far-arm', 0.052, far)}{line('far-leg', 0.085, far)}{line('far-foot', 0.05, far)}{line('girdle', 0.09, near)}{line('torso', 0.17, near)}{line('neck', 0.06, near)}<circle r="0.095" className={bad ? 'fill-stop' : 'fill-main'} />{line('near-leg', 0.09, near)}{line('near-foot', 0.055, near)}{line('near-arm', 0.055, near)}{(hip || pelvis) && <path data-p="mark" strokeWidth="0.03" className="stroke-ink" {...(hip ? { strokeDasharray: '0.07 0.06' } : {})} />}</svg>;
}
/** Figurka, która liczy się dopiero wtedy, gdy ma się pokazać na ekranie. */
export function Peek({ get, bad, className = '' }: { get: () => Motion | null; bad?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null), [on, setOn] = useState(false); useEffect(() => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setOn(true); o.disconnect(); } }, { rootMargin: '240px' }); if (ref.current) o.observe(ref.current); return () => o.disconnect(); }, []);
  const m = on ? get() : null; return <span ref={ref} className={`block overflow-hidden rounded-xl bg-raised ${className}`}>{m && <Figure move={m} fit {...(bad ? { bad } : {})} className="size-full" />}</span>;
}
export { JOINTS, REST };
