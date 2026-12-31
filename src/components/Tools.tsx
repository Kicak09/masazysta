import { useEffect, useState, type ReactNode } from 'react';
import type { Side } from '../types';
import { useStage } from '../hooks/stage';
import { Icon } from './ui';

export type View = 'skora' | 'okno' | 'miesnie' | 'kosci' | 'nerwy';
export const VIEWS: { id: View; name: string }[] = [{ id: 'skora', name: 'Skóra' }, { id: 'okno', name: 'Okno' }, { id: 'miesnie', name: 'Mięśnie' }, { id: 'kosci', name: 'Kości' }, { id: 'nerwy', name: 'Nerwy' }];
/** Przełącza palec: obracanie albo przesuwanie całego obrazu w każdą stronę. */
export function HandButton() {
  const { stage } = useStage(); const [on, setOn] = useState(false); useEffect(() => { if (!stage) return; stage.hand = on; return () => { stage.hand = false; }; }, [stage, on]);
  return <button type="button" className={`hud-btn ${on ? 'bg-main text-white' : ''}`} aria-pressed={on} aria-label={on ? 'Palec przesuwa. Wróć do obracania' : 'Przesuwaj palcem zamiast obracać'} onClick={() => setOn(!on)}><Icon name="move" className="size-5" /></button>;
}
/** Pasek nad sceną: pauza, obracanie, powrót kamery, strona ciała i rodzaj podglądu. Działa na każdym kroku. */
export function Tools({ whole, views, view, onView, side, onSide, motion, replay, back, plain, extra }: { extra?: ReactNode; whole?: boolean; plain?: boolean; views?: View[]; view?: View; onView?: (v: View) => void; side?: Side; onSide?: (s: Side) => void; motion?: boolean; replay?: boolean; back?: { href: string; label: string } }) {
  const { stage } = useStage(); const [moved, setMoved] = useState(false), [paused, setPaused] = useState(false), [far, setFar] = useState(false);
  useEffect(() => { if (!stage) return; stage.onMoved = setMoved; stage.onLook = () => setFar(false); stage.pause(false); setPaused(false); return () => { stage.onMoved = null; stage.onLook = null; stage.pause(false); }; }, [stage]);
  const pause = (on: boolean) => { stage?.pause(on); setPaused(on); };
  return (
    <div className="stage-tools flex flex-col items-start gap-2">
      <div className="flex w-full flex-wrap items-center gap-1.5">
        {back && <a className="hud-btn" href={`#${back.href}`} aria-label={`Wróć: ${back.label}`}><Icon name="back" className="size-5" /><span className={extra ? 'max-sm:hidden' : ''}>{back.label}</span></a>}
        {extra}
        {side && onSide && <Sides side={side} onSide={onSide} />}
        {whole && <button type="button" className="hud-btn" aria-pressed={far} aria-label={far ? 'Wróć do zbliżenia' : 'Pokaż całe ciało'} onClick={() => { stage?.far(!far); setFar(!far); }}><Icon name="body" className="size-5" /></button>}
        {moved && <button type="button" className="hud-btn" aria-label="Wróć do zbliżenia, które było na początku" onClick={() => stage?.recenter()}><Icon name="target" className="size-5" /><span className={whole ? 'max-sm:hidden' : ''}>Wróć</span></button>}
      </div>
      {views && view && onView && <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-panel/92 p-1 shadow-sm" role="radiogroup" aria-label="Co widać">{VIEWS.filter((v) => views.includes(v.id)).map((v) => <button key={v.id} type="button" role="radio" aria-checked={view === v.id} onClick={() => onView(v.id)} className={`min-h-9 shrink-0 rounded-full px-3 text-[0.95rem] font-semibold ${view === v.id ? 'bg-main text-white' : 'text-ink'}`}>{v.name}</button>)}</div>}
      {!plain && <div className="flex max-w-full flex-wrap gap-2">
        {motion && <button type="button" className="hud-btn" aria-pressed={paused} onClick={() => pause(!paused)}><Icon name={paused ? 'play' : 'pause'} className="size-5" />{paused ? 'Rusz' : 'Zatrzymaj'}</button>}
        {(motion || replay) && <button type="button" className="hud-btn" aria-label="Pokaż ruch od początku" onClick={() => { pause(false); stage?.restart(); }}><Icon name="replay" className="size-5" /></button>}
        <button type="button" className="hud-btn" aria-label="Obróć w lewo" onClick={() => stage?.nudge({ az: -30 })}><Icon name="back" className="size-5" /></button>
        <button type="button" className="hud-btn" aria-label="Obróć w prawo" onClick={() => stage?.nudge({ az: 30 })}><Icon name="next" className="size-5" /></button>
        <HandButton />
        <button type="button" className={`hud-btn ${motion ? 'max-sm:hidden' : ''}`} aria-label="Przybliż" onClick={() => stage?.nudge({ zoom: 0.78 })}><Icon name="plus" className="size-5" /></button>
        <button type="button" className={`hud-btn ${motion ? 'max-sm:hidden' : ''}`} aria-label="Oddal" onClick={() => stage?.nudge({ zoom: 1.28 })}><Icon name="minus" className="size-5" /></button>
      </div>}
    </div>
  );
}
/** Strona ciała: obie nazwy widać naraz, więc wiadomo, co jest wybrane, a co można wybrać. Lewa po lewej. */
export const Sides = ({ side, onSide }: { side: Side; onSide: (s: Side) => void }) => <div className="flex rounded-full border border-line bg-panel/92 p-0.5 shadow-sm" role="radiogroup" aria-label="Strona ciała">{([['L', 'Lewa'], ['R', 'Prawa']] as const).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={side === k} onClick={() => side !== k && onSide(k)} className={`min-h-10 rounded-full px-3 text-base font-semibold ${side === k ? 'bg-main text-white' : 'text-ink'}`}>{t}</button>)}</div>;
