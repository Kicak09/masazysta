import { CHAIR, clip, MATZ, names, near, prone, shot, sit, supine, tempo } from './clips';
import { SOLE } from './gait';
import { raise, testClip } from './tests';
import type { V3 } from './math';
import type { LimbPose, Pose } from './rig';
import type { Help, Motion, Prop, View } from './types';

/** Techniki specjalne we dwoje. Prawa strona jest leczona, lewa to odbicie. Osoba leży na stole, dłonie jadą razem z ciałem. */
const BED = 0.6, P = (x: number, y: number, z: number): V3 => [x / 1000, z / 1000, -y / 1000];
const h = (pose: Help['pose'], at: V3, push: V3, from: V3, hand: 'R' | 'L', say: string, more: Partial<Help> = {}): Help => ({ pose, at, push, from, hand, say, ...more });
/** Ile razy wolniej płynie film, gdy trzeba czekać: 11 sekund na ekranie to w zestawie 90 sekund. */
const CZEKAJ = 90 / 11;
/** W „napnij i puść” 5 sekund na ekranie to 20 sekund spokojnego rozciągania. Jedna runda trwa 40,8 s. */
const DWADZIESCIA = (k: number) => (k > 16.6 / 25.8 && k < 21.6 / 25.8 ? 4 : 1);
const bed = (m: Motion, hands: Help[]): Motion => ({ ...(m.id.includes('uloz') ? { linger: (k: number) => (k > 11 / 32 && k < 22 / 32 ? CZEKAJ : 1) } : m.id.includes('met') ? { linger: DWADZIESCIA } : {}), ...raise({ ...m, ...(m.id.includes('uloz') ? { cisza: CISZA_JONES } : m.id.includes('met') ? { cisza: CISZA_MET } : {}), props: m.props?.map((p) => (p.kind === 'poduszka' ? { ...p, at: [p.at[0], p.at[1] + BED, p.at[2]] as V3 } : p)) }, BED), hands, place: 'stol' });
const look = (name: string, v: View, all: View) => names([name, v], ['Cała postać', all]);
const PRONE = shot(-128, 26, 3.4, [0, 0.2, 0]), BACK = shot(-58, 24, 3.5, [0, 0.2, 0]), pad = (at: V3, size: V3): Prop => ({ kind: 'poduszka', at, size }), luk = (j: string, p: V3, m: Motion): Motion => ({ ...m, luk: { j, p } });

/** Napnij i puść: ustaw, opór 7 sekund, wydech, nowy zakres. Opór zawsze w tym samym oknie. */
const CISZA_MET: [number, number][] = [[3 / 25.8, 13.6 / 25.8], [16.6 / 25.8, 21.6 / 25.8]], CISZA_JONES: [number, number][] = [[0, 2.6 / 32], [8 / 32, 22 / 32], [29 / 32, 1]];
const MET = (ustaw: string, pchaj: string, dalej: string) => tempo([0.55, 3, ustaw], [0.55, 1, 'Stop przy pierwszym oporze'], [0.52, 1, pchaj], [0.52, 6, 'Trzymajcie lekko. Dłoń nie ustępuje, osoba oddycha'], [0.55, 2.6, 'Wydech, puść. Poczekaj, aż mięsień zmięknie'], [1, 3, dalej], [1, 5, 'Zostań 20 sekund. Ciągnie najwyżej 3 na 10'], [0, 3.4, 'Wróć powoli'], [0, 0.8, 'Chwila przerwy i jeszcze raz']);
const OPOR: [number, number] = [4 / 25.8, 11 / 25.8];
/** Ułóż i poczekaj: na ekranie skrócone, czas liczy zegar zestawu. */
const JONES = (ustaw: string) => tempo([0, 3, 'Palec na tkliwym miejscu. Umówcie się: to teraz 10'], [1, 5, ustaw], [1, 3, 'Sprawdź palcem: ma zostać najwyżej 3'], [1, 11, 'Bez nacisku. Palec tylko słucha, osoba nic nie robi'], [0, 7, 'Wróć bardzo powoli, osoba nie pomaga'], [0, 3, 'Naciśnij jak na początku: ile teraz?']);
const lekko = (t: { s(k: number): number }) => (k: number) => 0.004 + 0.004 * (1 - t.s(k));
const kneel = (R: LimbPose): Pose => prone({ legs: { R } });

type Tool = Extract<Prop, { kind: 'narzedzie' }>['tool'];
/** Droga narzędzia po skórze: punkty w mm atlasu, zdjęte z siatki. */
const droga = (pts: [number, number, number][]) => (s: number): V3 => { const q = Math.max(0, Math.min(1, s)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i, a = pts[i]!, b = pts[i + 1]!; return P(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); };
/** Krótki ruch narzędziem w jedną stronę, potem uniesienie i powrót bez dotyku. Druga dłoń napina skórę za krawędzią. */
function suwak(id: string, tool: Tool, pts: [number, number, number][], push: V3, pose: () => Pose, more: Prop[], views: Motion['views'] & object, from: V3, druga: Help | null, cues: [string, string, string], part?: string): Motion {
  const d = droga(pts), t = tempo([0, 1.6, cues[0]], [1, 5, cues[1]], [1, 0.8, cues[2]], [0, 2.6, 'Unieś i wróć na początek bez dotyku'], [0, 0.6, cues[0]]), D = 10.6, W = (k: number) => k * D;
  const lift = (k: number) => { const x = W(k), a = Math.min(1, Math.max(0, (x - 6.8) / 0.6)), b = Math.min(1, Math.max(0, (10 - x) / 0.6)); return 0.045 * Math.min(a, b); };
  const at = (k: number): V3 => { const p = d(t.s(k)), l = lift(k); return [p[0] - push[0] * l, p[1] - push[1] * l, p[2] - push[2] * l]; }, lo = d(0), off = tool === 'noz' ? 0.034 : 0.05;
  return { ...bed(clip(id, t, pose, { props: [MATZ, ...more, { kind: 'narzedzie', tool, at, push }], views }), [h('szczypta', [lo[0] - push[0] * off, lo[1] - push[1] * off, lo[2] - push[2] * off], push, from, 'R', tool === 'noz' ? 'prowadzi krawędź' : 'prowadzi bańkę', { jedzie: true, ...(part ? { part } : {}), slide: (k) => { const p = at(k); return [p[0] - lo[0], p[1] - lo[1], p[2] - lo[2]]; } }), ...(druga ? [druga] : [])]), cisza: [], bezLuku: true };
}
const NOZ: [string, string, string] = ['Krawędź pochylona, leży na natłuszczonej skórze', 'Powoli w górę, lekko, jednym ruchem', 'Stop przed końcem mięśnia'], BANKA: [string, string, string] = ['Słabe ssanie, dużo oliwki', 'Przesuwaj powoli. Ma ciągnąć, nie boleć', 'Naciśnij skórę przy brzegu i wpuść powietrze'];
const LYDKA: [number, number, number][] = [[-82, 5, 210], [-82, 13, 250], [-82, 17, 290], [-82, 15, 330], [-82, 10, 355]], UDO: [number, number, number][] = [[-90, -16, 510], [-90, -11, 550], [-90, -6, 590], [-90, -5, 630], [-90, 1, 670]], PLECY: [number, number, number][] = [[-45, 4, 1070], [-45, 16, 1110], [-45, 27, 1150], [-45, 31, 1190], [-45, 32, 1230]], PLECY_DALEJ: [number, number, number][] = [[-60, 4, 1070], [-60, 18, 1110], [-60, 27, 1150], [-60, 30, 1190], [-60, 31, 1230]], BOK: [number, number, number][] = [[-133, -46, 520], [-137, -46, 560], [-145, -46, 600], [-150, -46, 640], [-157, -46, 680]];
const lydka = () => kneel({ kolano: 18, kostka: { grzbiet: -34 } }), PODUDZIE = pad([-0.08, SOLE, -0.6], [0.26, 0.12, 0.13]), VL = look('Łydka', near(-118, 44, 1.25, [-0.08, 0.18, -0.55]), PRONE), VU = look('Tył uda', near(-118, 44, 1.35, [-0.08, 0.2, -0.3]), PRONE), VP = look('Plecy', near(-124, 50, 1.45, [-0.04, 0.2, 0.25]), PRONE), VB = names(['Bok uda', near(-116, 46, 1.35, [-0.1, 0.18, -0.3])], ['Cała postać', PRONE]);
const MAKE: Record<string, () => Motion> = {
  /* ── Próby przed i po, na stole ── */
  's-proba-udo': () => { const m = testClip('t-slr')!; return bed({ ...m, id: 's-proba-udo' }, m.hands!); }, 's-proba-biodro': () => { const m = testClip('t-rotacja-biodra')!; return bed({ ...m, id: 's-proba-biodro' }, m.hands!); }, 's-proba-bark': () => { const m = testClip('ti-bark-rotacja')!; return bed({ ...m, id: 's-proba-bark' }, m.hands!); },
  /* ── Noże i bańki ── */
  's-noz-lydka': () => suwak('s-noz-lydka', 'noz', LYDKA, [0, 0, 1], lydka, [PODUDZIE], VL, [-0.8, 0.8, -0.2], h('dlon', P(-82, -8, 140), [0, 0, 1], [-0.85, 0.75, -0.5], 'L', 'napina skórę niżej'), NOZ),
  's-noz-tyl-uda': () => suwak('s-noz-tyl-uda', 'noz', UDO, [0, 0, 1], lydka, [PODUDZIE], VU, [-0.8, 0.8, -0.2], h('dlon', P(-88, -25, 440), [0, 0, 1], [-0.85, 0.75, -0.5], 'L', 'napina skórę niżej'), NOZ),
  's-noz-plecy': () => suwak('s-noz-plecy', 'noz', PLECY, [0, 0, 1], () => prone({}), [], VP, [-0.8, 0.85, 0.1], h('dlon', P(-60, -5, 1010), [0, 0, 1], [-0.85, 0.75, -0.4], 'L', 'napina skórę niżej'), NOZ),
  's-noz-bok-uda': () => suwak('s-noz-bok-uda', 'noz', BOK, [0.86, 0, 0.5], lydka, [PODUDZIE], VB, [-0.25, 1, 0.1], h('dlon', P(-128, -50, 445), [0.9, 0, 0.43], [-0.9, 0.7, -0.6], 'L', 'napina skórę niżej', { part: 'udowa.R' }), NOZ, 'udowa.R'),
  's-banka-lydka': () => suwak('s-banka-lydka', 'banka', LYDKA, [0, 0, 1], lydka, [PODUDZIE], VL, [-0.8, 0.8, -0.2], null, BANKA),
  's-banka-tyl-uda': () => suwak('s-banka-tyl-uda', 'banka', UDO, [0, 0, 1], lydka, [PODUDZIE], VU, [-0.8, 0.8, -0.2], null, BANKA),
  's-banka-plecy': () => suwak('s-banka-plecy', 'banka', PLECY_DALEJ, [0, 0, 1], () => prone({}), [], VP, [-0.8, 0.85, 0.1], null, BANKA),
  /* ── Napnij i puść ── */
  's-met-lydka': () => bed(clip('s-met-lydka', MET('Prowadź przód stopy w stronę goleni', 'Osoba pcha stopą w dłoń, na jedną piątą siły', 'Prowadź stopę odrobinę dalej'), (s) => kneel({ kolano: 8, kostka: { grzbiet: -26 + 40 * s } }), { props: [MATZ, pad([-0.08, SOLE, -0.5], [0.26, 0.07, 0.13])], views: look('Łydka i stopa', near(-118, 30, 1.5, [-0.08, 0.16, -0.72]), PRONE) }),
    [h('dlon', [-0.1, -0.008, 0.115], [0, 1, 0], [-1, 0.3, -0.35], 'L', 'stawia lekki opór', { opor: OPOR }), h('dlon', [-0.082, 0.2, -0.002], [0, 0, 1], [-0.75, 0.9, 0.35], 'R', 'trzyma goleń w miejscu')]),
  's-met-lydka-nisko': () => bed(clip('s-met-lydka-nisko', MET('Kolano zgięte. Dociskaj przód stopy w dół', 'Osoba pcha stopą w sufit, na jedną piątą siły', 'Dociśnij stopę odrobinę niżej'), (s) => kneel({ kolano: 90, kostka: { grzbiet: -24 + 42 * s } }), { props: [MATZ], views: look('Stopa', near(-96, 18, 1.6, [-0.08, 0.36, -0.35]), PRONE) }),
    [h('dlon', [-0.1, -0.008, 0.115], [0, 1, 0], [-0.8, 0.55, -0.3], 'L', 'stawia lekki opór', { opor: OPOR }), h('objecie', [-0.082, 0.11, 0.002], [0, 0, 1], [-0.8, 0.3, 0.5], 'R', 'trzyma nogę nad kostką')]),
  's-met-tyl-uda': () => bed(clip('s-met-tyl-uda', MET('Unieś prostą nogę do pierwszego ciągnięcia', 'Osoba pcha piętą w dół, na jedną piątą siły', 'Unieś nogę odrobinę wyżej'), (s) => supine({ legs: { R: { biodro: { zgiecie: 18 + 52 * s }, kolano: 10, kostka: { grzbiet: -12 } }, L: { biodro: { bok: 4 } } } }), { props: [MATZ], views: look('Cała noga', shot(76, 16, 2.7, [-0.05, 0.42, 0.25]), shot(58, 24, 3.5, [0, 0.2, 0])) }),
    [h('dlon', P(-82, 10, 105), [0, 0, 1], [-0.5, -0.35, 1], 'R', 'pod piętą, stawia opór', { opor: OPOR }), h('dlon', P(-100, -148, 560), [0, 0, -1], [-0.9, 0.45, 0.4], 'L', 'pilnuje, żeby kolano było proste')]),
  's-met-posladek': () => bed(clip('s-met-posladek', MET('Kolano zgięte. Prowadź je w stronę drugiego barku', 'Osoba pcha kolanem na zewnątrz, w dłoń', 'Prowadź kolano odrobinę dalej'), (s) => supine({ legs: { R: { biodro: { zgiecie: 78 + 20 * s, bok: 8 - 30 * s }, kolano: 100, kostka: { grzbiet: -10 } }, L: { biodro: { bok: 4 } } } }), { props: [MATZ], views: look('Kolano i biodro', shot(-58, 28, 2.5, [-0.03, 0.4, 0.2]), BACK) }),
    [h('dlon', P(-138, -72, 480), [1, 0, 0], [-1, 0.35, 0.35], 'L', 'na zewnątrz kolana, stawia opór', { opor: OPOR }), h('objecie', P(-82, -100, 150), [0, 0, -1], [-0.7, 0.2, 1], 'R', 'niesie goleń')]),
  's-met-przod-uda': () => bed(clip('s-met-przod-uda', MET('Prowadź piętę w stronę pośladka', 'Osoba prostuje kolano w Twoją dłoń, na jedną piątą siły', 'Prowadź piętę odrobinę dalej'), (s) => kneel({ kolano: 62 + 46 * s, kostka: { grzbiet: -20 } }), { props: [MATZ, pad([0, SOLE, 0.02], [0.4, 0.07, 0.2])], views: look('Kolano i udo', shot(-92, 22, 2.4, [-0.05, 0.32, -0.25]), PRONE) }),
    [h('dlon', P(-80, -82, 130), [0, 0, -1], [-0.6, 0.6, -0.7], 'R', 'na goleni, stawia opór', { opor: OPOR }), h('dlon', P(-60, 26, 930), [0, 0, 1], [-0.85, 0.8, 0.3], 'L', 'trzyma miednicę na stole', { recznik: true })]),
  /* Głowę pochyla tylko osoba. Dłonie leżą na barkach i nikt nie dotyka szyi. */
  's-met-kaptur': () => ({ ...clip('s-met-kaptur', MET('Osoba sama pochyla ucho do drugiego barku', 'Osoba unosi bark w dłoń, na jedną piątą siły', 'Bark opada, a głowa sama idzie odrobinę dalej'), (s) => sit({ trunk: { szyja: [3 * s, -15 * s, 0], glowa: [2 * s, -12 * s, 0] } }), { props: [CHAIR], views: names(['Z bliska', near(-24, 10, 1.75, [-0.02, 1.16, 0])], ['Od tyłu', near(200, 12, 1.75, [-0.02, 1.16, 0])], ['Cała postać', shot(-34, 10, 2.9, [0, 0.75, 0.1])]) }), linger: DWADZIESCIA, cisza: CISZA_MET, person: true as const, place: 'krzeslo' as const,
    hands: [h('dlon', P(-135, -22, 1392), [0, -1, 0.1], [-0.1, 0.55, -1], 'R', 'leży na barku i nie pozwala mu iść w górę', { opor: OPOR }), h('dlon', P(135, -22, 1392), [0, -1, 0.1], [0.1, 0.55, -1], 'L', 'leży lekko na drugim barku')] }),
  's-met-klatka': () => bed(clip('s-met-klatka', MET('Ręka w bok. Pozwól jej opaść poza stół', 'Osoba unosi łokieć w dłoń, na jedną piątą siły', 'Ręka sama opada odrobinę niżej'), (s) => supine({ at: [-0.2, 0, 0], arms: { R: { ramie: { bok: 82, zgiecie: 18 - 40 * s }, lokiec: 70, palce: 20 } } }), { props: [MATZ], views: look('Klatka i ręka', near(-30, 40, 2, [-0.42, 0.2, -0.4]), BACK) }),
    [h('dlon', P(-232, -106, 1130), [0, 0, -1], [-1, 0.45, -0.35], 'L', 'nad łokciem, stawia opór', { opor: OPOR }), h('dlon', P(-60, -196, 1262), [0, 0, -1], [0.7, 0.8, 0.4], 'R', 'leży na mostku, bark zostaje na stole')]),
  's-met-bark': () => bed(clip('s-met-bark', MET('Łokieć w bok. Opuszczaj dłoń w stronę stóp', 'Osoba pcha dłonią w sufit, na jedną piątą siły', 'Opuść dłoń odrobinę niżej'), (s) => supine({ arms: { R: { ramie: { zgiecie: 0, bok: 80, rot: 6 + 44 * s }, lokiec: 90, palce: 10 } } }), { props: [MATZ], views: look('Bark i ręka', near(-62, 26, 2, [-0.3, 0.22, -0.4]), BACK) }),
    [h('dlon', P(-250, -52, 880), [0, 0, 1], [-0.7, 0.6, -0.75], 'L', 'nad nadgarstkiem, stawia opór', { opor: OPOR }), h('dlon', P(-100, -75, 1390), [0, -0.45, -0.9], [0.55, 0.75, -0.6], 'R', 'pilnuje, żeby bark leżał')]),
  /* ── Ułóż i poczekaj ── */
  's-uloz-lydka': () => { const t = JONES('Zegnij kolano i obciągnij stopę, aż ból zniknie'); return bed(clip('s-uloz-lydka', t, (s) => kneel({ kolano: 12 + 74 * s, kostka: { grzbiet: -30 - 14 * s } }), { props: [MATZ], views: look('Łydka', near(-108, 26, 1.7, [-0.08, 0.3, -0.45]), PRONE) }),
    [h('palec', P(-58, 11, 320), [0, 0, 1], [-0.35, 0.8, 0.8], 'R', 'słucha tkliwego miejsca', { dent: lekko(t), wide: 0.02 }), h('objecie', [-0.085, 0.085, 0.1], [0, -0.35, -1], [-0.6, 0.5, -0.8], 'L', 'układa stopę')]); },
  's-uloz-tyl-uda': () => { const t = JONES('Zegnij kolano i lekko obróć goleń, aż ból zniknie'); return bed(clip('s-uloz-tyl-uda', t, (s) => kneel({ biodro: { rot: -8 * s }, kolano: 10 + 88 * s, kostka: { grzbiet: -20 } }), { props: [MATZ], views: look('Tył uda', near(-112, 30, 1.9, [-0.08, 0.3, -0.3]), PRONE) }),
    [h('palec', P(-105, -15, 580), [0, 0, 1], [-0.8, 0.85, 0.5], 'R', 'słucha tkliwego miejsca', { dent: lekko(t), wide: 0.022 }), h('objecie', P(-82, -4, 130), [0, 0, 1], [-0.75, 0.6, -0.3], 'L', 'niesie goleń')]); },
  's-uloz-ledzwie': () => { const t = JONES('Osoba leży. Odsuń nogę w bok, aż ból zniknie'); return luk('udo.R', P(-150, 0, 500), bed(clip('s-uloz-ledzwie', t, (s) => prone({ trunk: { ledzwie: [0, 6 * s, 0], glowa: [-6, 0, 24], szyja: [-8, 0, 18] }, legs: { R: { biodro: { bok: 2 + 24 * s }, kostka: { grzbiet: -40 } } } }), { props: [MATZ, pad([0, SOLE, 0.05], [0.42, 0.08, 0.2])], views: look('Krzyż', near(-122, 48, 1.7, [-0.05, 0.2, 0.1]), PRONE) }),
    [h('palec', P(-88, -17, 1000), [0.6, 0, 0.8], [-0.9, 0.8, 0.3], 'R', 'słucha tkliwego miejsca', { dent: lekko(t), wide: 0.022 }), h('dlon', P(-36, -40, 430), [-1, 0, 0], [0.5, 0.8, -0.6], 'L', 'odsuwa nogę po stole', { pcha: true })])); },
  's-uloz-posladek': () => { const t = JONES('Unieś nogę lekko w tył i w bok, aż ból zniknie'); return luk('udo.R', P(-150, -20, 560), bed(clip('s-uloz-posladek', t, (s) => prone({ legs: { R: { biodro: { bok: 3 + 17 * s, zgiecie: -13 * s }, kolano: 24 * s, kostka: { grzbiet: -36 } } } }), { props: [MATZ, pad([0, SOLE, 0.05], [0.42, 0.08, 0.2])], views: look('Biodro', near(-128, 42, 1.9, [-0.08, 0.2, -0.1]), PRONE) }),
    [h('palec', P(-141, -31, 925), [0.7, 0, 0.7], [-0.8, 0.9, 0.55], 'R', 'słucha tkliwego miejsca przez ręcznik', { recznik: true }), h('objecie', P(-90, -150, 520), [0, 0, -1], [-0.9, 0.2, -0.4], 'L', 'niesie udo od spodu')])); },
  's-uloz-kaptur': () => { const t = JONES('Przechyl głowę w stronę palca i odsuń rękę w bok'); return luk('ramie.R', P(-215, -110, 1180), bed(clip('s-uloz-kaptur', t, (s) => supine({ trunk: { szyja: [2, 9 * s, 0], glowa: [2, 9 * s, 0] }, arms: { R: { bark: { unies: 10 * s }, ramie: { bok: 12 + 56 * s }, lokiec: 40, palce: 18 } } }), { props: [MATZ], views: look('Kark i bark', near(-28, 46, 1.6, [-0.12, 0.16, -0.55]), BACK) }),
    [h('palec', P(-88, -31, 1398), [0, -0.9, 0.45], [-0.5, 0.35, -1], 'R', 'słucha tkliwego miejsca', { dent: lekko(t), wide: 0.018 }), h('dlon', P(70, -70, 1560), [-1, 0, 0], [0.4, 0.25, -1], 'L', 'układa głowę')])); },
};
export const SPEC_CLIPS = Object.keys(MAKE); const made = new Map<string, Motion>();
export const specClip = (id: string): Motion | null => { if (!MAKE[id]) return null; let m = made.get(id); if (!m) made.set(id, (m = MAKE[id]!())); return m; };
