import { useEffect, useState, type ReactNode } from 'react';
import type { Gate } from '../types';
import { TEST } from '../data';
import { BEZ_NLPZ, BEZ_RAK, rady, BUDZI, CECHY, CZAS, DODATKI, KRESY, MIEJSCA_BOLU, RAZY, TYPY, ZDROWIE } from '../data/glowa';
import { ROUTINES, total } from '../data/routines';
import { EXERCISE } from '../data/exercises';
import { alarmy, nowa, podsumuj, wynik, type BolDzien, type Cecha, type Glowa as Odp, type Rodzaj, type Tak, type Wynik } from '../engine/glowa';
import { byAge, fitAge } from '../engine/wiek';
import { go, useApp } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Sheet } from '../components/Sheet';
import { TestStep } from '../components/TestStep';
import { Tools } from '../components/Tools';
import { Chip, Evidence, Fold, Icon, Items, Note, Page, Row, Scale } from '../components/ui';
import { useAlone } from '../hooks/sam';

type Krok = 'pilne' | 'dni' | 'zdrowie' | 'jaki' | 'cechy' | 'budzi' | 'obrot' | 'zwacz';
const KROKI: Krok[] = ['pilne', 'dni', 'zdrowie', 'jaki', 'cechy', 'budzi', 'obrot', 'zwacz'];
/** Testy tylko wtedy, gdy zmienią wynik, i nigdy w czasie napadu. */
const trasa = (k: Odp): Krok[] => KROKI.filter((x) => (x === 'obrot' ? k.budzi.includes('szyja') && k.teraz !== 'napad' : x === 'zwacz' ? k.budzi.includes('zucie') && k.teraz !== 'napad' : true));

const Wybor = <T extends string>({ q, hint, list, at, on }: { q: string; hint?: string; list: readonly { id: T; n: string }[]; at: T | null; on: (v: T) => void }) => <fieldset><legend className="font-semibold">{q}</legend>{hint && <p className="text-base text-mute">{hint}</p>}<div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={q}>{list.map((x) => <Chip key={x.id} radio on={at === x.id} onClick={() => on(x.id)}>{x.n}</Chip>)}</div></fieldset>;
const TNW: { id: Tak; n: string }[] = [{ id: 'tak', n: 'Tak' }, { id: 'nie', n: 'Nie' }, { id: 'nie-wiem', n: 'Nie wiem' }];

/** Głowa z bliska: tło całego działu. */
function useGlowa(on = true, typ?: Rodzaj) {
  const { stage } = useStage();
  useEffect(() => {
    if (!stage || !on) return; const m = typ && MIEJSCA_BOLU[typ], tyl = typ === 'szyjny' || typ === 'neuralgia'; const marks = m ? m.p.flatMap((p) => (m.obie ? (['R', 'L'] as const) : (['R'] as const)).map((s) => { const q = stage.place(p, s); return { at: q.at, r: q.r * 0.95, color: '#c2362b', a: 0.5, style: 0 as const }; })) : [];
    stage.set({ ...BARE, pose: 'stoi', marks }); stage.look({ at: stage.place('czolo', 'R').at.clone().set(0, 1.53, 0.04), d: 1.0, az: tyl ? -118 : -32, el: 6 });
  }, [stage, on, typ]);
}

export function GlowaWywiad({ sub }: { sub: string | undefined }) {
  const { state, dispatch } = useApp(); const k = state.glowa ?? nowa(), put = (p: Partial<Odp>) => dispatch({ t: 'glowa', k: { ...k, ...p } });
  const kroki = trasa(k), krok = kroki.includes(sub as Krok) ? (sub as Krok) : 'pilne', i = kroki.indexOf(krok), pilne = k.gates.length > 0; useGlowa(krok !== 'obrot' && krok !== 'zwacz');
  const dalej = (kk: Odp = k) => { const l = trasa(kk), n = l[l.indexOf(krok) + 1]; go(krok === 'pilne' && kk.gates.length ? '/glowa/wynik' : n ? `/glowa/${n}` : '/glowa/wynik'); };
  const wstecz = i > 0 ? `/glowa/${kroki[i - 1]}` : '/glowa';
  const pyt = alarmy(), wiek = byAge(pyt), lista = fitAge(pyt, state.age); const cecha = (c: Cecha, v: Tak) => put({ cechy: { ...k.cechy, [c]: v } });
  if (krok === 'obrot' || krok === 'zwacz') { const t = TEST[krok === 'obrot' ? 'tg-obrot-glowy' : 'tg-ucisk-zwacz']!; return <TestStep key={krok} t={{ ...t, positive: krok === 'obrot' ? 'W jedną stronę głowa obraca się wyraźnie mniej niż w drugą.' : 'Ucisk albo szerokie otwarcie ust wywołuje dokładnie ten ból głowy.' }} side="R" n="Test w pojedynkę" back={{ href: wstecz, label: 'Pytania' }} onAnswer={(r) => { const kk = { ...k, testy: { ...k.testy, [krok]: r } }; dispatch({ t: 'glowa', k: kk }); dalej(kk); }} onSkip={() => { const kk = { ...k, testy: { ...k.testy, [krok]: 'nie-wiem' as const } }; dispatch({ t: 'glowa', k: kk }); dalej(kk); }} />; }
  let title = '', body: ReactNode = null, moze = true;
  if (krok === 'pilne') {
    title = 'Najpierw bezpieczeństwo'; moze = pilne || (k.clear && (!wiek || state.age !== null));
    const grupa = (u: Gate['urgency'], nag: string) => { const l = lista.filter((g) => g.urgency === u); return l.length > 0 && <section key={u}><h2 className={`mb-2 text-lg font-bold ${u === 'teraz' ? 'text-stop' : u === 'dzis' ? 'text-warn' : 'text-main'}`}>{nag}</h2><ul className="space-y-2">{l.map((g) => { const on = k.gates.includes(g.id); return <li key={g.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => put({ gates: on ? k.gates.filter((x) => x !== g.id) : [...k.gates, g.id], clear: false })} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${on ? 'border-stop bg-stop/8' : 'border-line bg-panel'}`}><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 ${on ? 'border-stop bg-stop text-white' : 'border-mute'}`}>{on && <Icon name="check" className="size-4" />}</span><span className="min-w-0 flex-1"><b className="block font-semibold">{g.head}{g.any.length ? ':' : ''}</b>{g.note && <span className="block text-base text-mute">{g.note}</span>}{g.any.length > 0 && <span className="mt-1 block space-y-0.5 leading-snug">{g.any.map((x) => <span key={x} className="flex gap-2"><span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-stop" />{x}</span>)}</span>}</span></button></li>; })}</ul></section>; };
    body = <><p className="text-mute">Zaznacz pole, gdy zgadza się choć jeden jego punkt. Nie masz pewności? Też zaznacz.</p>
      {wiek && <Wybor q="Ile lat ma osoba, którą boli?" list={[{ id: 'do17', n: 'Do 17' }, { id: 'dorosly', n: '18–49' }, { id: 'od50', n: '50 i więcej' }] as const} at={state.age} on={(a) => { dispatch({ t: 'age', age: a }); put({ clear: false, gates: k.gates.filter((id) => fitAge(pyt, a).some((g) => g.id === id)) }); }} />}
      {grupa('teraz', 'Wymaga pomocy od razu')}{grupa('dzis', 'Wymaga lekarza dziś')}{grupa('tydzien', 'Wymaga lekarza w tym tygodniu')}
      <button type="button" className={`btn w-full ${k.clear ? 'btn-main' : 'btn-quiet'}`} aria-pressed={k.clear} onClick={() => put({ gates: [], clear: true })}>{k.clear && <Icon name="check" className="size-5" />}Nic z tego mnie nie dotyczy</button></>;
  }
  if (krok === 'dni') {
    title = 'Jak często boli?'; moze = !!k.teraz && !!k.razy && (k.razy === 'pierwszy' || (!!k.dni && (k.dni !== '15' || k.dlugo !== null) && !!k.zwykle && !!k.mocne));
    body = <><Wybor q="Czy głowa boli teraz?" list={[{ id: 'napad', n: 'Tak, mocno' }, { id: 'lekko', n: 'Tak, lekko' }, { id: 'nie', n: 'Teraz nie' }] as const} at={k.teraz} on={(v) => put({ teraz: v, ...(v === 'napad' ? { testy: {} } : {}) })} />{k.teraz === 'napad' && <a href="#/glowa/napad" className="btn btn-stop w-full">Przerwij pytania: co robić teraz</a>}
      <Wybor q="Ile razy bolało już tak samo?" list={RAZY} at={k.razy} on={(v) => put({ razy: v })} />
      {k.razy && k.razy !== 'pierwszy' && <><Wybor q="Ile dni w miesiącu boli głowa?" list={[{ id: '0-3', n: 'Do 3' }, { id: '4-14', n: '4–14' }, { id: '15', n: '15 i więcej' }, { id: 'nie-wiem', n: 'Nie wiem' }] as const} at={k.dni} on={(v) => put({ dni: v })} />
        {k.dni === '15' && <Wybor q="Od kiedy tak jest?" list={[{ id: 'nie', n: 'Krócej niż 3 miesiące' }, { id: 'tak', n: 'Dłużej' }] as const} at={k.dlugo === null ? null : k.dlugo ? 'tak' : 'nie'} on={(v) => put({ dlugo: v === 'tak' })} />}
        <Wybor q="Ile dni w miesiącu bierzesz zwykły lek przeciwbólowy?" hint="Paracetamol, ibuprofen, aspiryna. Licz dni, nie tabletki, także gdy boli co innego." list={[{ id: '0-9', n: 'Do 9' }, { id: '10-14', n: '10–14' }, { id: '15', n: '15 i więcej' }, { id: 'nie-wiem', n: 'Nie wiem' }] as const} at={k.zwykle} on={(v) => put({ zwykle: v })} />
        <Wybor q="A tryptan albo lek z kodeiną, tramadolem lub kofeiną?" list={[{ id: '0', n: 'Nie biorę' }, { id: '0-9', n: '1–9 dni' }, { id: '10', n: '10 dni i więcej' }, { id: 'nie-wiem', n: 'Nie wiem' }] as const} at={k.mocne} on={(v) => put({ mocne: v, ...(v === '0' ? { razem: null } : {}) })} />
        {(k.mocne === '0-9' || k.mocne === 'nie-wiem') && (k.zwykle === '0-9' || k.zwykle === 'nie-wiem') && <Wybor q="Ile dni w miesiącu razem, z jednym albo drugim lekiem?" list={[{ id: '0-9', n: 'Razem do 9' }, { id: '10', n: 'Razem 10 i więcej' }, { id: 'nie-wiem', n: 'Nie wiem' }] as const} at={k.razem} on={(v) => put({ razem: v })} />}
        <Wybor q="Masz jeden rodzaj bólu głowy czy dwa różne?" list={[{ id: 'nie', n: 'Jeden' }, { id: 'tak', n: 'Dwa różne' }] as const} at={k.dwa === null ? null : k.dwa ? 'tak' : 'nie'} on={(v) => put({ dwa: v === 'tak' })} />{k.dwa && <p className="rounded-xl bg-raised p-3">Dalej odpowiadaj tylko o tym gorszym. Potem możesz przejść pytania drugi raz, dla drugiego bólu.</p>}{!moze && <p className="text-base text-mute">Żeby iść dalej, odpowiedz na pytania o dni z bólem i o leki. „Nie wiem” też wystarczy.</p>}</>}</>;
  }
  if (krok === 'zdrowie') { title = 'Czy dotyczy Cię coś z tego?'; moze = k.zdrowie.length > 0; body = <><p className="text-mute">Wtedy pracę rękami na szyi i głowie najpierw uzgodnij z lekarzem.</p><div className="flex flex-wrap gap-2">{ZDROWIE.map((b) => <Chip key={b.id} on={k.zdrowie.includes(b.id)} onClick={() => put({ zdrowie: b.id === 'nic' ? ['nic'] : k.zdrowie.includes(b.id) ? k.zdrowie.filter((x) => x !== b.id) : [...k.zdrowie.filter((x) => x !== 'nic'), b.id] })}>{b.n}</Chip>)}</div></>; }
  if (krok === 'jaki') { title = 'Jaki to ból?'; moze = !!k.czas; body = <><Wybor q="Jak długo trwa, gdy nic nie weźmiesz?" list={CZAS} at={k.czas} on={(v) => put({ czas: v })} /><Wybor q="Jaki jest?" list={[{ id: 'pulsuje', n: 'Pulsuje' }, { id: 'sciska', n: 'Ściska jak opaska' }, { id: 'klujacy', n: 'Kłuje, strzela' }, { id: 'nie-wiem', n: 'Trudno powiedzieć' }] as const} at={k.jaki} on={(v) => put({ jaki: v })} /><Wybor q="Jak mocny, gdy jest najgorzej?" list={[{ id: 'slaby', n: 'Słaby' }, { id: 'sredni', n: 'Średni' }, { id: 'silny', n: 'Silny' }] as const} at={k.sila} on={(v) => put({ sila: v })} /></>; }
  if (krok === 'cechy') { title = 'Co dzieje się razem z bólem?'; const l = k.czas === 'do3h' ? [...CECHY, ...KRESY] : CECHY; moze = l.every((c) => !!k.cechy[c.id]) && (k.cechy.aura !== 'tak' || !!k.cechy['aura-nowa']); body = <>{l.map((c) => <Wybor key={c.id} q={c.q} {...(c.hint ? { hint: c.hint } : {})} list={TNW} at={k.cechy[c.id] ?? null} on={(v) => cecha(c.id, v)} />)}{k.cechy.aura === 'tak' && <Wybor q="Aura jest pierwszy raz albo bierzesz tabletki, plaster lub krążek z estrogenem?" list={TNW} at={k.cechy['aura-nowa'] ?? null} on={(v) => cecha('aura-nowa', v)} />}</>; }
  if (krok === 'budzi') {
    title = 'Co wywołuje ten ból?'; moze = k.budzi.length > 0;
    body = <><p className="text-mute">Chodzi o to, co go naprawdę zaczyna, a nie o to, co przy nim przeszkadza.</p><div className="flex flex-wrap gap-2">{BUDZI.map((b) => <Chip key={b.id} on={k.budzi.includes(b.id)} onClick={() => put({ budzi: b.id === 'nic' ? ['nic'] : k.budzi.includes(b.id) ? k.budzi.filter((x) => x !== b.id) : [...k.budzi.filter((x) => x !== 'nic'), b.id] })}>{b.n}</Chip>)}</div>
      {k.budzi.includes('szyja') && <Wybor q="Ból idzie od karku do przodu, zawsze po tej samej stronie?" list={TNW} at={k.cechy['od-karku'] ?? null} on={(v) => cecha('od-karku', v)} />}
      {k.teraz === 'napad' && k.budzi.some((x) => x === 'szyja' || x === 'zucie') && <p className="rounded-xl bg-raised p-3">Teraz mocno boli, więc testy pominę. Wróć do nich, gdy ból minie.</p>}</>;
  }
  return <><Tools back={{ href: wstecz, label: i ? 'Wstecz' : 'Ból głowy' }} plain /><Sheet id={`glowa-${krok}`} size="true" foot={<div className="flex gap-2"><a className="btn btn-quiet" href={`#${wstecz}`}><Icon name="back" className="size-5" />Wstecz</a><button type="button" className="btn btn-main flex-1" disabled={!moze} onClick={() => dalej()}>{pilne && krok === 'pilne' ? 'Co robić?' : i === kroki.length - 1 ? 'Pokaż wynik' : 'Dalej'}</button></div>}><div className="space-y-5"><div><p className="text-base text-mute">Krok {i + 1} z {KROKI.length - 2}</p><h1 className="text-2xl">{title}</h1></div>{body}</div></Sheet></>;
}

const dzis = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const minut = (id: string) => Math.max(1, Math.round(total(ROUTINES.find((r) => r.id === id)!) / 60));
const W = 'btn btn-main min-h-14 w-full text-lg';

/** Wejście do działu. */
export function GlowaStart() {
  const { state, dispatch } = useApp(); useGlowa(); const k = state.glowa, gotowe = !!k && !!k.czas && Object.keys(k.cechy).length > 3, p = podsumuj(state.bole, dzis());
  return <><Tools back={{ href: '/boli', label: 'Co boli?' }} /><Sheet id="glowa" size="mid" foot={<button type="button" className={W} onClick={() => { dispatch({ t: 'glowa', k: nowa() }); go('/glowa/pilne'); }}>{gotowe ? 'Odpowiedz od nowa' : 'Sprawdź, jaki to ból'}<Icon name="next" className="size-5" /></button>}><div className="space-y-5">
    <div><h1 className="text-2xl">Ból głowy</h1><p className="mt-1 text-mute">Kilka pytań i do dwóch prostych prób. Potem plan dla tego rodzaju bólu.</p></div>
    <a href="#/glowa/napad" className="btn btn-stop min-h-14 w-full text-lg">Boli mocno teraz</a>
    {gotowe && <a href="#/glowa/wynik" className="flex min-h-11 items-center justify-between font-semibold text-main">Ostatni wynik<Icon name="next" className="size-5" /></a>}
    <div><Row href="/glowa/dziennik" title="Dzienniczek bólu głowy" sub={p.dni ? `Ostatnie ${p.ile} dni: ból ${p.bol}, lek ${p.lek}` : 'Po 4 tygodniach mówi najwięcej. Zabierz go do lekarza'} /></div>
    <div><h2 className="mb-1 text-xl">Rodzaje bólu</h2>{(['migrena', 'napieciowy', 'szyjny', 'zuchwa', 'ucisk', 'wysilkowy', 'neuralgia', 'klaster'] as const).map((t) => <Row key={t} href={`/glowa/typ/${t}`} title={TYPY[t].n} sub={TYPY[t].krotko} />)}</div>
  </div></Sheet></>;
}

/** Plan dla jednego rodzaju: co teraz, czym pomóc rękami, co zmienia ból na dłużej. */
function Plan({ id, rece = 'tak', leki = false, ostroznie = false, tetnice = false, od, children }: { tetnice?: boolean; children?: ReactNode; id: Rodzaj; rece?: Wynik['rece']; leki?: boolean; ostroznie?: boolean; od?: 'wynik' }) {
  const t = TYPY[id], bezRak = rece === 'zgoda' || rece === 'nie', o = { bezRak, leki, ostroznie }, teraz = rady(t.teraz, o), poza = rady(t.poza, { bezRak, tetnice }), cwicz = (t.cwicz ?? []).filter((e) => !bezRak || e === 'oddech'), [solo, setSolo] = useAlone(), zestaw = solo ? t.sam : t.para;
  return <div className="space-y-5">
    {rece === 'napad' && <div className="space-y-2"><a className={W} href="#/glowa/napad">Napad trwa teraz: co robić</a><p>Masaż i ćwiczenia zostaw na czas, gdy ból osłabnie.</p></div>}
    <div><h3 className="mb-1.5 font-bold">Teraz</h3><Items list={teraz} /></div>
    {rece === 'zgoda' && (zestaw || t.napad) && <Note tone="warn" title="Rękami dopiero po zgodzie lekarza">Masz coś, przy czym masaż i ćwiczenia szyi wymagają jego zgody, więc nie ma ich na tej liście. Rady poniżej i powyżej możesz stosować od razu.</Note>}
    {rece === 'nie' && (zestaw || t.napad) && <Note tone="warn" title="Bez masażu do wizyty">Najpierw lekarz musi sprawdzić, skąd ten ból. Potem odpowiedz na pytania jeszcze raz.</Note>}
    {(zestaw || t.napad) && (rece === 'tak' || rece === 'lekko') && <div className="space-y-2"><h3 className="font-bold">Rękami</h3>
      {(zestaw || t.napad) && <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Z kim">{([[false, 'We dwoje'], [true, 'W pojedynkę']] as const).map(([v, n]) => <button key={n} type="button" role="radio" aria-checked={solo === v} onClick={() => setSolo(v)} className={`min-h-12 rounded-xl border-2 font-semibold ${solo === v ? 'border-main bg-main text-white' : 'border-line bg-panel'}`}>{n}</button>)}</div>}
      {zestaw && <a className={W} href={`#/po/${zestaw}`}><Icon name="play" />{t.napad ? 'Między napadami' : 'Prowadź krok po kroku'}, {minut(zestaw)} min</a>}{t.napad && <a className="btn btn-quiet w-full" href="#/glowa/napad">Napad trwa teraz</a>}</div>}
    {children}
    {poza.length + cwicz.length > 0 && <div><h3 className="mb-1.5 font-bold">Co zmienia ból na dłużej</h3><Items list={poza} />{cwicz.length > 0 && <div className="mt-2">{cwicz.map((e) => <Row key={e} href={`/cwiczenia/${e}`} title={EXERCISE[e]!.name} sub={EXERCISE[e]!.cue} />)}</div>}</div>}
    <Note tone="warn" title="Czego nie robić"><Items list={t.nie} /></Note>
    <Note tone="main" title="Kiedy do lekarza">{t.lekarz}</Note>
    <div>{od && <Fold title="Co to za ból?"><p>{t.co}</p><p className="mt-2">{t.odroznij}</p></Fold>}{t.ev ? <Evidence ev={t.ev} note={t.dowod} /> : <Fold title="Czy to działa? Badania" tag={<span className="rounded-md border border-mute px-1.5 py-0.5 text-sm font-semibold text-mute">Brak badań</span>}><p>{t.dowod}</p></Fold>}{t.zrodla.length > 0 && <ul className="mt-2 space-y-1">{t.zrodla.map((x) => <li key={x.t}><a className="inline-flex min-h-11 items-center text-main underline" href={x.url} target="_blank" rel="noreferrer">{x.t}</a></li>)}</ul>}</div>
  </div>;
}
export function GlowaTyp({ id }: { id: Rodzaj }) { useGlowa(true, id); const t = TYPY[id], k = useApp().state.glowa, v = k ? wynik(k) : null, stop = !!k?.gates.length || v?.rece === 'nie'; return <><Tools back={{ href: '/glowa', label: 'Ból głowy' }} /><Sheet id={`glowa-typ-${id}`} size="mid"><div className="space-y-5"><div><h1 className="text-2xl">{t.n}</h1><p className="text-base text-mute">{t.med}</p></div><p>{t.co}</p><p>{t.odroznij}</p><Plan id={id} rece={stop ? 'nie' : v?.rece === 'zgoda' ? 'zgoda' : 'tak'} tetnice={!!k?.zdrowie.includes('tetnice')} ostroznie={v?.ostroznie ?? false} leki={v?.leki ?? false} /></div></Sheet></>; }

/** Napad: najpierw bezpieczeństwo i dotyk, dopiero potem cokolwiek innego. */
export function GlowaNapad() {
  const [solo] = useAlone(), k = useApp().state.glowa, w = k ? wynik(k) : null, [znany, setZnany] = useState(false), zestaw = `glowa-napad-${solo ? 'sam' : 'para'}`; useGlowa();
  return <><Tools back={{ href: '/glowa', label: 'Ból głowy' }} plain /><Sheet id="glowa-napad" size="true" foot={znany ? <a className={W} href={`#/po/${zestaw}`}><Icon name="play" />Prowadź spokojnie, {minut(zestaw)} min</a> : <button type="button" className={W} onClick={() => { setZnany(true); document.getElementById('znany')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Nic z tego: co robić</button>}><div className="space-y-5"><h1 className="text-2xl">Boli mocno teraz</h1>
    <Note tone="stop" title="112, jeśli choć jedno się zgadza"><Items list={['Ból doszedł do szczytu w kilka minut albo szybciej, nawet jeśli już słabnie.', 'Nagle: słabnie lub drętwieje jedna strona, krzywe usta, opadła powieka, kłopot z mową, gorsze lub podwójne widzenie, zatacza Cię.', 'Drgawki, omdlenie, splątanie, uraz głowy albo gorączka i sztywny kark.', 'W ciąży lub do 6 tygodni po porodzie: silny ból, gorsze widzenie, ból pod żebrami albo nagły obrzęk.', 'Czerwone, bolesne oko i gorsze widzenie.', 'Boli też domowników albo ból mija na dworze: to może być czad. Najpierw wyjdź.', 'Po wysiłku w upale splątanie lub bardzo gorące ciało. Chłodź wodą.']} /></Note>
    <p><b>Ten ból jest inny niż Twoje zwykłe?</b> Lekarz jeszcze dziś. <a className="text-main underline" href="#/glowa/pilne">Sprawdź pytania</a></p>
    <div id="znany"><h2 className="mb-2 text-xl">To znany Ci ból</h2><Items num list={[w?.ostroznie ? BEZ_NLPZ : w?.leki ? 'Leki bierzesz ostatnio bardzo często. Zanim weźmiesz kolejny, zapytaj lekarza lub farmaceutę.' : 'Weź swój lek od lekarza, na początku napadu. Zwykły lek zgodnie z ulotką.', 'Ciemno, cicho, bez zapachów. Miska i woda obok.', 'Chłodny okład przez materiał na czoło i kark, do 10–15 minut, jeśli jest przyjemny.']} />{!w?.leki && !w?.ostroznie && <p className="mt-2 text-mute">W tym miesiącu lek był już przez 15 dni (tryptan lub lek złożony przez 10)? Albo ciąża lub leki na krzepliwość? Najpierw zapytaj lekarza lub farmaceutę.</p>}</div>
    <Note tone="warn" title="Bolą włosy, okulary albo poduszka?">Skóra jest teraz nadwrażliwa. Wtedy nie dotykajcie głowy ani szyi. Mocny ucisk, rozciąganie i ćwiczenia zostawcie na dzień bez bólu.</Note>
    <a className="btn btn-quiet w-full" href={`#/po/glowa-napad-${solo ? 'para' : 'sam'}`}>{solo ? 'Ktoś jest ze mną' : 'Nie ma nikogo obok'}</a>
    <a className="flex min-h-11 items-center justify-between font-semibold text-main" href="#/glowa/dziennik">Zapisz ten dzień w dzienniczku<Icon name="next" className="size-5" /></a></div></Sheet></>;
}

const PILNE = { teraz: ['Dzwoń pod 112', 'Nie masuj i nie czekaj, aż przejdzie.'], dzis: ['Lekarz jeszcze dziś', 'SOR albo nocna pomoc. Nie masuj, dopóki ktoś tego nie zbada.'], tydzien: ['Lekarz w tym tygodniu', 'Do tego czasu nie uciskaj głowy ani karku.'] } as const;
export function GlowaWynik() {
  const { state } = useApp(), k = state.glowa ?? nowa(), v = wynik(k), znaki = alarmy().filter((g) => k.gates.includes(g.id)), p = podsumuj(state.bole, dzis()); useGlowa(true, znaki.length ? undefined : v.tropy[0]?.id);
  const back = { href: `/glowa/${znaki.length ? 'pilne' : trasa(k).at(-1)}`, label: 'Odpowiedzi' };
  if (znaki.length) { const u = (['teraz', 'dzis', 'tydzien'] as const).find((x) => znaki.some((g) => g.urgency === x)) ?? 'dzis', [t, d] = PILNE[u]; return <><Tools back={back} plain /><Sheet id="glowa-pilne-wynik" size="true"><div className="space-y-4"><div className={`rounded-2xl p-4 text-white ${u === 'tydzien' ? 'bg-main' : 'bg-stop'}`}><h1 className="text-3xl">{t}</h1><p className="mt-1 text-lg">{d}</p>{u === 'teraz' && <a href="tel:112" className="btn mt-3 w-full bg-white text-stop">Zadzwoń 112</a>}</div>
    {znaki.map((g) => <div key={g.id} className="rounded-xl bg-raised p-3"><b>{g.title}</b><p>{g.what}</p></div>)}<a href="#/pilne" className="btn btn-quiet w-full">Gdzie i kiedy szukać pomocy</a></div></Sheet></>; }
  if (!k.clear || !k.czas) return <><Tools back={{ href: '/glowa', label: 'Ból głowy' }} plain /><Sheet id="glowa-pusty" size="mid"><div className="space-y-4"><h1 className="text-2xl">Najpierw kilka pytań</h1><a className={W} href="#/glowa/pilne">Zacznij</a></div></Sheet></>;
  const [a, b] = v.tropy, L = v.lekarz ? PILNE[v.lekarz] : null;
  const czemu = <>
    {a && a.za.length > 0 && <div><p className="mb-1.5 font-semibold">Zaznaczone cechy, które na to wskazują</p><div className="flex flex-wrap gap-1.5">{a.za.map((x) => <span key={x} className="rounded-full bg-main/10 px-3 py-1 text-deep">{x}</span>)}</div></div>}
    {b && <a href={`#/glowa/typ/${b.id}`} className="flex items-center gap-2 rounded-xl border border-line p-3"><span className="flex-1">Może też: <b>{TYPY[b.id].n}</b><span className="block text-base text-mute">{b.za.slice(0, 3).join(', ')}</span></span><Icon name="next" className="size-5" /></a>}
    {v.malo && !v.staly && v.lekarz !== 'dzis' && <Note tone="main" title="Prowadź dzienniczek">Cztery tygodnie zapisów powiedzą więcej niż jedna rozmowa.{v.brak.length > 0 && ` Zwróć uwagę: ${v.brak.slice(0, 4).join(', ')}.`} <a className="font-semibold text-main underline" href="#/glowa/dziennik">Otwórz dzienniczek</a></Note>}
    {v.dokladki.map((d) => <Note key={d} tone={d === 'leki' || d === 'aura' ? 'warn' : 'main'} title={DODATKI[d].n}>{(v.rece === 'zgoda' || v.rece === 'nie' ? BEZ_RAK[d] : null) ?? DODATKI[d].t}</Note>)}
  </>;
  return <><Tools back={back} /><Sheet id="glowa-wynik" size="mid"><div className="space-y-5">
    {L && v.lekarz === 'dzis' && <Note tone="stop" title={L[0]}><p className="mb-2 font-semibold">{L[1]}</p><Items list={v.czemu} /></Note>}
    <div><p className="text-base text-mute">{v.staly && !a ? 'Do zbadania' : v.malo ? (a ? 'Za mało danych, żeby wskazać pewniej. Może to być' : 'Za mało danych') : a!.fit === 'pasuje' ? 'Odpowiedzi pasują do' : 'Odpowiedzi mogą pasować do'}</p><h1 className="text-2xl">{a ? TYPY[a.id].n : v.staly ? 'Stały ból jednej strony głowy' : 'Trudno wskazać jeden rodzaj'}</h1>{a && <p className="mt-1 text-mute">{TYPY[a.id].krotko}</p>}</div>
    {L && v.lekarz !== 'dzis' && <Note tone="main" title={L[0]}><Items list={v.czemu} /></Note>}
    {v.lekarz !== 'dzis' && (a ? <Plan id={a.id} rece={v.rece} leki={v.leki} ostroznie={v.ostroznie} tetnice={k.zdrowie.includes('tetnice')} od="wynik">{czemu}</Plan> : <>{v.staly ? <Note tone="warn" title="Bez masażu do wizyty">Najpierw lekarz musi sprawdzić, skąd ten ból.</Note> : <Note tone="warn" title="Za mało danych, żeby dobrać masaż">Prowadź dzienniczek przez 4 tygodnie. Silny albo częsty ból pokaż lekarzowi w tym tygodniu.</Note>}{k.teraz === 'napad' && <a className={W} href="#/glowa/napad">Boli mocno teraz: co robić</a>}</>)}
    {(v.lekarz === 'dzis' || !a) && czemu}
    <Note tone="warn" title="To nie jest rozpoznanie">{!v.lekarz && 'Nie widać powodu do pilnej pomocy, ale pytaniami nie da się go wykluczyć. '}Jeśli ból się zmieni, nasili albo dojdzie coś nowego, odpowiedz jeszcze raz.</Note>
    <div><h2 className="mb-1.5 text-xl">Zabierz do lekarza</h2><p>Ile dni boli, ile dni bierzesz lek, jak długo trwa ból i co mu towarzyszy.</p><Row href="/glowa/dziennik" title="Dzienniczek bólu głowy" sub={p.dni ? `Ostatnie ${p.ile} dni: ból ${p.bol}, lek ${p.lek}` : 'Zacznij dziś: jeden zapis to kilka stuknięć'} /></div>
    {k.dwa && <button type="button" className="btn btn-quiet w-full" onClick={() => go('/glowa/jaki')}>Odpowiedz o drugim rodzaju bólu</button>}
  </div></Sheet></>;
}

const CO: { id: BolDzien['cechy'][number]; n: string }[] = [{ id: 'jedna', n: 'Jedna strona' }, { id: 'pulsuje', n: 'Pulsuje' }, { id: 'mdlosci', n: 'Mdłości' }, { id: 'swiatlo', n: 'Światło' }, { id: 'dzwiek', n: 'Dźwięki' }, { id: 'schody', n: 'Gorzej przy ruchu' }, { id: 'aura', n: 'Aura' }, { id: 'kark', n: 'Boli kark' }, { id: 'miesiaczka', n: 'Miesiączka' }, { id: 'trening', n: 'Po treningu' }];
const LEK: { id: NonNullable<BolDzien['lek']>; n: string }[] = [{ id: 'nie', n: 'Bez leku' }, { id: 'zwykly', n: 'Zwykły' }, { id: 'mocny', n: 'Tryptan lub złożony' }];
const GODZ = [1, 3, 6, 12, 24];
const dzien = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'short' });
export function GlowaDziennik() {
  const { state, dispatch } = useApp(), t = dzis(), [d, setD] = useState(t), p = podsumuj(state.bole, t), x = state.bole.find((y) => y.dzien === d) ?? null, put = (q: Partial<BolDzien>) => dispatch({ t: 'bol', d: { dzien: d, bol: 0, godzin: null, cechy: [], lek: null, ...x, ...q } });
  const dni = Array.from({ length: 28 }, (_, i) => { const e = new Date(`${t}T12:00:00`); e.setDate(e.getDate() - 27 + i); return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`; });
  return <Page title="Dzienniczek bólu głowy" lead="Stuknij dzień i zapisz. Dane zostają na tym urządzeniu." back="/glowa"><div className="space-y-6">
    <section className="rounded-2xl bg-panel p-4"><h2 className="mb-2 text-xl">Ostatnie 4 tygodnie</h2><div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label="Dzień">{dni.map((y) => { const z = state.bole.find((q) => q.dzien === y); return <button key={y} type="button" role="radio" aria-checked={d === y} aria-label={`${dzien(y)}: ${z ? (z.bol ? `ból ${z.bol}` : 'bez bólu') : 'brak zapisu'}${z?.lek && z.lek !== 'nie' ? ', lek' : ''}`} onClick={() => setD(y)} className={`num relative min-h-12 rounded-lg border text-base font-bold ${d === y ? 'outline-3 outline-offset-1 outline-ink' : ''} ${!z ? 'border-line bg-raised text-mute' : z.bol > 5 ? 'border-stop bg-stop/70 text-white' : z.bol > 2 ? 'border-warn bg-warn/25' : 'border-ok/50 bg-ok/15'}`}>{Number(y.slice(8))}{z?.lek && z.lek !== 'nie' && <span aria-hidden className="absolute top-1 right-1 size-2 rounded-full bg-ink" />}</button>; })}</div><p className="mt-2 text-base text-mute">Zielony: ból 0–2. Żółty: 3–5. Czerwony: 6 i więcej. Kropka: lek.</p></section>
    <section className="space-y-4 rounded-2xl bg-panel p-4"><h2 className="text-xl first-letter:uppercase">{d === t ? 'Dziś' : dzien(d)}</h2>
      <Scale label="Jak mocno bolała głowa?" value={x?.bol ?? null} onChange={(n) => put({ bol: n })} />
      {x && x.bol > 0 && <><Wybor q="Ile godzin?" list={GODZ.map((n) => ({ id: String(n), n: n === 24 ? 'Cały dzień' : `Do ${n}` }))} at={x.godzin === null ? null : String(x.godzin)} on={(v) => put({ godzin: Number(v) })} /><fieldset><legend className="mb-2 font-semibold">Co było razem z bólem?</legend><div className="flex flex-wrap gap-2">{CO.map((c) => <Chip key={c.id} on={x.cechy.includes(c.id)} onClick={() => put({ cechy: x.cechy.includes(c.id) ? x.cechy.filter((y) => y !== c.id) : [...x.cechy, c.id] })}>{c.n}</Chip>)}</div></fieldset></>}
      {x && <><Wybor q="Lek przeciwbólowy tego dnia?" list={LEK} at={x.lek} on={(v) => put({ lek: v })} /><p role="status" className="flex items-center gap-2 font-semibold text-ok"><Icon name="check" className="size-5" />{x.lek === null ? 'Ból zapisany. Zaznacz jeszcze lek.' : 'Zapisane na tym urządzeniu.'}</p><button type="button" className="btn btn-quiet w-full" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Wróć do kalendarza</button><button type="button" className="min-h-11 font-semibold text-stop" onClick={() => dispatch({ t: 'unbol', dzien: d })}>Usuń zapis tego dnia</button></>}</section>
    {p.dni > 0 && <section className="space-y-2 rounded-2xl bg-panel p-4"><h2 className="text-xl">Do pokazania lekarzowi</h2><p>Zapisane dni: <b>{p.dni}</b> z {p.ile}. Z bólem: <b>{p.bol}</b>, w tym z cechami migreny: <b>{p.migrenowe}</b>. Dni z lekiem: <b>{p.lek}</b>, w tym tryptan lub lek złożony: <b>{p.mocny}</b>.</p>
      {(p.lek >= 15 || p.mocny >= 10 || (p.lek >= 10 && p.mocny > 0)) && <Note tone="warn" title={DODATKI.leki.n}>{DODATKI.leki.t}</Note>}{p.lek >= 10 && p.lek < 15 && p.mocny === 0 && <Note tone="warn">Dni z lekiem jest już dużo. Od 15 w miesiącu lek sam może podtrzymywać ból.</Note>}{p.bol >= 15 && <Note tone="main" title="Lekarz w tym tygodniu">Głowa boli przynajmniej co drugi dzień. Pokaż ten dzienniczek lekarzowi.</Note>}{p.ile < 28 && <p className="text-base text-mute">Pełny obraz będzie po 4 tygodniach.</p>}</section>}
  </div></Page>;
}
