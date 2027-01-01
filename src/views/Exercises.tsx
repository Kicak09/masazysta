import { irritable } from '../engine/wywiad';
import { useState, type ReactNode } from 'react';
import { CONDITION } from '../data';
import { EXERCISE, EXERCISES, EX_AREAS, KITS, LESS, PLANS, stagesFor, dose, fitted, gentler, kitMinutes, usedIn, type Exercise, type Trial } from '../data/exercises';
import { clipOf } from '../motion/clips';
import { Mover, type Variant } from '../components/Mover';
import { Peek } from '../components/Figure';
import { advise, amount, history, morning, OK_PAIN, restOf } from '../engine/trening';
import { useApp } from '../hooks/app';
import { score } from '../hooks/ocena';
import { Morning } from '../components/Morning';
import { Fold, Icon, Items, Note, Page } from '../components/ui';

/** Ćwiczenie na liście: rusza się samo, a dawka jest w jednej linijce. */
export const ExCard = ({ e, from, n }: { e: Exercise; from?: string; n?: number }) => <a href={`#/cwiczenia/${e.id}${from ? `/${from}` : ''}`} className="flex items-center gap-3 rounded-2xl border border-line bg-panel p-2 active:bg-raised"><Peek get={() => clipOf(e.id)} className="size-24 shrink-0" /><span className="min-w-0 flex-1"><span className="block text-lg leading-tight font-bold">{n ? `${n}. ` : ''}{e.name}</span><span className="num mt-0.5 block font-semibold text-main">{dose(e)}</span><span className="block text-base leading-snug text-mute">{e.days}</span></span><Icon name="next" className="size-5 text-mute" /></a>;

export function Exercises() {
  const [area, setArea] = useState<string | null>(null);
  return <Page title="Ćwiczenia" lead="Stuknij, a zobaczysz ruch na modelu. Apka policzy powtórzenia i przerwy." back="/po">
    <h2 className="mb-2 text-xl">Zestawy</h2><div className="space-y-2">{KITS.map((k) => <a key={k.id} href={`#/cwiczenia/${k.ex[0]}/zestaw-${k.id}`} className="block rounded-2xl bg-panel p-3 active:bg-raised"><span className="flex items-center gap-2"><span className="flex-1 text-lg font-bold">{k.name}</span><Icon name="next" className="size-5 text-mute" /></span><span className="mt-2 flex gap-1.5">{k.ex.map((x) => <Peek key={x} get={() => clipOf(x)} className="aspect-square min-w-0 flex-1" />)}</span><span className="mt-2 block font-semibold">{k.sets ? `Około ${kitMinutes(k.ex, k.sets)} minuty` : `Około ${kitMinutes(k.ex)} minut. Po dwie serie: ${kitMinutes(k.ex, 2)}`}</span><span className="block text-base text-mute">{k.why}</span></a>)}</div>
    <h2 className="mt-7 mb-2 text-xl">Wszystkie</h2><div className="mb-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Część ciała"><button type="button" role="radio" aria-checked={!area} className="chip" onClick={() => setArea(null)}>Całe ciało</button>{EX_AREAS.map((a) => <button key={a.id} type="button" role="radio" aria-checked={area === a.id} className="chip" onClick={() => setArea(a.id)}>{a.name}</button>)}</div>
    {EX_AREAS.filter((a) => !area || a.id === area).map((a) => <section key={a.id} className="mb-6">{!area && <h3 className="mb-2 font-bold text-mute">{a.name}</h3>}<div className="grid gap-2 sm:grid-cols-2">{EXERCISES.filter((e) => e.area === a.id).map((e) => <ExCard key={e.id} e={e} />)}</div></section>)}
  </Page>;
}

const Tile = ({ t, children }: { t: string; children: ReactNode }) => <div className="rounded-xl bg-raised px-3 py-2"><p className="text-sm text-mute">{t}</p><p className="font-bold leading-snug">{children}</p></div>;
const pause = (s: number) => (s < 60 ? `${s} sekund` : s === 60 ? 'Minuta' : s % 60 ? `${Math.floor(s / 60)},5 minuty` : `${s / 60} minuty`);
export const Dose = ({ e }: { e: Exercise }) => <div className="grid grid-cols-2 gap-2"><Tile t="Ile">{dose(e)}</Tile><Tile t="Jak często">{e.days}</Tile>{e.slow && <Tile t="Tempo">{e.slow}</Tile>}{e.sets > 1 && <Tile t="Przerwa między seriami">{pause(restOf(e))}</Tile>}{e.gear && <Tile t="Potrzebujesz">{e.gear}</Tile>}</div>;

const day = (iso: string) => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'numeric' });
/** Ostatnie treningi słupkami i jedna rada: dołożyć, zostać czy zejść niżej. */
function Past({ e }: { e: Exercise }) {
  const { state } = useApp(); const all = history(state.done, e.id), tip = advise(e, state.done); if (!tip || morning(state.done).some((d) => d.ex === e.id)) return <Morning only={e.id} />; const l = all.slice(0, 7).reverse(), kg = l.some((d) => d.kg > 0), size = (d: (typeof l)[number]) => (kg ? d.kg : d.n), top = Math.max(1, ...l.map(size));
  return <div className="space-y-3"><Note tone={tip.tone} title={tip.title}><p>{tip.text}</p></Note>{l.length > 1 && <div role="img" aria-label={`Ostatnie treningi: ${l.map((d) => `${day(d.at)}: ${amount(e, d)}, ból ${d.pain}`).join('; ')}`}><p className="mb-1 text-base text-mute">Ostatnie treningi{kg ? ', w kilogramach' : e.sec ? ', w sekundach' : ', powtórzenia'}</p><div className="flex h-24 items-end gap-1.5">{l.map((d) => <div key={d.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"><span className="num text-base font-bold">{String(size(d)).replace('.', ',')}</span><span className={`w-full rounded-t-md ${d.pain > OK_PAIN || d.next === 'gorzej' ? 'bg-warn' : 'bg-main'}`} style={{ height: `${Math.max(6, (size(d) / top) * 48)}px` }} /><span className="num mt-0.5 text-sm text-mute">{day(d.at)}</span></div>)}</div>{l.some((d) => d.pain > OK_PAIN || d.next === 'gorzej') && <p className="mt-1 flex items-center gap-2 text-base text-mute"><span className="size-3 rounded-sm bg-warn" />Bolało ponad 3/10 albo rano było gorzej</p>}</div>}</div>;
}
/** Skąd przychodzi człowiek: plan problemu, gotowy zestaw albo lista. Od tego zależy, co jest następne. */
function trail(id: string, from?: string): { back: { href: string; label: string }; list: string[]; head: string } {
  const kit = KITS.find((k) => from === `zestaw-${k.id}`); if (kit) return { back: { href: '/cwiczenia', label: 'Ćwiczenia' }, list: kit.ex, head: kit.name };
  const plan = from && PLANS[from] ? stagesFor(from, 'plywanie') : null; if (plan && from) return { back: { href: '/boli/wynik', label: 'Plan' }, list: plan.find((s) => s.ex.includes(id))?.ex ?? [], head: CONDITION[from]?.name ?? '' };
  return { back: { href: '/cwiczenia', label: 'Ćwiczenia' }, list: [], head: '' };
}
export function ExerciseGuide({ id, from }: { id: string; from?: string | undefined }) {
  const { state } = useApp(), soft = !!from && !!state.draft && irritable(state.draft.k) === 'duza' && !!stagesFor(from, null, true)[0]?.ex.includes(id), e = soft ? gentler(EXERCISE[id]!) : fitted(EXERCISE[id]!, from, state.draft ? (score(state.draft.k.places).text('proba') as Trial | null) : null), t = trail(id, from), i = t.list.indexOf(id), nx = i >= 0 ? t.list[i + 1] : undefined; const hurt = !!from && !!PLANS[from] && state.draft ? state.draft.k.side : null, [side, setSide] = useState<'R' | 'L'>(hurt ?? 'R');   // z planu: zaczynamy od nogi, która boli
  const variants: Variant[] = [{ name: 'Dobrze', move: clipOf(id)!, glow: e.muscles }, ...(e.bad ? [{ name: 'Częsty błąd', bad: true, move: clipOf(e.bad)!, glow: e.muscles }] : [])]; const sets = KITS.find((k) => from === `zestaw-${k.id}`)?.sets; const [v, setV] = useState(0); const uses = usedIn(id);
  return <Mover id={`cw-${id}`} title={e.name} back={t.back} variants={variants} at={v} onAt={setV} speed={2} coach={sets ? { ...e, sets } : e} next={nx ? { href: `/cwiczenia/${nx}/${from}`, name: EXERCISE[nx]!.name } : undefined} {...(e.each ? { side, onSide: setSide } : {})} {...(t.head ? { top: <p className="text-base font-semibold text-mute">{t.head}{t.list.length > 1 && i >= 0 && <span className="font-normal">, ćwiczenie {i + 1} z {t.list.length}</span>}</p> } : {})}>
    {e.sets * (e.reps ?? 0) !== EXERCISE[id]!.sets * (EXERCISE[id]!.reps ?? 0) && <p className="font-semibold">{soft ? <>Ból łatwo się rozkręca, więc na start połowa serii: {dose(e)}.</> : <>Dawka na start z Twojej próby: {dose(e)}{e.sets === 4 ? ', z plecakiem 3–5 kg' : ''}.</>}</p>}
    {v === 1 ? <Note tone="stop" title="Tak nie">{e.wrong}</Note> : <p className="text-lg font-semibold text-deep">{e.cue}</p>}
    <Past e={e} /><Dose e={e} />{e.stop && <Note tone="warn">{e.stop}</Note>}
    <Items list={e.how} num />
    <div className="grid gap-2 sm:grid-cols-2"><Note tone="ok" title="Dołóż, gdy"><p>{e.more}</p></Note><Note tone="warn" title="Cofnij się, gdy"><p>{e.less ?? LESS}</p></Note></div>
    {uses.length > 0 && !t.head && <Fold title="Przy czym pomaga"><Items list={uses.map((c) => CONDITION[c]!.name)} /></Fold>}
  </Mover>;
}
