import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Exercise } from '../data/exercises';
import type { Motion } from '../motion/types';
import { uid, useApp } from '../hooks/app';
import { heavy, history, OK_PAIN, restOf, type Done } from '../engine/trening';
import { useAwake } from '../hooks/stage';
import { Icon, Sound, ding, mmss, speak, wake, low } from './ui';

export interface Drive { restart(): void; pause(on: boolean): void; scrub(k: number): void; flip(on: boolean): void; busy(on: boolean): void }
type Phase = 'stop' | 'start' | 'seria' | 'przerwa' | 'koniec';
const SWAP = 8;
/** Prowadzi całe ćwiczenie: liczy powtórzenia razem z ruchem na modelu, zmienia stronę i pilnuje przerw. */
export function Coach({ e, move, drive, loop, first = 'R', next }: { e: Exercise; move: Motion; drive: Drive; loop: RefObject<(() => void) | null>; first?: 'R' | 'L'; next?: { href: string; name: string } | undefined }) {
  const { state } = useApp(); const [ph, setPh] = useState<Phase>('stop'), [set, setSet] = useState(1), [half, setHalf] = useState(0), [rep, setRep] = useState(0), [left, setLeft] = useState(0), [hold, setHold] = useState(false); const on = ph !== 'stop' && ph !== 'koniec'; useAwake(on && !hold);
  const arm = ['bark', 'reka', 'lokiec', 'szyja', 'plecy'].includes(e.area), part = (right: boolean) => `${right ? 'prawa' : 'lewa'} ${arm ? 'strona' : 'noga'}`;
  const floor = !!move.props?.some((p) => p.kind === 'mata'), got = useRef(0);   // na macie trzeba czasu, żeby się położyć albo obrócić
  const tell = (t: string, n = 1) => { if (!state.sound) return; ding(n); speak(t); }; const end = useRef(0);
  const freeze = move.cues?.find((c) => /Trzymaj|Stój|Ręka wisi/.test(c.text))?.from ?? 0.4;
  const wait = (p: Phase, sec: number) => { setLeft(sec); end.current = Date.now() + sec * 1000; setPh(p); };
  const work = () => { setRep(0); setPh('seria'); drive.restart(); if (e.sec && e.id !== 'wahadlo') { drive.scrub(freeze + 0.02); drive.pause(true); } else drive.pause(false); if (e.sec) { setLeft(e.sec); end.current = Date.now() + e.sec * 1000; } };
  const begin = () => { wake(); setSet(1); setHalf(0); setHold(false); drive.busy(true); drive.flip(false); drive.restart(); drive.pause(false); got.current = 0; tell('Przygotuj się'); wait('start', floor ? 15 : 6); };
  const done = (n = e.reps ?? e.sec ?? 1) => { // koniec jednej strony albo serii; n: ile naprawdę zrobiono
    if (n > 0) got.current = n;
    if (e.each && half === 0) { setHalf(1); drive.flip(true); drive.pause(false); tell(`Teraz ${part(first === 'L')}`, 2); wait('przerwa', floor ? 12 : SWAP); return; }
    if (set >= e.sets) { drive.flip(false); drive.pause(false); drive.busy(false); setHalf(0); tell('Koniec. Dobra robota', 3); setPh('koniec'); return; }
    setSet(set + 1); setHalf(0); drive.flip(false); drive.pause(false); tell('Przerwa', 2); wait('przerwa', restOf(e));
  };
  const stop = () => { setPh('stop'); drive.pause(false); drive.flip(false); drive.busy(false); };
  const fn = useRef({ work, done }); fn.current = { work, done };
  useEffect(() => { loop.current = ph === 'seria' && !hold && e.reps ? () => { const n = rep + 1; if (n >= e.reps!) done(); else { setRep(n); if (state.sound) ding(); } } : null; return () => { loop.current = null; }; });
  useEffect(() => { if (hold || !(ph === 'start' || ph === 'przerwa' || (ph === 'seria' && e.sec))) return; end.current = Date.now() + left * 1000; const id = setInterval(() => { const l = (end.current - Date.now()) / 1000; setLeft(Math.max(0, l)); if (l <= 0) { clearInterval(id); if (ph === 'seria') fn.current.done(); else fn.current.work(); } }, 150); return () => clearInterval(id); }, [ph, hold, set, half]); // eslint-disable-line
  useEffect(() => { if (on) drive.pause(hold || (ph === 'seria' && !!e.sec && e.id !== 'wahadlo')); }, [hold]); // eslint-disable-line
  useEffect(() => () => { loop.current = null; }, []); // eslint-disable-line
  if (ph === 'stop') return <div className="flex gap-2"><button type="button" className="btn btn-main min-h-14 flex-1 text-lg" onClick={begin}><Icon name="play" />Ćwicz ze mną</button><Sound /></div>;
  if (ph === 'koniec') return <Finish e={e} next={next} again={begin} got={got.current} />;
  const big = ph === 'seria' && e.reps ? String(rep + 1) : mmss(Math.ceil(left)), side = e.each ? part((first === 'R') !== !!half) : '';
  const last = history(state.done, e.id)[0], kg = last?.kg;
  return <div className="flex items-center gap-3" role="group" aria-label="Prowadzenie ćwiczenia">
    <button type="button" className="hud-btn min-h-14 min-w-14 shadow-none" aria-label={hold ? 'Wznów' : 'Pauza'} onClick={() => setHold(!hold)}><Icon name={hold ? 'play' : 'pause'} className="size-6" /></button>
    <div className="min-w-0 flex-1"><p className="num text-4xl leading-none font-bold" role="timer">{big}{ph === 'seria' && e.reps ? <span className="text-xl text-mute"> z {e.reps}</span> : null}</p><p className="mt-1 text-base leading-snug text-mute">{ph === 'start' ? (kg ? `Przygotuj się. Ostatnio ${String(kg).replace('.', ',')} kg` : 'Przygotuj się') : ph === 'przerwa' ? (half ? `Teraz ${side}` : `Potem seria ${set}`) : `Seria ${set} z ${e.sets}${side ? `, ${side}` : ''}`}</p></div>
    <button type="button" className="btn btn-quiet" onClick={() => { if (ph === 'seria') done(e.sec ? Math.floor(e.sec - left) : rep); else work(); }}>{ph === 'seria' ? 'Pomiń' : 'Gotowe'}</button><button type="button" className="hud-btn shadow-none" aria-label="Zakończ" onClick={stop}><Icon name="close" className="size-5" /></button>
  </div>;
}

const Step = ({ label, value, unit, by, min, onChange }: { label: string; value: number; unit: string; by: number; min: number; onChange: (n: number) => void }) => <div className="min-w-0 flex-1"><p className="text-center text-base text-mute">{label}</p><div className="flex items-center justify-between rounded-full border border-line bg-raised"><button type="button" className="grid size-11 place-items-center" aria-label={`${label}: mniej`} onClick={() => onChange(Math.max(min, value - by))}><Icon name="minus" className="size-5" /></button><span className="num text-lg font-bold">{String(value).replace('.', ',')} <span className="text-base font-normal">{unit}</span></span><button type="button" className="grid size-11 place-items-center" aria-label={`${label}: więcej`} onClick={() => onChange(value + by)}><Icon name="plus" className="size-5" /></button></div></div>;
/** Po ćwiczeniu: ile poszło w ostatniej serii, z jakim ciężarem i jak bolało. Stuknięcie w ból zapisuje. */
function Finish({ e, next, again, got }: { got: number; e: Exercise; next?: { href: string; name: string } | undefined; again: () => void }) {
  const { state, dispatch } = useApp(); const id = useRef(uid()), was = useRef(history(state.done, e.id)[0]); const [n, setN] = useState(got || (e.reps ?? e.sec ?? 1)), [kg, setKg] = useState(was.current?.kg ?? 0), [pain, setPain] = useState<number | null>(null);
  const put = (d: Partial<Pick<Done, 'n' | 'kg' | 'pain'>>) => { const x = { n, kg, pain, ...d }; if (x.pain !== null) dispatch({ t: 'done', d: { id: id.current, at: new Date().toISOString(), ex: e.id, n: x.n, kg: x.kg, pain: x.pain, next: null } }); };
  if (!got) return <div className="space-y-2.5"><p className="text-center text-lg font-bold">Pominięte: {low(e.name)}</p><p className="text-center text-base text-mute">Nic nie zapisuję.</p><div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={again}><Icon name="replay" className="size-5" />Zrób teraz</button>{next && <a className="btn btn-main flex-1" href={`#${next.href}`}>Dalej<span className="sr-only">: {low(next.name)}</span><Icon name="next" className="size-5" /></a>}</div></div>;
  return <div className="space-y-2.5"><p className="text-center text-lg font-bold text-ok">Zrobione: {low(e.name)}</p>
    <div className="flex gap-2"><Step label="Ostatnia seria" value={n} unit={e.sec ? 's' : 'powt.'} by={e.sec ? 5 : 1} min={1} onChange={(v) => { setN(v); put({ n: v }); }} />{heavy(e) && <Step label="Ciężar" value={kg} unit="kg" by={kg >= 10 ? 2.5 : 1} min={0} onChange={(v) => { setKg(v); put({ kg: v }); }} />}</div>
    <div><p className="mb-1 text-base font-semibold">{pain === null ? 'Ile najbardziej bolało? Stuknij, a zapiszę' : pain > OK_PAIN ? 'Zapisane. Następnym razem lżej' : 'Zapisane. Jutro rano zapytam, jak jest'}</p><div className="grid grid-cols-6 gap-1 sm:grid-cols-11" role="radiogroup" aria-label="Najgorszy ból w ćwiczeniu">{Array.from({ length: 11 }, (_, i) => <button key={i} type="button" role="radio" aria-checked={pain === i} onClick={() => { setPain(i); put({ pain: i }); }} className={`num min-h-11 rounded-md border text-base font-bold ${pain === i ? 'border-ink bg-ink text-white' : i <= OK_PAIN ? 'border-ok/50 bg-ok/12' : i <= 5 ? 'border-warn/50 bg-warn/12' : 'border-stop/50 bg-stop/12'}`}>{i}</button>)}</div></div>
    <div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={again}><Icon name="replay" className="size-5" />Jeszcze raz</button>{next && <a className={`btn flex-1 ${pain === null ? 'btn-quiet' : 'btn-main'}`} href={`#${next.href}`}>Dalej<span className="sr-only">: {low(next.name)}</span><Icon name="next" className="size-5" /></a>}</div></div>;
}
