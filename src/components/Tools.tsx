import { useEffect, useState } from 'react';
import type { Side } from '../types';
import { useStage } from '../hooks/stage';
import { Icon } from './ui';

export type View = 'skora' | 'okno' | 'miesnie' | 'kosci' | 'nerwy';
export const VIEWS: { id: View; name: string }[] = [{ id: 'skora', name: 'Skóra' }, { id: 'okno', name: 'Okno' }, { id: 'miesnie', name: 'Mięśnie' }, { id: 'kosci', name: 'Kości' }, { id: 'nerwy', name: 'Nerwy' }];
/** Pasek nad sceną: pauza, obracanie, powrót kamery, strona ciała i rodzaj podglądu. Działa na każdym kroku. */
export function Tools({ views, view, onView, side, onSide, motion, back, plain }: { plain?: boolean; views?: View[]; view?: View; onView?: (v: View) => void; side?: Side; onSide?: (s: Side) => void; motion?: boolean; back?: { href: string; label: string } }) {
  const { stage } = useStage(); const [moved, setMoved] = useState(false), [paused, setPaused] = useState(false);
  useEffect(() => { if (!stage) return; stage.onMoved = setMoved; stage.pause(false); setPaused(false); return () => { stage.onMoved = null; stage.pause(false); }; }, [stage]);
  const pause = (on: boolean) => { stage?.pause(on); setPaused(on); };
  return (
    <div className="stage-tools flex flex-col items-start gap-2">
      <div className="flex w-full flex-wrap items-center gap-2">
        {back && <a className="hud-btn" href={`#${back.href}`}><Icon name="back" className="size-5" />{back.label}</a>}
        {side && onSide && <button type="button" className="hud-btn" onClick={() => onSide(side === 'R' ? 'L' : 'R')} aria-label={`Strona ${side === 'R' ? 'prawa' : 'lewa'}, zmień`}><Icon name="flip" className="size-5" />{side === 'R' ? 'Prawa' : 'Lewa'}</button>}
        {moved && <button type="button" className="hud-btn" onClick={() => stage?.recenter()}><Icon name="target" className="size-5" />Wróć</button>}
      </div>
      {views && view && onView && <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-panel/92 p-1 shadow-sm" role="radiogroup" aria-label="Co widać">{VIEWS.filter((v) => views.includes(v.id)).map((v) => <button key={v.id} type="button" role="radio" aria-checked={view === v.id} onClick={() => onView(v.id)} className={`min-h-9 shrink-0 rounded-full px-3 text-[0.95rem] font-semibold ${view === v.id ? 'bg-main text-white' : 'text-ink'}`}>{v.name}</button>)}</div>}
      {!plain && <div className="flex max-w-full flex-wrap gap-2">
        {motion && <button type="button" className="hud-btn" aria-pressed={paused} onClick={() => pause(!paused)}><Icon name={paused ? 'play' : 'pause'} className="size-5" />{paused ? 'Rusz dłońmi' : 'Zatrzymaj'}</button>}
        {motion && <button type="button" className="hud-btn" aria-label="Pokaż ruch od początku" onClick={() => { pause(false); stage?.restart(); }}><Icon name="replay" className="size-5" /></button>}
        <button type="button" className="hud-btn" aria-label="Obróć w lewo" onClick={() => stage?.nudge({ az: -30 })}><Icon name="back" className="size-5" /></button>
        <button type="button" className="hud-btn" aria-label="Obróć w prawo" onClick={() => stage?.nudge({ az: 30 })}><Icon name="next" className="size-5" /></button>
        <button type="button" className={`hud-btn ${motion ? 'max-sm:hidden' : ''}`} aria-label="Przybliż" onClick={() => stage?.nudge({ zoom: 0.78 })}><Icon name="plus" className="size-5" /></button>
        <button type="button" className={`hud-btn ${motion ? 'max-sm:hidden' : ''}`} aria-label="Oddal" onClick={() => stage?.nudge({ zoom: 1.28 })}><Icon name="minus" className="size-5" /></button>
      </div>}
    </div>
  );
}
