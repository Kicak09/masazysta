import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Exercise } from '../data/exercises';
import type { Motion } from '../motion/types';
import { useApp } from '../hooks/app';
import { useAwake } from '../hooks/stage';
import { Icon, Sound, ding, mmss, speak, wake } from './ui';

export interface Drive { restart(): void; pause(on: boolean): void; scrub(k: number): void; flip(on: boolean): void; busy(on: boolean): void }
type Phase = 'stop' | 'start' | 'seria' | 'przerwa' | 'koniec';
const REST = 45, SWAP = 6;
/** Prowadzi całe ćwiczenie: liczy powtórzenia razem z ruchem na modelu, zmienia stronę i pilnuje przerw. */
export function Coach({ e, move, drive, loop, next }: { e: Exercise; move: Motion; drive: Drive; loop: RefObject<(() => void) | null>; next?: { href: string; name: string } | undefined }) {
  const { state } = useApp(); const [ph, setPh] = useState<Phase>('stop'), [set, setSet] = useState(1), [half, setHalf] = useState(0), [rep, setRep] = useState(0), [left, setLeft] = useState(0), [hold, setHold] = useState(false); const on = ph !== 'stop' && ph !== 'koniec'; useAwake(on && !hold);
  const tell = (t: string, n = 1) => { if (!state.sound) return; ding(n); speak(t); }; const end = useRef(0);
  const freeze = move.cues?.find((c) => /Trzymaj|Stój|Ręka wisi/.test(c.text))?.from ?? 0.4;
  const wait = (p: Phase, sec: number) => { setLeft(sec); end.current = Date.now() + sec * 1000; setPh(p); };
  const work = () => { setRep(0); setPh('seria'); drive.restart(); if (e.sec && e.id !== 'wahadlo') { drive.scrub(freeze + 0.02); drive.pause(true); } else drive.pause(false); if (e.sec) { setLeft(e.sec); end.current = Date.now() + e.sec * 1000; } };
  const begin = () => { wake(); setSet(1); setHalf(0); setHold(false); drive.busy(true); drive.flip(false); drive.restart(); drive.pause(false); tell('Przygotuj się'); wait('start', 4); };
  const done = () => { // koniec jednej strony albo serii
    if (e.each && half === 0) { setHalf(1); drive.flip(true); drive.pause(false); tell('Druga strona', 2); wait('przerwa', SWAP); return; }
    if (set >= e.sets) { drive.flip(false); drive.pause(false); drive.busy(false); setHalf(0); tell('Koniec. Dobra robota', 3); setPh('koniec'); return; }
    setSet(set + 1); setHalf(0); drive.flip(false); drive.pause(false); tell('Przerwa', 2); wait('przerwa', e.sets > 1 ? REST : SWAP);
  };
  const stop = () => { setPh('stop'); drive.pause(false); drive.flip(false); drive.busy(false); };
  const fn = useRef({ work, done }); fn.current = { work, done };
  useEffect(() => { loop.current = ph === 'seria' && !hold && e.reps ? () => { const n = rep + 1; if (n >= e.reps!) done(); else { setRep(n); if (state.sound) ding(); } } : null; return () => { loop.current = null; }; });
  useEffect(() => { if (hold || !(ph === 'start' || ph === 'przerwa' || (ph === 'seria' && e.sec))) return; end.current = Date.now() + left * 1000; const id = setInterval(() => { const l = (end.current - Date.now()) / 1000; setLeft(Math.max(0, l)); if (l <= 0) { clearInterval(id); if (ph === 'seria') fn.current.done(); else fn.current.work(); } }, 150); return () => clearInterval(id); }, [ph, hold, set, half]); // eslint-disable-line
  useEffect(() => { if (on) drive.pause(hold || (ph === 'seria' && !!e.sec && e.id !== 'wahadlo')); }, [hold]); // eslint-disable-line
  useEffect(() => () => { loop.current = null; }, []); // eslint-disable-line
  if (ph === 'stop') return <div className="flex gap-2"><button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={begin}><Icon name="play" />Ćwicz ze mną</button><Sound /></div>;
  if (ph === 'koniec') return <div className="space-y-2"><p className="text-center text-lg font-bold text-ok">Zrobione: {e.name.toLowerCase()}</p><div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={begin}><Icon name="replay" className="size-5" />Jeszcze raz</button>{next && <a className="btn btn-main flex-1" href={`#${next.href}`}>Dalej: {next.name.toLowerCase()}<Icon name="next" className="size-5" /></a>}</div></div>;
  const big = ph === 'seria' && e.reps ? String(rep + 1) : mmss(Math.ceil(left)), side = e.each ? (half ? 'druga strona' : 'pierwsza strona') : '';
  return <div className="flex items-center gap-3" role="group" aria-label="Prowadzenie ćwiczenia">
    <button type="button" className="hud-btn min-h-14 min-w-14 shadow-none" aria-label={hold ? 'Wznów' : 'Pauza'} onClick={() => setHold(!hold)}><Icon name={hold ? 'play' : 'pause'} className="size-6" /></button>
    <div className="min-w-0 flex-1"><p className="num text-4xl leading-none font-bold" role="timer">{big}{ph === 'seria' && e.reps ? <span className="text-xl text-mute"> z {e.reps}</span> : null}</p><p className="mt-1 truncate text-base text-mute">{ph === 'start' ? 'Przygotuj się' : ph === 'przerwa' ? (half ? 'Zmień stronę' : `Przerwa. Dalej seria ${set}`) : `Seria ${set} z ${e.sets}${side ? `, ${side}` : ''}`}</p></div>
    <button type="button" className="btn btn-quiet" onClick={() => { if (ph === 'seria') done(); else work(); }}>Pomiń</button><button type="button" className="hud-btn shadow-none" aria-label="Zakończ" onClick={stop}><Icon name="close" className="size-5" /></button>
  </div>;
}
