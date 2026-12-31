import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Urgency } from '../types';
import { POINT_MUSCLE, TEST } from '../data';
import { PLACE, roots } from '../data/places';
import { MOVES, said, SIGNS, WHENS, type Opt } from '../data/vocab';
import { daily, DESK_WHY, deskTips, forSport } from '../data/biurko';
import { JOINTS } from '../data/joints';
import { RUN_FAULTS } from '../data/running';
import { SWIM_FAULTS } from '../data/swimming';
import { EXERCISE, startAt, stagesFor, TRIALS, trialStage, type Trial } from '../data/exercises';
import { ROUTINES, total } from '../data/routines';
import { TEAR_OF } from '../engine/noga';
import { CLOT, decide, gatesFor, groupsOf, outcome, plan, retestMore, retestMove, sparse, untested, type Case, type Fit, type Match } from '../engine/triage';
import { useApp, go } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { painMarks, spot } from '../hooks/miejsce';
import { useAlone } from '../hooks/sam';
import { score, useKeep } from '../hooks/ocena';
import { INSTEAD } from '../data/sobie';
import { prosto } from '../data/nazwy';
import { first as firstOf } from '../data/zdania';
import { selfMotion } from '../motion/sobie';
import { EMPTY as BARE } from '../scene/empty';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { ExCard } from './Exercises';
import { usual } from '../engine/trening';
import { planOrder } from '../engine/prowadz';
import { doseFor } from '../engine/dawka';
import { FROM, LADDER_FIRST, ladderWhy, nextDose, sayDose } from '../engine/jutro';
import type { SportId } from '../data/powrot';
import { Chip, Evidence, Fold, Icon, Items, Note, Row, Scale } from '../components/ui';

const FIT: Record<Fit, { t: string; n: number }> = { mocno: { t: 'Odpowiedzi mocno do tego pasują', n: 3 }, dosc: { t: 'Odpowiedzi dość dobrze pasują', n: 2 }, slabo: { t: 'To tylko luźne dopasowanie', n: 1 } };
/** Zanim lekarz odpowie: ruch i przerwy, bez żadnego ucisku. Pozycje siedzące i stojące, bez skrętów i skłonów, bo pytanie obejmuje też osteoporozę i ciążę. */
const MEANWHILE = (g: string[]): string[] => (g.some((x) => ['szyja', 'glowa', 'bark', 'plecy', 'przod'].includes(x)) ? ['broda-siad', 'rece-bokiem'] : g.includes('reka') ? ['rece-bokiem'] : ['wstawanie']), GENTLY: Record<string, string> = { 'broda-siad': '10 razy, kilka razy dziennie', 'rece-bokiem': 'Bez hantli, 10 razy', wstawanie: '10 razy, przytrzymaj się stołu' };
const URG: Record<Exclude<Urgency, 'sam'>, { t: string; d: string }> = {
  teraz: { t: 'Dzwoń pod 112', d: 'Nie masuj i nie czekaj, aż przejdzie.' }, dzis: { t: 'Jeszcze dziś: SOR albo nocna pomoc', d: 'Nie masuj, dopóki ktoś Cię nie zbada.' }, tydzien: { t: 'Pokaż to w tym tygodniu', d: 'Umów lekarza lub fizjoterapeutę. Do tego czasu nie masuj tego miejsca.' },
};
/** Możliwe pęknięcie zmęczeniowe kości: najważniejsze zdanie to „nie biegaj”. */
export const BONE = /zmeczeniowe|s-(piszczel|pieta|srodstopie)-zlamanie|s-lodkowata|s-piata-kosc|i-kregoszczelina|i-zebro-wioslarza/;
const LEGS = ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'];
const low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1), name = (list: Opt[], id: string, day: boolean) => { const o = list.find((x) => x.id === id); return o ? said(o, day) : id; };
const why = (m: Match, k: Case): string[] => m.why.map((w) => { const [t, id] = [w[0], w.slice(2)]; return t === 'm' ? name(MOVES, id, daily(k.sport)) : t === 'w' ? name(WHENS, id, daily(k.sport)) : t === 's' ? name(SIGNS, id, daily(k.sport)) : `Test „${TEST[id]!.name}”: ${k.tests[id] === 'tak' ? 'tak' : 'nie'}`; });
/** Pierwsze zdanie opisu na wierzchu, reszta pod „Dlaczego tak myślę”. */
const DESK_MIN = Math.round(total(ROUTINES.find((r) => r.id === 'biurko-solo')!) / 60);
type Tab = 'dzis' | 'cwicz' | 'ruch';

export function Result({ k: all, onBack }: { k: Case; onBack: () => void }) {
  const { dispatch, state } = useApp(); const { stage } = useStage(); const [only, setOnly] = useState<string | null>(null); const k = useMemo(() => (only ? { ...all, places: [only] } : all), [all, only]);
  const v = useMemo(() => decide(k), [k]), pts = plan(v), c = v.top?.c; const kept0 = score(all.places), mem = kept0.text, keep = kept0.set, num = kept0.get;
  const [before, setBefore] = useState(() => num('przed')), [after, setAfter] = useState(() => num('po')), [kept, setKept] = useState(false), [tab, setTab] = useState<Tab>(() => (mem('karta') as Tab | null) ?? 'dzis'); const show = (t: Tab) => { setTab(t); keep('karta', t); };
  // Karta zawsze otwiera się od początku: pasek kart jest przyklejony, więc miejsce wskazuje znacznik tuż nad nim.
  const start = useRef<HTMLElement>(null), toTop = () => requestAnimationFrame(() => { const a = start.current, box = a?.closest('.sheet-scroll'); if (a && box) { const d = a.getBoundingClientRect().top - box.getBoundingClientRect().top; if (d < 0) box.scrollTop += d; } });
  useEffect(() => { if (!stage || !k.places[0]) return; const q = spot(stage, k, k.places[0], k.side); stage.set({ ...BARE, pose: 'stoi', marks: painMarks(stage, k) }); stage.look({ at: q.at, n: q.n, d: 1.2 }); }, [stage, k]); // eslint-disable-line
  const u = v.waits && v.hands ? null : v.gate?.urgency ?? v.soon ?? (v.kind === 'pilne' || v.kind === 'lekarz' ? (c && c.urgency !== 'sam' ? c.urgency : v.rule[0]?.c.urgency ?? 'tydzien') : null); const urg = u && u !== 'sam' ? URG[u] : null, red = u === 'teraz' || u === 'dzis' || !!v.gate;
  const thrombus = v.kind === 'pilne' && (!!v.gate?.id.startsWith('g-zakrzep') || c?.id === CLOT); useEffect(() => { if (thrombus && !state.clot) dispatch({ t: 'clot', at: new Date().toISOString() }); }, [thrombus]); // eslint-disable-line
  const torn = v.kind !== 'pilne' && c ? TEAR_OF[c.id] : undefined; useEffect(() => { if (torn && !state.tear) dispatch({ t: 'tear', tear: { at: new Date().toISOString(), part: torn } }); }, [torn]); // eslint-disable-line
  const see = (seen: boolean) => dispatch({ t: 'draft', draft: { k: { ...all, seen }, step: 'wynik' } });
  const legs = groupsOf(k.places).some((g) => LEGS.includes(g)); const bone = !!c && (BONE.test(c.id) || (!v.hands && !!v.because && legs && k.when.includes('noc'))) || v.gate?.id === 'g-noc';
  const ask = v.gate?.id === 'g-leki' && k.gates.length === 1;
  const o = before !== null && after !== null ? outcome(before, after) : null; const joints = c && v.hands ? JOINTS.filter((j) => j.conditions.includes(c.id) && j.who !== 'fizjo') : [];
  const steps = c && !red && !bone && v.kind !== 'nie-wiem' && (v.kind === 'praca' || c.urgency === 'sam') ? stagesFor(c.id, k.sport) : []; const runner = k.sport === 'bieganie' && legs, faults = c && runner && c.urgency === 'sam' ? RUN_FAULTS.filter((f) => f.conditions.includes(c.id)).slice(0, 4) : [];
  const stroke = c && k.sport === 'plywanie' && c.urgency === 'sam' ? SWIM_FAULTS.filter((f) => f.conditions.includes(c.id)) : [];
  const day = daily(k.sport), desk = k.sport === 'biurko', now = c ? forSport(c.now, k.sport) : [], fix = c ? forSport(c.fix, k.sport) : []; const known = !v.gate && c && v.kind !== 'nie-wiem'; const tabs: { id: Tab; n: string }[] = known && !red && !bone ? [{ id: 'dzis', n: 'Dziś' }, ...(steps.length || fix.length ? [{ id: 'cwicz' as const, n: steps.length ? 'Ćwicz' : 'Na dłużej' }] : []), ...(desk || (!day && (c.sport || faults.length || stroke.length)) ? [{ id: 'ruch' as const, n: desk ? 'W pracy' : runner ? 'Bieganie' : 'Sport' }] : [])] : []; const at = tabs.some((t) => t.id === tab) ? tab : 'dzis';
  const store = useKeep(all, v), save = () => { store(before, after); setKept(true); };
  const [solo, setSolo] = useAlone(); const dose = c && v.hands && pts[0] ? pts.map((p) => doseFor(c, POINT_MUSCLE[p]!)) : [], top = Math.max(0, ...dose.map((d) => d.top));
  const own = (p: string): 'ucisk' | 'ruch' | null => { const m = POINT_MUSCLE[p]!, q = stage?.point(p, 'R'); return q && selfMotion(m.id, { s: [q.s.x, q.s.y, q.s.z], d: [q.d.x, q.d.y, q.d.z] }) ? (INSTEAD(m) ? 'ruch' : 'ucisk') : null; };
  const rows = solo ? pts.map((p) => ({ p, own: own(p) })).sort((a, b) => +!a.own - +!b.own) : (c ? planOrder(c, pts) : pts).map((p) => ({ p, own: null }));
  const thin = sparse(all), noTests = untested(k), can = !!known && v.hands && pts.length > 0 && at === 'dzis' && (!solo || rows.some((x) => x.own)) && o === null, lead1 = c ? firstOf(c.what) : ['', ''];
  const hasTrial = steps.length > 0 && !!c && trialStage(c.id) > 0, [trial, setTrial] = useState<Trial | null>(() => mem('proba') as Trial | null), from0 = hasTrial && trial && c ? startAt(c.id, trial) : 0;
  const again = <div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={onBack}><Icon name="back" className="size-5" />Popraw odpowiedzi</button><button type="button" className="btn btn-quiet flex-1" onClick={() => { kept0.drop('przed', 'po', 'karta', 'od', 'wpis', 'seria', 'proba'); dispatch({ t: 'draft', draft: null }); go('/boli'); }}>Zacznij od nowa</button></div>;
  const missed = !all.clear && gatesFor(k.places, k.sport, k.head).length > 0 && !all.gates.length;

  // Na wierzchu tylko to, co robi się teraz i jutro. Lista miejsc i rady czekają pod nagłówkami.
  const first = c ? c.handsNote.split(/(?<=[.!?]) (?=[A-ZŁŚŻŹĆ„])/).filter((t) => /odczekaj|[Dd]opiero (po|gdy|potem)|aż puści/.test(t)).join(' ') : '';
  const today = known && <div className="space-y-4">
    {v.hands && pts.length > 0 ? <section className="space-y-3">
      <Scale label={`Najpierw sprawdź: ${low(retestMove(c.retest))}. Ile boli teraz?`} value={before} onChange={(n) => { setBefore(n); keep('przed', n); setKept(false); }} />
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kto pracuje">{([['Robię to sobie', true], ['Ktoś mi pomaga', false]] as const).map(([t, x]) => <button key={t} type="button" role="radio" aria-checked={solo === x} className={`min-h-12 rounded-xl border-2 px-1 font-bold ${solo === x ? 'border-main bg-main text-white' : 'border-main/50 text-main'}`} onClick={() => setSolo(x)}>{t}</button>)}</div>
      {first && <p className="font-semibold">{first}</p>}
      <div className="rounded-2xl bg-panel px-4"><Fold title={`Miejsca po kolei: ${rows.length}`}>
        <p className="mb-2 text-base">{solo ? `Piłką, ręcznikiem albo własną dłonią, pokażę jak. Nacisk najwyżej ${top} na 10.` : c.handsNote}</p>
        <ol className="mb-2 overflow-hidden rounded-2xl border border-line">{rows.map(({ p, own: w }, n) => { const m = POINT_MUSCLE[p]!, pt = m.points.find((x) => x.id === p)!, hits = pt.refers?.some((x) => roots(k.places).includes(x)); return <li key={p} className="border-b border-line last:border-b-0"><a href={`#/punkt/${p}/${k.side}/boli/${c.id}`} className="flex min-h-16 items-center gap-3 px-3 py-2 active:bg-raised"><span className="num grid size-8 shrink-0 place-items-center rounded-full bg-main font-bold text-white">{n + 1}</span><span className="min-w-0 flex-1"><b className="block">{prosto(m.id)}</b><span className="block text-base leading-snug text-mute">{m.pl}: {low(pt.name)}{hits ? '. Potrafi boleć właśnie tam, gdzie wskazujesz' : ''}{solo && w !== 'ucisk' ? `. ${w === 'ruch' ? 'Na sobie: ruch zamiast ucisku' : 'Na sobie nie uciskaj'}` : ''}</span></span><Icon name="next" className="size-5 text-mute" /></a></li>; })}</ol></Fold></div>
      <Note tone="warn" title="Nie rób">{c.avoid}</Note>
      {before !== null && <Scale label="Po pracy zrób ten sam ruch. Ile boli?" value={after} onChange={(n) => { setAfter(n); keep('po', n); store(before, n); setKept(true); }} />}{before !== null && retestMore(c.retest) && <p className="text-base text-mute">{retestMore(c.retest)}</p>}
      {o && <Note tone={o.id === 'lepiej' ? 'ok' : o.id === 'gorzej' ? 'stop' : 'warn'} title={o.title}>{o.text}{o.id === 'lepiej' && tabs.some((t) => t.id === 'cwicz') && <button type="button" className="btn btn-main mt-3 w-full" onClick={() => { show('cwicz'); toTop(); }}>Co utrwali tę ulgę<Icon name="next" className="size-5" /></button>}</Note>}
    </section> : v.bare ? <Note tone="warn" title="Dziś bez ucisku">Boli dokładnie tam, gdzie pracowałyby dłonie, a na to miejsce nie wolno teraz naciskać. Zostań przy tym, co niżej.</Note>
      : <Note tone="stop" title="Tu bez masażu">{c.massage === 'nie' ? `${c.handsNote} ${c.avoid}` : <>Najpierw niech ktoś to zbada. Do tego czasu nie uciskaj i nie rozciągaj tego miejsca.{v.waits && <button type="button" className="btn btn-quiet mt-3 w-full" onClick={() => see(true)}>Ktoś już to zbadał i pozwolił na masaż</button>}</>}</Note>}
    {!day && steps.length > 0 && <Tomorrow k={k} ex={steps[0]!.ex.slice(0, 2)} from={c.id} pain={after ?? before} legs={legs} />}
    {now.length > 0 && !(bone && c.urgency === 'sam') && (v.hands && pts.length > 0 ? <div className="rounded-2xl bg-panel px-4"><Fold title="Co pomaga od razu"><Items list={now} /></Fold></div> : <section><h2 className="mb-2 text-xl">Co pomaga od razu</h2><Items list={now} /></section>)}
    {day && c.time && <p className="text-mute">{c.time}</p>}
    {joints.length > 0 && <div className="rounded-2xl bg-panel px-4"><Fold title="Staw w ruchu, bez bólu"><p className="mb-1 text-base text-mute">Dodatek, gdy sam masaż nie wystarcza.</p>{joints.slice(0, 3).map((j) => <Row key={j.id} href={`/stawy/${j.id}/boli`} title={j.name} sub={j.short} />)}</Fold></div>}
  </div>;
  const stageRow = (s: (typeof steps)[number], i: number) => <section key={s.when + i}><h2 className="mb-2 flex items-center gap-2 font-semibold"><span className="num grid size-7 shrink-0 place-items-center rounded-full bg-main text-base font-bold text-white">{i + 1}</span>{hasTrial && trial ? (i === from0 ? 'Zacznij tutaj' : i < from0 ? 'Lżejszy etap' : s.when) : s.when}</h2><div className="space-y-2">{s.ex.map((e) => <ExCard key={e} e={EXERCISE[e]!} from={c!.id} />)}</div></section>;
  const train = known && <div className="space-y-4"><p>{!v.hands ? '' : 'Masaż daje ulgę na godziny. '}{steps.length ? `Te ćwiczenia uczą tkanki znosić ${day ? 'codzienne obciążenie' : 'trening'}, a na to trzeba tygodni.` : 'Na dłużej pomaga mądrze dawkowane obciążenie, nie dodatkowe ćwiczenia.'}</p>
    {hasTrial && <section className="rounded-2xl bg-panel p-4"><h2 className="text-lg font-semibold">Od czego zacząć?</h2><p className="mt-1">Oprzyj palce rąk o ścianę i stań na bolącej nodze. Ile równych, wysokich wspięć zrobisz, z bólem do 3/10?</p><div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Ile wspięć na jednej nodze">{TRIALS.map((x) => <Chip key={x.id} radio on={trial === x.id} onClick={() => { setTrial(x.id); keep('proba', x.id); }}>{x.name}</Chip>)}</div>{trial && <p className="mt-2 font-semibold" role="status">{trial === 'malo' ? 'Zacznij od etapu 1.' : `Zacznij od etapu ${from0 + 1}.${trial === 'duzo' ? ' Od razu z plecakiem, 3–5 kg.' : ''} Rano gorzej: cofnij się o etap.`}</p>}</section>}
    {steps.map((s, i) => (i < from0 ? null : stageRow(s, i)))}
    {from0 > 0 && <div className="rounded-2xl bg-panel px-4"><Fold title="Lżejsze etapy, gdy rano jest gorzej"><div className="space-y-4">{steps.slice(0, from0).map(stageRow)}</div></Fold></div>}
    {steps.length ? <><Note tone="main">W ćwiczeniach siłowych ból do 3/10 jest w porządku, jeśli następnego ranka nie jest gorzej.</Note><div className="rounded-2xl bg-panel px-4"><Fold title="To samo słowami"><Items list={fix} /></Fold></div></> : <><Items list={fix} />{runner && <a href="#/powrot/bieganie/boli" className="btn btn-main w-full"><Icon name="run" className="size-5" />Marsz i bieg na zmianę: Twój plan</a>}</>}
  </div>;
  const move = known && (desk ? <div className="space-y-4"><h2 className="text-xl">Co zmienić przy biurku</h2><Items list={deskTips(groupsOf(k.places))} /><a href="#/po/biurko-solo" className="btn btn-main w-full">Po biurku, około {DESK_MIN} minut<Icon name="next" className="size-5" /></a><div className="rounded-2xl bg-panel px-4"><Fold title="Skąd to wiem">{DESK_WHY.map((x) => <p key={x.url} className="mb-3">{x.t} <a className="font-semibold text-main underline" href={x.url} target="_blank" rel="noreferrer">Badanie</a></p>)}</Fold></div></div> : <div className="space-y-4">{runner ? <Lights say={c.sport} /> : c.sport && <p>{c.sport}</p>}{(runner || k.sport === 'plywanie' || k.sport === 'rower') && <a href={`#/powrot/${k.sport}/boli`} className="btn btn-main w-full"><Icon name="run" className="size-5" />{runner ? 'Plan powrotu do biegania' : k.sport === 'rower' ? 'Plan powrotu na rower' : 'Plan powrotu do pływania'}</a>}{c.time && <p className="text-mute">{c.time}</p>}
    {faults.length > 0 && <section><h2 className="mb-1 text-xl">Co w bieganiu mogło się dołożyć</h2>{faults.map((f) => <Row key={f.id} href={`/bieganie/${f.id}/boli`} title={f.name} sub={`Hasło: ${f.cue}`} />)}<Row href="/bieganie/buty" title="Moje buty" sub="Sprawdź, czy boli w jednej parze częściej" /></section>}
    {stroke.length > 0 && <section><h2 className="mb-1 text-xl">Co w kraulu warto obejrzeć</h2>{stroke.map((f) => <Row key={f.id} href={`/plywanie/${f.id}/boli`} title={f.name} sub={`Hasło: ${f.cue}`} />)}</section>}</div>);
  let body: ReactNode = null; if (known) body = at === 'dzis' ? today : at === 'cwicz' ? train : move;

  return (
    <>
      <Tools back={{ href: '/', label: 'Gabinet' }} plain />
      <Sheet id="wynik" size="true" foot={can ? <a className="btn btn-main min-h-14 w-full text-lg" href={`#/prowadz${only ? `/${only}` : ''}`}><Icon name="play" />{solo ? 'Prowadź mnie krok po kroku' : 'Prowadź nas krok po kroku'}</a> : again}>
        <div className="space-y-5">
          {all.places.length > 1 && !v.gate && <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Wynik dla miejsca">{[null, ...all.places].map((p) => <button key={p ?? 'razem'} type="button" role="radio" aria-checked={only === p} className="chip" onClick={() => setOnly(p)}>{p ? PLACE[p]!.name : 'Razem'}</button>)}</div>}
          {urg && <div className="rounded-2xl bg-stop p-4 text-white"><p className="text-xl font-bold">{bone && u === 'tydzien' ? 'Nie biegaj. Lekarz w tym tygodniu' : ask ? 'Zapytaj lekarza w tym tygodniu' : urg.t}</p><p className="mt-1">{bone && u === 'tydzien' ? 'To może być pęknięcie zmęczeniowe kości. Nie biegaj, nie skacz i nie masuj tego miejsca, dopóki lekarz go nie zbada.' : ask ? 'Do tego czasu bez ucisku. Ruch i przerwy możesz robić od razu.' : v.gate && u === 'tydzien' ? 'Umów lekarza. Do tego czasu nie masuj tego miejsca.' : urg.d}</p>{u === 'teraz' && <a className="btn mt-3 w-full bg-white text-stop" href="tel:112">Zadzwoń 112</a>}{u === 'dzis' && <><p className="mt-2">Robi się gorzej albo nie masz jak dojechać?</p><a className="btn mt-2 w-full bg-white text-stop" href="tel:112">Zadzwoń 112</a></>}</div>}
          {v.gate && <div><h1 className="text-2xl">{v.gate.title}</h1><p className="mt-2">{v.gate.what}</p></div>}
          {ask && <section className="space-y-3"><h2 className="text-xl">Co możesz zrobić już teraz</h2><p>Bez ucisku i tylko tyle, ile nie boli. Po świeżej operacji trzymaj się zaleceń z wypisu, zamiast tego, co niżej.</p><Items list={desk ? deskTips(groupsOf(k.places)).filter((t) => !t.includes('gum') && !t.includes('„Po biurku”')) : ['Co 30 minut zmień pozycję, a co godzinę wstań na 2–3 minuty.', 'Idź na spacer, 10–20 minut, spokojnym krokiem.']} /><div className="rounded-2xl bg-panel px-4">{MEANWHILE(groupsOf(k.places)).map((id) => <Row key={id} href={`/cwiczenia/${id}`} title={EXERCISE[id]!.name} sub={GENTLY[id]!} />)}</div></section>}
          {!v.gate && v.kind === 'nie-wiem' && <div>{thin ? <><h1 className="text-2xl">Powiedz mi trochę więcej</h1><p className="mt-2">Znam tylko miejsce. Zaznacz, kiedy boli i przy czym, a dobiorę pomoc.</p><button type="button" className="btn btn-main mt-3 min-h-14 w-full text-lg" onClick={() => go('/boli/jak')}>Zaznacz, kiedy boli<Icon name="next" className="size-5" /></button></> : <><h1 className="text-2xl">Nie wiem, co to jest</h1><p className="mt-2">{v.reason} Lepiej to powiedzieć, niż zgadywać. Pokaż to miejsce fizjoterapeucie, jeśli boli dłużej niż 2 tygodnie lub narasta.</p></>}</div>}
          {!v.gate && v.kind === 'nie-wiem' && !missed && !v.rule.length && <section className="space-y-3"><h2 className="text-xl">Bezpiecznie już dziś</h2><Items list={desk ? deskTips(groupsOf(k.places)).slice(0, 3) : ['Omiń na kilka dni to, co boli najbardziej. Resztę rób dalej.', 'Ciepły prysznic albo termofor przez 10–15 minut, jeśli ciepło przynosi ulgę.', 'Idź na spacer, 10–20 minut, spokojnym krokiem.']} /><div className="rounded-2xl bg-panel px-4">{desk && <Row href="/po/biurko-solo" title="Po biurku" sub={`Około ${DESK_MIN} minut, robisz to sobie`} />}{MEANWHILE(groupsOf(k.places)).map((id) => <Row key={id} href={`/cwiczenia/${id}`} title={EXERCISE[id]!.name} sub={GENTLY[id]!} />)}</div></section>}
          {missed && !red && <Note tone="warn" title="Pominięte pytania bezpieczeństwa"><p>Bez nich ten wynik jest niepewny.</p><a className="btn btn-quiet mt-2" href="#/boli/pilne">Odpowiedz teraz</a></Note>}
          {known && <>
            <div><p className="font-semibold text-mute">{v.kind === 'pilne' || v.fit === 'slabo' ? 'To może być' : 'Najbardziej pasuje'}</p><h1 className="text-2xl">{c.name}</h1><p className="mt-1 flex items-center gap-2 text-base text-mute"><span className="flex gap-1" aria-hidden="true">{[1, 2, 3].map((n) => <span key={n} className={`size-2.5 rounded-full ${n <= FIT[v.fit].n ? 'bg-main' : 'bg-line'}`} />)}</span>{FIT[v.fit].t}{noTests ? ', bez testów' : ''}</p>{noTests && v.kind === 'praca' && <button type="button" className="min-h-11 font-semibold text-main underline" onClick={() => go('/boli/testy')}>Zrób testy, będzie pewniej</button>}{v.fit !== 'mocno' && v.kind === 'praca' && <p className="mt-1 text-base text-mute">To podpowiedź, nie rozpoznanie. Sprawdza ją ten sam ruch przed pracą i po niej.</p>}<p className="mt-2">{lead1[0]}</p></div>
            {v.waits && v.hands && <Note tone="main" title="Masaż po badaniu">Pokazuję go, bo ktoś to zbadał i na niego pozwolił. <button type="button" className="min-h-11 font-semibold text-main underline" onClick={() => see(false)}>Jednak nie, cofnij</button></Note>}
            {v.because && !(bone && v.because.startsWith('Boli w nocy')) && <Note tone="stop" title="Dlaczego bez masażu">{v.because}</Note>}
            {v.rule.length > 0 && !red && !missed && !bone ? <div className="rounded-2xl bg-panel px-4"><p className="pt-3">Na pytania o objawy alarmowe odpowiedź brzmi „nie”. Gdyby coś się zmieniło, zajrzyj tutaj.</p><Fold title="Kiedy to jednak coś poważnego">{v.rule.map((m) => <p key={m.c.id} className="mb-3"><b>{m.c.name}.</b> {m.c.doctorIf}</p>)}</Fold></div> : v.rule.length > 0 && <Note tone="stop" title="Tego nie da się tu wykluczyć">{v.rule.map((m) => <p key={m.c.id} className="mt-1"><b>{m.c.name}.</b> {m.c.doctorIf}</p>)}</Note>}
            {tabs.length > 1 && <i ref={start} className="block h-0" aria-hidden="true" />}{tabs.length > 1 && <div className="sticky -top-1 z-10 -mx-4 bg-panel px-4 py-1.5"><div className="flex gap-1 rounded-full border border-line bg-raised p-1" role="tablist" aria-label="Plan">{tabs.map((t) => <button key={t.id} type="button" role="tab" aria-selected={at === t.id} onClick={() => { show(t.id); toTop(); }} className={`min-h-11 flex-1 rounded-full px-2 font-bold ${at === t.id ? 'bg-main text-white' : 'text-ink'}`}>{t.n}</button>)}</div></div>}
            {body}
            <Note tone="warn" title="Kiedy do lekarza">{c.doctorIf}</Note>
            <div className="rounded-2xl bg-panel px-4"><Fold title="Dlaczego tak myślę">{lead1[1] && <p className="mb-2">{lead1[1]}</p>}<p className="text-base text-mute">Nazwa medyczna: {c.med}</p>{v.top!.why.length > 0 && <p className="mt-2">Przemawia za tym: {why(v.top!, k).map(low).join('; ')}.</p>}<p className="mt-2">{c.tellApart}</p></Fold>{v.also.length > 0 && <Fold title="Co jeszcze jest możliwe">{v.also.map((m) => <p key={m.c.id} className="mb-3"><b>{m.c.name}.</b> {m.c.what} {m.c.tellApart}</p>)}</Fold>}<Evidence ev={c.ev} note={c.evNote} advice={!v.hands} mute={red || c.massage === 'nie'} /></div>
          </>}
          <button type="button" className={`btn w-full ${urg ? 'btn-quiet' : 'btn-main'}`} disabled={kept} onClick={save}><Icon name={kept ? 'check' : 'plus'} className="size-5" />{kept ? 'Zapisane w dzienniku' : 'Zapisz w dzienniku'}</button>
          {kept && o && <p className="text-center text-base text-mute">Jutro zapytam, czy ulga została.</p>}{state.log.length === 0 && !kept && <p className="text-center text-base text-mute">Zapis zostaje tylko na tym urządzeniu.</p>}
          {can && again}
        </div>
      </Sheet>
    </>
  );
}
/** Jedno zdanie na jutro: ile, gdzie i w czym, z zapisanych biegów, o ile są. */
function Tomorrow({ k, ex, from, pain, legs }: { k: Case; ex: string[]; from: string; pain: number | null; legs: boolean }) {
  const { state } = useApp(); const u = usual(state.runs, state.shoes), run = k.sport === 'bieganie', swim = k.sport === 'plywanie', bike = k.sport === 'rower', s: SportId | null = run ? 'bieganie' : swim ? 'plywanie' : bike ? 'rower' : null; const link = 'font-semibold text-main underline', kept = score(k.places);
  const [at, setAt] = useState(() => kept.get('od')); const hard = pain !== null && pain > 5, slow = pain !== null && pain > 3, ladder = LADDER_FIRST.test(from), q = s ? FROM[s] : null; const dose = !s ? null : ladder ? ({ kind: 'powrot' } as const) : nextDose(s, at, run ? u.km : null), go = run ? 'biegnij' : swim ? 'przepłyń' : 'jedź';
  const how = run ? `, spokojnie i po płaskim${u.shoe ? `, w parze ${u.shoe}` : ', w butach, które dobrze znasz'}` : swim ? `, bez łapek i bez sprintów${k.moves.includes('kraul') || ['bark', 'lopatka'].some((x) => groupsOf(k.places).includes(x as never)) ? '. Kraul boli? Płyń same nogi na boku albo na plecach, z rękami przy tułowiu i bez deski. Grzbiet tylko wtedy, gdy ręka nad głową nie boli' : ''}` : ', na lekkim przełożeniu i po płaskim';
  const plan = !s ? 'zrób połowę zwykłego treningu, bez skoków i sprintów' : dose!.kind === 'powrot' ? <>zacznij od <a className={link} href={`#/powrot/${s}/boli`}>{run ? 'marszu z krótkim biegiem' : swim ? 'krótkich odcinków' : 'krótkiej jazdy'}</a>. {ladder ? ladderWhy(from) : 'Boli za wcześnie na jeden ciągły odcinek'}</> : dose!.kind === 'ile' ? <><b>{go} najwyżej {sayDose((dose as { n: number }).n, s)}</b>{at ? ', czyli skończ, zanim zacznie boleć' : ''}{how}</> : `${go} połowę zwykłego dystansu i skończ, zanim zacznie boleć${how}`;
  // Pierwsza seria mogła już być w prowadzonym planie: wieczorem zostaje o jedną mniej.
  const one = kept.get('seria') !== null, rest = ex.map((id) => ({ id, n: EXERCISE[id]!.sets - (one ? 1 : 0) })).filter((x) => x.n > 0);
  return <section className="rounded-2xl border-2 border-main p-4"><h2 className="mb-2 text-xl">Dziś wieczorem i jutro</h2><ul className="space-y-2.5">{rest.length > 0 && <li><b>Wieczorem{one ? ', reszta serii' : ''}:</b> {rest.map(({ id, n }, i) => <span key={id}>{i ? ' i ' : ''}<a className={link} href={`#/cwiczenia/${id}/${from}`}>{low(EXERCISE[id]!.name)}</a>, {n} {n === 1 ? 'seria' : n < 5 ? 'serie' : 'serii'}</span>)}.</li>}
    {hard ? <li><b>Jutro:</b> odpocznij od {run ? 'biegania' : swim ? 'pływania' : bike ? 'roweru' : 'treningu'}. Teraz boli za mocno.</li> : slow ? <li><b>Jutro:</b> tylko {legs ? '30 minut marszu' : 'spacer'}, jeśli przy nim nie boli. Trening dopiero po dwóch spokojnych porankach z rzędu.</li> : null}</ul>
    {!hard && q && !ladder && <div className="mt-3 border-t border-line"><Fold title={`${q.ask}${at === null ? '' : ` ${at ? `${at} ${q.unit}` : q.zero}`}`}><div className="flex flex-wrap gap-2" role="radiogroup" aria-label={q.ask}>{q.list.map((n) => <Chip key={n} radio on={at === n} onClick={() => { setAt(n); kept.set('od', n); }}>{n ? `${n} ${q.unit}` : q.zero}</Chip>)}</div></Fold></div>}
    {!hard && <ul className="mt-4 space-y-2.5"><li><b>{slow ? 'Potem, gdy rano 0–2 na 10:' : 'Jutro rano ból 0–2 na 10:'}</b> {plan}.</li><li><b>3 lub więcej:</b> zamiast tego {legs ? (run ? 'spokojny spacer albo rower, jeśli przy nich nie boli' : 'spokojny spacer, jeśli przy nim nie boli') : 'spacer albo nogi'}.</li></ul>}</section>;
}
/** Światła: czy dziś biegać. Jedna zasada dla wszystkich przeciążeń. */
const RULE = /^Biegaj, gdy ból to najwyżej 2\/10 i rano wszystko wraca do punktu wyjścia\. Zmień przy 3–5\/10: (.+?)\. Stop, gdy ból przekracza 5\/10, zmienia krok albo trzyma dłużej niż dobę\.\s*(.*)$/s;
const Lights = ({ say }: { say?: string | undefined }) => { const m = say ? RULE.exec(say) : null, how = m?.[1], rest = m ? m[2] : say; return <>{rest && <p>{rest}</p>}{([['Rano, przed biegiem', [['bg-ok', '0–2 na 10', 'Biegnij.'], ['bg-stop', '3 na 10 lub więcej', 'Dziś spacer albo rower, jeśli przy nich nie boli.']]], ['W biegu', [['bg-ok', '0–2 na 10', 'Biegnij dalej, równym krokiem.'], ['bg-warn', '3–5 na 10', `Skróć i zwolnij.${how ? ` Zmień też: ${how}.` : ''}`], ['bg-stop', 'Ponad 5 albo utykasz', 'Wróć marszem. Gdy boli dłużej niż dobę albo w nocy w każdej pozycji, pokaż to lekarzowi lub fizjoterapeucie.']]]] as const).map(([h, l]) => <section key={h}><h2 className="mb-2 text-xl">{h}</h2><ul className="space-y-2">{l.map(([col, t, d]) => <li key={t} className="flex items-center gap-3 rounded-xl bg-panel p-3"><span className={`size-8 shrink-0 rounded-full ${col}`} /><span><b className="block">{t}</b><span className="text-base">{d}</span></span></li>)}</ul></section>)}</>; };
