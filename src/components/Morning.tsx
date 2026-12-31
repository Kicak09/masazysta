import { useState } from 'react';
import { EXERCISE } from '../data/exercises';
import { PLACE } from '../data/places';
import { HURT, SPOTS } from '../engine/buty';
import { morningRun, today } from '../engine/nadzis';
import { DAWNS, morning } from '../engine/trening';
import { dateText, useApp } from '../hooks/app';
import { Chip, Icon, Note, Scale, low } from './ui';

/** Pytanie następnego ranka po ćwiczeniach: od niego zależy, czy dokładać. */
export function Morning({ only }: { only?: string }) {
  const { state, dispatch } = useApp(); const l = morning(state.done); if (!l.length || (only && !l.some((d) => d.ex === only))) return null; const names = [...new Set(l.map((d) => low(EXERCISE[d.ex]!.name)))]; const text = names.length > 3 ? `${names.slice(0, 3).join(', ')} i ${names.length - 3} więcej` : names.join(', ');
  return <Note tone="main" title="Jak jest rano po ćwiczeniach?"><p className="mb-3">Chodzi o miejsce, które bolało. Ostatnio: {text}.</p><div className="grid grid-cols-3 gap-2">{DAWNS.map((d) => <button key={d.id} type="button" className="btn btn-quiet px-2" onClick={() => dispatch({ t: 'dawn', ids: l.map((x) => x.id), next: d.id })}>{d.name}</button>)}</div></Note>;
}

/** Pytanie następnego ranka po biegu. Ból od 2/10 prosi jeszcze o miejsce, żeby dało się porównać buty. */
export function RunMorning() {
  const { state, dispatch } = useApp(); const r = morningRun(state.runs), [n, setN] = useState<number | null>(null), [at, setAt] = useState<string[]>([]); if (!r) return null; const shoe = state.shoes.find((s) => s.id === r.shoe)?.name ?? 'bieg';
  const put = (am: number, places: string[]) => { const all = [...new Set([...r.places, ...places])]; dispatch({ t: 'run', run: { ...r, am, pain: Math.max(r.pain, am), places: all, ...(all.length ? { spots: { ...Object.fromEntries(places.map((p) => [p, am])), ...r.spots } } : {}) } }); setN(null); setAt([]); };
  return <Note tone="main" title="Jak jest rano po biegu?"><p className="mb-3">{shoe}, {String(r.km).replace('.', ',')} km, {dateText(r.at)}. W biegu bolało {r.pain}/10.</p><Scale label="Najgorszy ból dziś rano" value={n} onChange={(x) => { if (x < HURT || r.places.length) put(x, []); else setN(x); }} />
    {n !== null && <><p className="mt-3 mb-2 font-semibold">Gdzie?</p><div className="flex flex-wrap gap-2">{SPOTS.map((p) => <Chip key={p} on={at.includes(p)} onClick={() => setAt(at.includes(p) ? at.filter((q) => q !== p) : [...at, p])}>{PLACE[p]!.name}</Chip>)}</div><button type="button" className="btn btn-main mt-3 w-full" disabled={!at.length} onClick={() => put(n, at)}>Zapisz</button></>}</Note>;
}
/** Na dziś: ile biec, w czym i jedno ćwiczenie. */
export function TodayCard() {
  const { state } = useApp(); const t = today(state); if (!t || morningRun(state.runs)) return null;
  return <section className="rounded-2xl border border-main/35 bg-main/8 p-4"><p className="font-semibold text-deep">Na dziś</p><p className="mt-0.5 text-xl font-bold">{t.run}</p>{t.note && <p className="mt-1">{t.note}</p>}<a href={`#${t.href}`} className="btn btn-main mt-3 w-full">{t.go}<Icon name="next" className="size-5" /></a>
    {t.ex && <a href={`#/cwiczenia/${t.ex.id}`} className="mt-2 flex min-h-12 items-center gap-2 rounded-xl bg-panel px-3 py-2"><span className="min-w-0 flex-1"><b>Do tego: {low(t.ex.name)}.</b> {t.ex.say}</span><Icon name="next" className="size-5 shrink-0 text-main" /></a>}</section>;
}
