import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Motion } from '../motion/types';
import type { Label, Mark } from '../scene/stage';
import { useStage } from '../hooks/stage';
import { Sheet } from './Sheet';
import { Icon } from './ui';
import { Coach, type Drive } from './Coach';
import { mirror } from '../motion/mirror';
import { EMPTY as BARE } from '../scene/empty';
import type { Exercise } from '../data/exercises';

export interface Variant { name: string; bad?: boolean; move: Motion; loads?: string[]; glow?: string[]; side?: 'L' | 'R'; say?: string; bpm?: number }
const SPEEDS = [0.25, 0.5, 1], SPEED_NAME = ['4× wolniej', '2× wolniej', 'Normalnie'], LAYERS = [{ n: 'Skóra', l: 0 }, { n: 'Mięśnie', l: 1 }, { n: 'Kości', l: 4 }];
const RED = '#c2362b';
/** Ciało w ruchu: przełącznik wariantów, pauza, zwolnienie, przewijanie palcem i widoki. Tekst jest dodatkiem pod spodem. */
export function Mover({ id, back, title, variants, start = 0, at, onAt, speed = 0, side, onSide, coach, next, foot, top, children }: { id: string; back: { href: string; label: string }; title: string; variants: Variant[]; start?: number; at?: number; onAt?: (i: number) => void; speed?: number; side?: 'L' | 'R'; onSide?: (s: 'L' | 'R') => void; coach?: Exercise; next?: { href: string; name: string } | undefined; foot?: ReactNode; top?: ReactNode; children?: ReactNode }) {
  const { stage } = useStage(); const [own, setOwn] = useState(start), i = Math.min(at ?? own, variants.length - 1), v = variants[i]!; const [flip, setFlip] = useState(false), [busy, setBusy] = useState(false); const other = (side === 'L') !== flip, m = other ? mirror(v.move) : v.move; const [view, setView] = useState(0), [layer, setLayer] = useState(0), [paused, setPaused] = useState(false), [sp, setSp] = useState(speed), [moved, setMoved] = useState(false), [cue, setCue] = useState(''); const bar = useRef<HTMLInputElement>(null), hold = useRef(false), was = useRef(0), loop = useRef<(() => void) | null>(null);
  const views = m.views ?? [{ name: 'Widok', view: m.view }];
  useEffect(() => { const k = views.findIndex((x) => x.view === m.view); setView(k < 0 ? 0 : k); setPaused(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches); }, [id]); // eslint-disable-line
  useEffect(() => {
    if (!stage) return; const side = v.side ?? 'R'; const marks: Mark[] = (v.loads ?? []).map((p) => { const q = stage.place(p, side); return { at: q.at, r: Math.max(0.05, q.r * 1.7), color: RED, a: 0.85, style: 3 }; }), labels: Label[] = v.say ? [{ at: stage.place('czolo', side).at, text: `„${v.say}”`, tone: v.bad ? 'stop' : 'info' }] : [];
    const glow = (v.glow ?? []).flatMap((g) => [`${g}.R`, `${g}.L`]).filter((g) => stage.body.index.has(g)); stage.set({ ...BARE, pose: 'stoi', layer: layer === 1 && glow.length ? Math.min(...glow.map((g) => stage.layerOf(g))) : layer, move: m, marks, labels, glow: layer ? glow : [], only: layer > 0 && glow.length > 0 });
  }, [stage, m, layer]); // eslint-disable-line
  const shot = views[Math.min(view, views.length - 1)]!.view;
  // „Mięśnie”: kamera sama staje tam, skąd widać te, które pracują.
  const [round, setRound] = useState(false); useEffect(() => { if (!stage || layer !== 1 || !v.glow?.length) { if (round) stage?.view3(shot); setRound(false); return; } const l = v.glow.map((g) => `${g}.${other ? 'L' : 'R'}`).filter((g) => stage.body.index.has(g)); if (!l.length) return; stage.lookParts(l, shot); setRound(true); }, [stage, layer, i, other]); // eslint-disable-line
  const drive: Drive = { restart: () => { was.current = 0; stage?.restart(); }, pause: setPaused, scrub: (k) => { was.current = k; stage?.scrub(k); }, flip: setFlip, busy: (on) => { setBusy(on); if (on) { setSp(2); setOwn(0); onAt?.(0); } } }; useEffect(() => { stage?.view3(shot); }, [stage, shot]);
  useEffect(() => { if (stage) stage.tempo = SPEEDS[sp]!; }, [stage, sp]); useEffect(() => { stage?.pause(paused); }, [stage, paused]);
  useEffect(() => { if (!stage) return; stage.onMoved = setMoved; stage.onPhase = (k) => { if (k < was.current - 0.5) loop.current?.(); was.current = k; if (bar.current && !hold.current) bar.current.value = String(Math.round(k * 200)); const c = m.cues; if (c) setCue([...c].reverse().find((x) => x.from <= k + 1e-6)?.text ?? c[0]!.text); }; if (!m.cues) setCue(''); return () => { stage.onMoved = null; stage.onPhase = null; }; }, [stage, m]);
  useEffect(() => () => { if (stage) { stage.pause(false); stage.tempo = 1; stage.set({ move: null, trace: null }); } }, [stage]);
  const pick = (n: number) => { setOwn(n); onAt?.(n); };
  return (
    <>
      <div className="stage-tools flex flex-col items-start gap-2">
        <div className="flex w-full items-center gap-2"><a className="hud-btn shrink-0" href={`#${back.href}`} aria-label={`Wróć: ${back.label}`}><Icon name="back" className="size-5" /><span className={side && onSide && !busy ? 'max-sm:hidden' : 'max-[22.5rem]:hidden'}>{back.label}</span></a>{side && onSide && !busy && <button type="button" className="hud-btn shrink-0" onClick={() => onSide(side === 'R' ? 'L' : 'R')} aria-label={`Strona ${side === 'R' ? 'prawa' : 'lewa'}, zmień`}><Icon name="flip" className="size-5" />{side === 'R' ? 'Prawa' : 'Lewa'}</button>}<Seg label="Co widać" list={LAYERS.map((x) => x.n)} at={LAYERS.findIndex((x) => x.l === layer)} on={(n) => setLayer(LAYERS[n]!.l)} /></div>
        <div className="flex w-full items-center gap-2"><Seg label="Skąd patrzysz" list={views.map((x) => x.name)} at={round ? -1 : view} on={(n) => { setRound(false); setView(n); stage?.view3(views[n]!.view); }} />{moved && <button type="button" className="hud-btn shrink-0" aria-label="Wróć do ujęcia" onClick={() => stage?.recenter()}><Icon name="target" className="size-5" /></button>}</div>
      </div>
      <Sheet id={id} size="mid" top={124} foot={coach ? <Coach key={coach.id} e={coach} move={variants[0]!.move} drive={drive} loop={loop} first={side ?? 'R'} next={next} /> : foot}>
        <div className="space-y-3">
          {top}
          {variants.length > 1 && !busy && <div className={variants.length > 4 ? '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1' : `grid gap-2 ${variants.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`} role="radiogroup" aria-label="Porównaj">{variants.map((x, n) => <button key={x.name} type="button" role="radio" aria-checked={i === n} onClick={(e) => { pick(n); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }} className={`min-h-12 shrink-0 rounded-xl border-2 px-3 py-1.5 font-bold leading-tight ${variants.length > 4 ? 'max-w-44' : ''} ${i === n ? (x.bad ? 'border-stop bg-stop text-white' : 'border-main bg-main text-white') : x.bad ? 'border-stop/50 text-stop' : 'border-main/50 text-main'}`}>{x.name}</button>)}</div>}
          {!busy && <div className="flex items-center gap-2">
            <button type="button" className="hud-btn min-h-12 min-w-12 shadow-none" aria-label={paused ? 'Rusz' : 'Zatrzymaj'} aria-pressed={paused} onClick={() => setPaused(!paused)}><Icon name={paused ? 'play' : 'pause'} className="size-6" /></button>
            <input ref={bar} type="range" min={0} max={200} defaultValue={0} aria-label="Przewiń ruch" className="scrub flex-1" onPointerDown={() => { hold.current = true; }} onPointerUp={() => { hold.current = false; }} onInput={(e) => { setPaused(true); stage?.scrub(Number(e.currentTarget.value) / 200.001); }} />
            <button type="button" className="hud-btn min-h-12 shadow-none" aria-label={`Tempo: ${SPEED_NAME[sp]}, zmień`} onClick={() => setSp((sp + 1) % SPEEDS.length)}>{SPEED_NAME[sp]}</button>
          </div>}
          {v.bpm && <Beat bpm={v.bpm} />}
          {cue && <p className="rounded-xl bg-main/8 px-3 py-2 text-lg font-semibold text-deep" aria-live="off">{cue}</p>}
          {title && <h1 className="text-2xl">{title}</h1>}
          {children}
        </div>
      </Sheet>
    </>
  );
}
export const Seg = ({ label, list, at, on }: { label: string; list: string[]; at: number; on: (n: number) => void }) => <div className="flex min-w-0 gap-0.5 overflow-x-auto rounded-full border border-line bg-panel/92 p-1 shadow-sm" role="radiogroup" aria-label={label}>{list.map((x, n) => <button key={x} type="button" role="radio" aria-checked={at === n} onClick={() => on(n)} className={`min-h-10 shrink-0 rounded-full px-2.5 text-[0.95rem] font-semibold ${at === n ? 'bg-main text-white' : 'text-ink'}`}>{x}</button>)}</div>;
/** Stukanie w rytmie kroków, żeby złapać rytm uchem. Gra tylko po naciśnięciu. */
function Beat({ bpm }: { bpm: number }) {
  const [on, setOn] = useState(false), [n, setN] = useState(bpm);
  useEffect(() => { if (!on) return; let c: AudioContext; try { c = new AudioContext(); } catch { return; } let next = c.currentTime + 0.05, k = 0; const f = () => { while (next < c.currentTime + 0.3) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = k++ % 2 ? 660 : 880; g.gain.setValueAtTime(0.25, next); g.gain.exponentialRampToValueAtTime(0.001, next + 0.05); o.connect(g).connect(c.destination); o.start(next); o.stop(next + 0.06); next += 60 / n; } }; const t = setInterval(f, 100); f(); return () => { clearInterval(t); void c.close(); }; }, [on, n]);
  return <div className="flex items-center gap-2 rounded-xl bg-raised p-2"><button type="button" className={`btn flex-1 ${on ? 'btn-quiet' : 'btn-main'}`} onClick={() => setOn(!on)}><Icon name={on ? 'pause' : 'play'} className="size-5" />{on ? 'Wycisz' : 'Posłuchaj rytmu'}</button><button type="button" className="hud-btn shadow-none" aria-label="Wolniejszy rytm" onClick={() => setN(Math.max(140, n - 2))}><Icon name="minus" className="size-5" /></button><span className="num w-10 text-center text-xl font-bold">{n}</span><button type="button" className="hud-btn shadow-none" aria-label="Szybszy rytm" onClick={() => setN(Math.min(210, n + 2))}><Icon name="plus" className="size-5" /></button></div>;
}
