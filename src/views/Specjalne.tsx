import { SPEC } from '../data/specjalne';
import { ROUTINES, total } from '../data/routines';
import { emoClip } from '../motion/solo';
import { Peek } from '../components/Figure';
import { Evidence, Fold, Icon, Items, Note, Page, Row } from '../components/ui';

const min = (id: string) => Math.round(total(ROUTINES.find((r) => r.id === id)!) / 60);
/** Ruch, który najlepiej pokazuje zestaw: pierwszy, który nie jest próbą. */
const obraz = (id: string) => { const s = ROUTINES.find((r) => r.id === id)!.steps.find((x) => x.clip?.startsWith('s-') && !x.clip.startsWith('s-proba') ) ?? ROUTINES.find((r) => r.id === id)!.steps.find((x) => !!x.clip); return () => (s?.clip ? emoClip(s.clip) : null); };

/** Każda technika na innym miejscu ciała, żeby miniatury dało się odróżnić. */
const WZOR = { napnij: 'spec-met-udo', uloz: 'spec-uloz-kark', punkt: 'spec-punkt-lydka', noze: 'spec-noz-plecy', banki: 'spec-banka-noga' } as const;

/** Dział „Techniki specjalne”: najpierw rodzaj pracy, potem miejsce na ciele. */
export function Specjalne({ id }: { id: string | undefined }) {
  const s = SPEC.find((x) => x.id === id);
  if (!s) return <Page title="Techniki specjalne" lead="Praca we dwoje, bez zwykłego masażu. Prawie każdy zestaw ma próbę przed i po, więc od razu widać, czy coś się zmieniło." back="/wiecej"><div className="space-y-4">
    <Note tone="main" title="Od czego zacząć?">Ucisk za bardzo boli: „Ułóż i poczekaj”. Mięsień sztywny, ale nie boli: „Napnij i puść”. Jeden uparty punkt: „Jeden punkt, kilka sposobów”. Nie wiesz? Zacznij od „Napnij i puść” na łydkę.</Note>
    <div className="rounded-2xl bg-panel px-4">{SPEC.map((x) => <a key={x.id} href={`#/specjalne/${x.id}`} className="flex min-h-14 items-center gap-3 border-b border-line py-3 last:border-b-0 active:bg-raised"><Peek get={obraz(WZOR[x.id])} className="size-20 shrink-0" /><span className="min-w-0 flex-1"><b className="block text-lg">{x.n}</b><span className="mt-0.5 block text-base text-mute">{x.krotko}</span></span><Icon name="next" className="size-5 shrink-0 text-mute" /></a>)}</div>
    <Note tone="main" title="Skąd te zestawy">Dawki pochodzą z badań, ale całe zestawy są złożone i uproszczone do domu. Nikt nie badał ich dokładnie w tej postaci i nie sprawdził ich żaden fizjoterapeuta, dlatego sprawdzajcie próbą, czy coś się zmienia. Po trzech razach bez zmiany odpuśćcie.</Note>
    <Note tone="warn" title="Czego tu nie ma">Nastawiania kręgosłupa i igieł. Bez wieloletniej nauki można tym zrobić krzywdę, a w badaniach nie wygrywają wyraźnie z łagodną pracą.</Note>
    <div className="rounded-2xl bg-panel px-4"><Row href="/stawy" title="Stawy w ruchu, bez bólu" sub="Przesunięcie kości i ruch naraz, także z pasem" /><Row href="/boli" title="Boli jedno konkretne miejsce" sub="Pytania, testy i plan" /></div></div></Page>;
  return <Page title={s.n} lead={s.krotko} back="/specjalne"><div className="space-y-5">
    <div><h2 className="mb-2 text-xl">Wybierz miejsce</h2><div className="rounded-2xl bg-panel px-4">{s.zestawy.map((z) => <a key={z.id} href={`#/po/${z.id}`} className="flex min-h-14 items-center gap-3 border-b border-line py-3 last:border-b-0 active:bg-raised"><Peek get={obraz(z.id)} className="size-20 shrink-0" /><span className="min-w-0 flex-1"><b className="block text-lg">{z.m}</b><span className="mt-0.5 block text-base text-mute">{min(z.id)} min, z obu stron</span></span><Icon name="play" className="size-5 shrink-0 text-main" /></a>)}</div></div>
    <p><b>Kiedy.</b> {s.kiedy}</p>
    <div><h2 className="mb-2 text-xl">Jak to działa w praktyce</h2><Items num list={s.jak} /></div>
    <Note tone="main" title="Co ma czuć osoba">{s.czuc}</Note>
    <Note tone="stop" title="Nie rób tego, gdy"><Items list={s.nie} /></Note>
    {s.mit && <Fold title="Mit"><p>{s.mit}</p></Fold>}
    <div><Evidence ev={s.ev} note={s.dowod} />{s.zrodla.length > 0 && <ul className="mt-2 space-y-1">{s.zrodla.map((x) => <li key={x.t}><a className="inline-flex min-h-11 items-center text-main underline" href={x.url} target="_blank" rel="noreferrer">{x.t}</a></li>)}</ul>}</div>
    <p className="text-base text-mute">Nazwa podręcznikowa: {s.med}</p></div></Page>;
}
