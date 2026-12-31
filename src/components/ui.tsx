import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Ev, Grip, Motion } from '../types';
import { useApp } from '../hooks/app';

const PATHS: Record<string, string> = {
  check: 'M5 12.5l4.5 4.5L19 7.5', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M6 6l12 12M18 6L6 18', replay: 'M5 12a7 7 0 107-7H8M11 2L8 5l3 3', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14',
  target: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v3M12 18v3M3 12h3M18 12h3', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', body: 'M12 7.5a2.4 2.4 0 100-4.8 2.4 2.4 0 000 4.8zM12 9.5v6M6 11.5l6-2 6 2M12 15.5l-3 6M12 15.5l3 6', heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.500 10c0 5.400-7.500 10-7.500 10z',
  run: 'M14.500 5.200a1.700 1.700 0 100-3.400 1.700 1.700 0 000 3.400zM7 10l3.500-3 3.500 1.500 1.500 3.500H19M12.500 8.500l-2 5.500 3.500 2.500v5M10.500 14L8.500 17.500H4', list: 'M4 6h16M4 12h16M4 18h16', move: 'M12 3v18M3 12h18M12 3l-2.500 2.500M12 3l2.500 2.500M12 21l-2.500-2.500M12 21l2.500-2.500M3 12l2.500-2.500M3 12l2.500 2.500M21 12l-2.500-2.500M21 12l-2.500 2.500', turn: 'M4 12a8 4 0 0116 0 8 4 0 01-11 3.700M9 12.500v3.700h3.700', flip: 'M7 4v16M7 4L4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3', warn: 'M12 4l9 16H3zM12 10v4.500M12 17.300v.2',
};
/** Gwiazdka przy kości albo mięśniu: dokłada do własnej listy, z której pyta sprawdzian. */
export function Star({ id }: { id: string }) { const { state, dispatch } = useApp(), on = state.mine.includes(id); return <button type="button" aria-pressed={on} className="inline-flex min-h-11 items-center gap-2 font-semibold text-main" onClick={() => dispatch({ t: 'mine', id })}><Icon name={on ? 'check' : 'plus'} className="size-5" />{on ? 'Na Twojej liście do nauki' : 'Dodaj do mojej listy'}</button>; }
export const Icon = ({ name, className = 'size-6' }: { name: string; className?: string }) => <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;

export const EV: Record<Ev, { t: string; d: string; c: string }> = {
  A: { t: 'Dobre badania', d: 'Przeglądy badań albo badania z losowaniem.', c: 'border-ok text-ok' }, B: { t: 'Małe badania', d: 'Pojedyncze lub małe badania albo zgoda ekspertów.', c: 'border-main text-main' },
  C: { t: 'Praktyka, mało badań', d: 'Tak robią terapeuci, badań prawie nie ma.', c: 'border-warn text-warn' }, D: { t: 'Badania temu przeczą', d: 'Sprawdzono i nie działa tak, jak się mówi.', c: 'border-stop text-stop' },
};
/** `advice`: ocena dotyczy zalecenia (np. „nie masuj, idź do lekarza”), a nie tego, że masaż pomaga. */
export const Evidence = ({ ev, note, advice, mute }: { ev: Ev; note: string; advice?: boolean; mute?: boolean }) => mute ? <Fold title="Skąd to zalecenie"><p>{note}</p></Fold> : (   // mute: ocena dotyczy masażu, więc przy „nie masuj, do lekarza” tylko by myliła
  <Fold title={advice ? 'Skąd to zalecenie' : 'Czy to działa? Badania'} tag={<span className={`rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[ev].c}`}>{EV[ev].t}</span>}><p>{note}</p><p className="mt-2 text-base text-mute">{EV[ev].t}: {EV[ev].d.charAt(0).toLowerCase() + EV[ev].d.slice(1)}</p></Fold>
);
export const Fold = ({ title, tag, children, open }: { title: string; tag?: ReactNode; children: ReactNode; open?: boolean }) => (
  <details open={open} className="group border-b border-line last:border-b-0"><summary className="flex min-h-13 items-center gap-2 py-2 font-semibold"><span className="flex-1">{title}</span>{tag}<Icon name="down" className="size-5 text-mute transition-transform group-open:rotate-180" /></summary><div className="pb-4">{children}</div></details>
);
export const Note = ({ tone, title, children }: { tone: 'ok' | 'warn' | 'stop' | 'main'; title?: string; children: ReactNode }) => (
  <div className={`rounded-xl border p-3 ${{ ok: 'border-ok/60 bg-ok/8', warn: 'border-warn/60 bg-warn/8', stop: 'border-stop bg-stop/7', main: 'border-main/50 bg-main/7' }[tone]}`}>{title && <p className={`mb-1 font-bold ${{ ok: 'text-ok', warn: 'text-warn', stop: 'text-stop', main: 'text-main' }[tone]}`}>{title}</p>}{children}</div>
);
export const Items = ({ list, num }: { list: string[]; num?: boolean }) => num
  ? <ol className="space-y-2">{list.map((x, i) => <li key={i} className="flex gap-3"><span className="num mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-raised text-sm font-bold">{i + 1}</span><span>{x}</span></li>)}</ol>
  : <ul className="space-y-1.5">{list.map((x, i) => <li key={i} className="flex gap-2.5"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-main" /><span>{x}</span></li>)}</ul>;
/** Jeden krok naraz, dużym drukiem, na życzenie czytany na głos: przy teście ręce są zajęte, a oczy na osobie. */
export function OneByOne({ list }: { list: string[] }) {
  const { state } = useApp(); const [i, setI] = useState(0), [loud, setLoud] = useState(false), [all, setAll] = useState(false); const n = Math.min(i, list.length - 1), go = (k: number) => { setI(k); if (loud) speak(list[k]!); };
  useEffect(() => { setI(0); return () => { try { window.speechSynthesis?.cancel(); } catch { /* bez głosu */ } }; }, [list]);
  if (list.length < 2) return <Items list={list} num />;
  return <section className="rounded-2xl bg-raised p-3"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-mute">Krok {n + 1} z {list.length}</p><div className="flex gap-2">{state.voice && <button type="button" className="hud-btn min-h-11 shadow-none" aria-pressed={loud} onClick={() => { const on = !loud; setLoud(on); if (on) speak(list[n]!); }}>Czytaj</button>}<button type="button" className="hud-btn min-h-11 min-w-11 shadow-none" aria-label="Poprzedni krok testu" disabled={n === 0} onClick={() => go(n - 1)}><Icon name="back" className="size-5" /></button><button type="button" className="hud-btn min-h-11 min-w-11 shadow-none" aria-label="Następny krok testu" disabled={n === list.length - 1} onClick={() => go(n + 1)}><Icon name="next" className="size-5" /></button></div></div>
    <p className="my-2 text-xl leading-snug" aria-live="polite">{list[n]}</p>
    <button type="button" className="mt-1 min-h-11 font-semibold text-main" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Zwiń kroki' : 'Pokaż wszystkie kroki'}</button>{all && <Items list={list} num />}</section>;
}
export const Chip = ({ on, onClick, children, radio }: { on: boolean; onClick: () => void; children: ReactNode; radio?: boolean }) => <button type="button" className="chip" {...(radio ? { role: 'radio', 'aria-checked': on } : { 'aria-pressed': on })} onClick={onClick}>{on && !radio && <Icon name="check" className="size-4" />}{children}</button>;

const FACE = ['Nic nie boli', 'Ledwo czuję', 'Lekko', 'Wyraźnie, ale do zniesienia', 'Przeszkadza', 'Mocno przeszkadza', 'Mocno', 'Bardzo mocno', 'Trudno wytrzymać', 'Prawie nie do wytrzymania', 'Najgorszy, jaki znam'];
export const Scale = ({ value, onChange, label }: { value: number | null; onChange: (n: number) => void; label: string }) => (
  <fieldset><legend className="mb-2 font-semibold">{label}</legend>
    <div role="radiogroup" aria-label={label} className="grid grid-cols-6 gap-1 sm:grid-cols-11">{FACE.map((_, n) => <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}: ${FACE[n]}`} onClick={() => onChange(n)} className={`num min-h-12 rounded-lg border text-base font-bold ${value === n ? 'border-ink bg-ink text-white' : n <= 2 ? 'border-ok/50 bg-ok/12' : n <= 5 ? 'border-warn/50 bg-warn/12' : 'border-stop/50 bg-stop/12'}`}>{n}</button>)}</div>
    <p className="mt-1.5 min-h-6 text-base text-mute">{value === null ? '0 to brak bólu, 10 najgorszy ból' : FACE[value]}</p></fieldset>
);

/** Mała litera na początku, ale nazwy własne i skróty (C7, Achilles) zostają. */
/** „2 tygodnie”, „5 tygodni”. */
export const plural = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many}`;
export const low = (t: string): string => (/^(Achilles|[A-ZŻŹĆŁŚÓ]{1,3}\d|[A-ZŻŹĆŁŚÓ]{2})/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
/** Krótka nazwa miejsca do wyliczanki: bez dopowiedzenia po przecinku. */
export const brief = (t: string): string => low(t.split(/[,:(]/)[0]!.trim());
export const GRIP: Record<Grip, string> = { kciuk: 'Jeden kciuk', kciuki: 'Kciuk na kciuku', opuszki: 'Opuszki palców', szczypta: 'Szczypta: mięsień między palcami', dlon: 'Cała dłoń', nasada: 'Nasada dłoni', piesc: 'Kostki pięści', przedramie: 'Przedramię', lokiec: 'Łokieć', kolyska: 'Palce pod czaszką, dłonie jak kołyska', oburacz: 'Obie dłonie, z dwóch stron' };
export const MOTION: Record<Motion, string> = { ucisk: 'naciśnij i trzymaj', wzdluz: 'powoli przesuwaj wzdłuż włókien', 'w-poprzek': 'przecieraj krótko w poprzek włókien', trzymanie: 'trzymaj w miejscu, nie dociskaj', ugniatanie: 'ugniataj spokojnie' };
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const czas = (s: number) => (s < 90 ? `${s} s` : `${Math.round(s / 30) / 2} min`.replace('.', ','));

let audio: AudioContext | null = null;
/** Telefony pozwalają na dźwięk tylko po dotknięciu, więc budzimy go przy starcie minutnika. */
export function wake() { try { audio ??= new AudioContext(); if (audio.state === 'suspended') void audio.resume(); } catch { /* dźwięk jest dodatkiem */ } }
/** Głos lektora jest wyłączony, dopóki ktoś sam go nie włączy w „Więcej”. To głos telefonu i często brzmi źle. */
let voice = false;
export function allowVoice(on: boolean) { voice = on; if (!on) try { window.speechSynthesis?.cancel(); } catch { /* bez głosu */ } }
/** Krótkie zdanie na głos, gdy ręce są zajęte. Bez głosu zostaje sygnał i drgnięcie telefonu. */
export function speak(t: string) { if (!voice) return; try { const s = window.speechSynthesis; if (!s) return; const v = s.getVoices().find((x) => x.lang.startsWith('pl')); if (!v) return; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = 0.98; s.speak(u); } catch { /* głos jest dodatkiem */ } }
export function ding(n = 1) { try { const c = audio; if (!c) throw new Error('bez dźwięku'); for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 520 + i * 130; o.connect(g).connect(c.destination); const t = c.currentTime + i * 0.28; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.9); o.start(t); o.stop(t + 1); } } catch { /* dźwięk jest dodatkiem */ } if ('vibrate' in navigator) navigator.vibrate(n > 1 ? [120, 90, 120] : 120); }
export const Sound = () => { const { state, dispatch } = useApp(); return <button type="button" className="hud-btn shadow-none" aria-pressed={state.sound} aria-label="Sygnał dźwiękowy" onClick={() => dispatch({ t: 'sound' })}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={state.sound ? 'M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11' : 'M4 10v4h4l5 4V6l-5 4zM17 9.500l5 5M22 9.500l-5 5'} /></svg></button>; };
/** Minutnik startuje tylko po naciśnięciu, nigdy sam. Liczy według zegara, więc wygaszony ekran go nie psuje. */
export function Timer({ sec, reps = 1, hint, onDone, onRun }: { sec: number; reps?: number; hint?: string[]; onDone?: () => void; onRun?: (on: boolean) => void }) {
  const { state } = useApp(); const [run, setRun] = useState(false), [left, setLeft] = useState(sec), [rep, setRep] = useState(1); const end = useRef(0), sound = useRef(state.sound); sound.current = state.sound;
  useEffect(() => { setRun(false); setLeft(sec); setRep(1); }, [sec, reps]);
  useEffect(() => { onRun?.(run); }, [run]); // eslint-disable-line
  useEffect(() => { if (!run) return; end.current = Date.now() + left * 1000; const f = () => { const l = Math.max(0, (end.current - Date.now()) / 1000); setLeft(l); if (l <= 0) { setRun(false); const last = rep >= reps; if (sound.current) ding(last ? 2 : 1); if (last) onDone?.(); else { setRep(rep + 1); setLeft(sec); } } }; const id = setInterval(f, 200); return () => clearInterval(id); }, [run]); // eslint-disable-line
  const past = sec - left, done = left <= 0 && rep >= reps; const h = hint?.length ? hint[Math.min(hint.length - 1, Math.floor((past / sec) * hint.length))] : null;
  return (
    <div className="rounded-2xl bg-raised p-3">
      <div className="flex items-center gap-3">
        <button type="button" className={`btn ${run ? 'btn-quiet' : 'btn-main'} min-h-14 flex-1`} onClick={() => { wake(); if (done) { setLeft(sec); setRep(1); setTimeout(() => setRun(true)); } else setRun(!run); }}><Icon name={run ? 'pause' : done ? 'replay' : 'play'} />{run ? 'Pauza' : done ? 'Jeszcze raz' : past > 0 ? 'Wznów' : rep > 1 ? `Powtórzenie ${rep}` : 'Start'}</button>
        <div className="text-right"><div className="num text-3xl leading-none font-bold" role="timer">{mmss(Math.ceil(left))}</div>{reps > 1 && <div className="num text-base text-mute">{rep} z {reps}</div>}</div>
        <Sound />
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full bg-main" style={{ width: `${(past / sec) * 100}%` }} /></div>
      {h && <p className="mt-2 text-base" aria-live="polite">{h}</p>}
    </div>
  );
}
/** Tekst strony bez sceny 3D. */
export const Page = ({ title, lead, back, children }: { title: string; lead?: string; back?: string; children: ReactNode }) => (
  <div className="mx-auto max-w-2xl">{back !== undefined && <a href={`#${back}`} className="mb-3 inline-flex min-h-11 items-center gap-1 font-semibold text-main"><Icon name="back" className="size-5" />Wróć</a>}<h1 className="text-3xl">{title}</h1>{lead && <p className="mt-2 text-lg text-mute">{lead}</p>}<div className="mt-5">{children}</div></div>
);
export const Row = ({ href, title, sub, lat, tag }: { href: string; title: string; sub?: string; lat?: string; tag?: ReactNode }) => <a href={`#${href}`} className="flex min-h-14 items-center gap-3 border-b border-line py-2.5 last:border-b-0 active:bg-raised"><span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span>{lat && <span className="lat block text-base leading-snug">{lat}</span>}{sub && <span className="block text-base leading-snug text-mute">{sub}</span>}</span>{tag}<Icon name="next" className="size-5 text-mute" /></a>;
