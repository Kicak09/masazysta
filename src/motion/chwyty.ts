import { type V3 } from './math';
import { type Pose } from './rig';
import { SOLE } from './gait';
import { CHAIR, clip, EASY, fig4, LIES, MATZ, names, near, on, prone, shot, sit, stand, supine, tempo } from './clips';
import type { Help, Motion, Prop } from './types';

/** Testy, w których pracują dwie dłonie, chwyt albo oczy: ściśnięcia, przesunięcia płynu i porównania obu stron. Strona prawa. */
const h = (pose: Help['pose'], at: V3, push: V3, from: V3, hand: 'R' | 'L' = 'R', more: Partial<Help> = {}): Help => ({ pose, at, push, from, hand, ...more });
const mine = (m: Motion): Motion => ({ ...m, hands: m.hands!.map((x) => ({ ...x, own: true })) });
const flip = (v: V3): V3 => [-v[0], v[1], v[2]];
/** Obrysy na skórze stojącego ciała, zdjęte z siatki, w milimetrach, strona prawa. */
const OBRYS = {
  LYDKA: [[-144,300,35],[-147,300,54],[-145,300,75],[-134,300,94],[-117,300,108],[-94,300,111],[-74,300,99],[-59,300,88],[-44,300,80],[-33,300,67],[-29,300,51],[-28,300,35],[-30,300,19],[-35,300,4],[-46,300,-8],[-60,300,-16],[-75,300,-19],[-91,300,-18],[-105,300,-14],[-119,300,-7],[-130,300,4],[-139,300,19]],
  RAMIE: [[-236,1178,68],[-233,1178,79],[-228,1177,88],[-222,1177,98],[-214,1175,107],[-203,1173,113],[-190,1171,115],[-177,1168,112],[-169,1166,101],[-167,1165,88],[-169,1165,76],[-170,1165,68],[-170,1164,60],[-171,1164,51],[-171,1163,37],[-173,1163,14],[-189,1165,7],[-206,1169,6],[-222,1172,13],[-233,1175,27],[-238,1177,42],[-239,1178,56]],
  PRZEDRAMIE: [[-276,960,75],[-277,962,84],[-276,965,95],[-270,966,104],[-261,966,111],[-250,966,117],[-237,965,120],[-223,963,119],[-208,960,116],[-193,955,107],[-187,950,92],[-191,947,75],[-199,945,62],[-210,944,52],[-221,944,46],[-231,945,43],[-242,947,44],[-250,949,47],[-257,951,51],[-263,953,56],[-268,955,61],[-272,957,67]],
  DOL_KOLANA: [[-121,415,36],[-118,429,36],[-110,440,33],[-99,448,29],[-85,451,23],[-71,448,21],[-60,440,21],[-52,429,21],[-49,415,20],[-52,401,14],[-60,390,4],[-71,382,-2],[-85,379,-5],[-99,382,-1],[-110,390,9],[-118,401,23]],
  DOLEK_RZEPKI: [[-38,424,106],[-38,430,108],[-40,435,110],[-44,438,114],[-49,439,117],[-53,438,120],[-57,435,123],[-59,430,125],[-60,424,126],[-60,418,125],[-58,413,122],[-55,410,118],[-51,409,113],[-47,410,109],[-42,413,107],[-39,418,106]],
  PACHA: [[-103,1262,198],[-103,1270,193],[-106,1277,188],[-111,1281,182],[-118,1283,177],[-125,1281,172],[-131,1277,169],[-136,1270,169],[-138,1262,171],[-138,1254,176],[-136,1247,183],[-131,1243,191],[-124,1241,197],[-117,1243,201],[-110,1247,203],[-105,1254,201]],
  BICEPS: [[-158,1150,95],[-160,1163,88],[-168,1174,96],[-181,1181,114],[-194,1184,115],[-207,1181,111],[-217,1174,103],[-224,1163,96],[-227,1150,96],[-225,1137,100],[-218,1126,105],[-207,1119,107],[-194,1116,106],[-180,1119,98],[-165,1126,60],[-158,1137,70]],
} as const satisfies Record<string, number[][]>;
const loop = (id: keyof typeof OBRYS, m: 1 | -1, r: number, color: string): Prop => ({ kind: 'guma', r, color, path: [...OBRYS[id], OBRYS[id][0]!].map(([x, y, z]) => on([(x! * m) / 1000, y! / 1000, z! / 1000])) });
/** Miarka krawiecka na tej samej wysokości po obu stronach. */
const tape = (id: keyof typeof OBRYS): Prop[] => [loop(id, 1, 0.0035, '#f2c230'), loop(id, -1, 0.0035, '#f2c230')];
/** Obrączka na skórze: tu patrz. */
const ring = (id: keyof typeof OBRYS, both = true): Prop[] => [loop(id, 1, 0.0026, '#0c766a'), ...(both ? [loop(id, -1, 0.0026, '#0c766a')] : [])];
/** Lekki ścisk: dłonie podchodzą do siebie o kilka milimetrów. */
const squeeze = (t: { s(k: number): number }, dir: V3, m = 0.006) => (k: number): V3 => dir.map((x) => x * m * (t.s(k) - 1)) as V3;
const between = (a: number, b: number) => (k: number) => (k < a || k > b ? 0 : Math.min(1, (k - a) / 0.03, (b - k) / 0.03));
const flat = (more: Parameters<typeof supine>[0] = {}): Pose => supine({ ...more });

export const GRIPS: Record<string, () => Motion> = {
  't-obrzek': () => {
    const t = tempo([1, 1.8, 'W górę po wewnętrznej stronie: wypychasz płyn'], [1, 0.5, 'Oderwij dłoń i wróć na dół'], [2, 1.8, 'Jeszcze raz w górę'], [2, 0.7, 'Teraz druga strona kolana'], [3, 2.2, 'Raz w dół po zewnętrznej. Patrz na dołek w kółku'], [3, 2.4, 'Dołek się wypełnia? To płyn w kolanie'], [0, 0.6, 'Porównaj z drugim kolanem']);
    const up = (k: number): V3 => { const s = t.s(k); return [0, -0.055 + 0.12 * (s <= 1 ? s : Math.min(1, s - 1)), 0]; }, down = (k: number): V3 => [0, 0.065 - 0.12 * Math.max(0, Math.min(1, t.s(k) - 2)), 0];
    return { ...clip('t-obrzek', t, () => flat({ legs: { R: { biodro: { zgiecie: 3 }, kolano: 3 } } }), { props: [MATZ, ...ring('DOLEK_RZEPKI', false)], views: names(['Kolano', near(30, 40, 0.95, [-0.08, 0.1, 0.44])], ['Cała postać', LIES[1]!.view]) }), hands: [h('dlon', [-0.036, 0.43, 0.07], [-1, 0, -0.15], [0.5, 0.35, 0.9], 'R', { slide: up, show: between(0, 0.48) }), h('dlon', [-0.134, 0.43, 0.075], [1, 0, -0.15], [-0.8, 0.75, 0.2], 'L', { slide: down, show: between(0.44, 0.97) })] };
  },
  'ts-szczypniecie-achillesa': () => {
    const t = tempo([0.02, 1, 'Kciuk i palec z obu boków ścięgna, tuż nad piętą'], [1, 6, 'Lekko ściskaj i przesuwaj się w górę co szerokość palca'], [1, 1.2, 'Zapamiętaj, gdzie bolało'], [0, 0.8, 'Porównaj z drugą nogą']); const step = (k: number) => Math.floor(t.s(k) * 6) / 6;
    return mine({ ...clip('ts-szczypniecie-achillesa', t, () => fig4({}, 0), { props: [CHAIR], views: names(['Ścięgno', near(34, 58, 0.72, [0.06, 0.53, 0.33])], ['Cała postać', shot(-30, 10, 2.9, [0, 0.7, 0.1])]) }), hands: [h('szczypta', [-0.075, 0.076, 0.012], [0, 0, 1], [0.35, -1, 0], 'L', { slide: (k) => [0, 0.056 * step(k), 0.002 * Math.sin(step(k) * 40)] })] });
  },
  'ts-pieta-scisniecie': () => {
    const t = tempo([1, 1.6, 'Obejmij piętę nasadami obu dłoni'], [1, 3, 'Ściśnij samą kość z obu stron'], [0, 1.4, 'Puść i porównaj z drugą piętą'], [0, 0.8, 'Boli kość? Nie masuj, idź do lekarza']);
    return mine({ ...clip('ts-pieta-scisniecie', t, () => fig4({}, 0), { props: [CHAIR], views: names(['Pięta', near(28, 44, 1.15, [0.06, 0.54, 0.27])], ['Cała postać', shot(-30, 10, 2.9, [0, 0.7, 0.1])]) }), hands: [h('nasada', [-0.108, 0.028, 0.03], [1, 0, 0], [-0.5, 0.5, 0.6], 'R', { slide: squeeze(t, [1, 0, 0]) }), h('nasada', [-0.056, 0.028, 0.03], [-1, 0, 0], [0.7, 0.6, 0.2], 'L', { slide: squeeze(t, [-1, 0, 0]) })] });
  },
  'ts-kosci-scisniecie': () => {
    const t = tempo([1, 1.8, 'Jedna nasada na piszczeli, druga na strzałce'], [1, 3, 'Dociśnij kości do siebie. Boli nisko, przy kostce?'], [0, 1.4, 'Puść'], [0, 0.8, 'Porównaj z drugą nogą']);
    return { ...clip('ts-kosci-scisniecie', t, () => flat(), { props: [MATZ], views: names(['Goleń', near(-34, 34, 1.3, [-0.08, 0.12, 0.6])], ['Cała postać', LIES[1]!.view]) }), hands: [h('nasada', [-0.045, 0.235, 0.05], [-1, 0, 0], [0.4, 0.6, 1], 'R', { slide: squeeze(t, [-1, 0, 0]) }), h('nasada', [-0.128, 0.235, 0.045], [1, 0, 0], [-0.4, 0.6, 1], 'L', { slide: squeeze(t, [1, 0, 0]) })] };
  },
  'ts-plaszczkowaty-szczypta': () => {
    const t = tempo([1, 1.8, 'Kciuk z jednej strony łydki, palce z drugiej'], [1, 3, 'Ściśnij powoli do środka, w stronę kości'], [0, 1.4, 'Puść'], [0, 0.8, 'Porównaj z drugą nogą']);
    return { ...clip('ts-plaszczkowaty-szczypta', t, () => prone({ legs: { R: { kolano: 16, kostka: { grzbiet: -20 } } } }), { props: [MATZ, { kind: 'poduszka', at: [-0.08, SOLE, -0.66], size: [0.26, 0.12, 0.13] }], views: names(['Łydka', near(-128, 34, 1.25, [-0.08, 0.16, -0.55])], ['Cała postać', shot(-120, 24, 3.4, [0, 0.2, 0])]) }), hands: [h('chwyt', [-0.082, 0.21, 0.02], [0, 0, 1], [-0.9, 0.5, 0.1], 'R', { slide: squeeze(t, [0, 0, 1], 0.008) })] };
  },
  'ts-porownanie-lydek': () => {
    const t = tempo([1, 1.2, 'Patrz: czy obie mają ten sam kolor?'], [1, 2.2, 'Grzbiet dłoni na jednej łydce…'], [2, 2.6, '…i na drugiej. Która cieplejsza?'], [3, 3, 'Zmierz obie miarką na tej samej wysokości'], [0, 0.8, 'Różnica 3 cm: lekarz dziś']); const at: V3 = [-0.082, 0.25, -0.008];
    return { ...clip('ts-porownanie-lydek', t, () => prone({}), { props: [MATZ, ...tape('LYDKA')], views: names(['Obie łydki', near(180, 40, 1.5, [0, 0.14, -0.6])], ['Cała postać', shot(-120, 24, 3.4, [0, 0.2, 0])]) }), hands: [h('grzbiet', at, [0, 0, 1], [-0.7, 0.7, 0.3], 'R', { show: between(0.1, 0.36) }), h('grzbiet', flip(at), [0, 0, 1], [0.7, 0.7, 0.3], 'L', { show: between(0.36, 0.62) })] };
  },
  't-dolek-podkolanowy': () => clip('t-dolek-podkolanowy', tempo([1, 2.5, 'Stań za osobą i patrz na oba doły pod kolanami'], [1, 2.5, 'Wypukłość tylko po jednej stronie?'], [0, 1.5, 'Porównaj też grubość i kolor łydek']), () => stand({}), { props: ring('DOL_KOLANA'), views: names(['Od tyłu', near(180, 8, 1.6, [0, 0.42, 0])], ['Cała postać', shot(170, 6, 3.4, [0, 0.82, 0])]) }),
  /* góra */
  'tg-ucisk-trapez': () => {
    const t = tempo([1, 2, 'Kciuk z przodu, palce z tyłu wałka mięśnia'], [1, 5, 'Unieś lekko od szyi i ściśnij. 10 sekund, do 5/10'], [0, 1.6, 'Puść'], [0, 0.8, 'Czy ból szedł w stronę skroni?']);
    return mine({ ...clip('tg-ucisk-trapez', t, () => sit({ arms: { R: { ramie: { zgiecie: 24, bok: 8 }, lokiec: 66, palce: 14 } } }), { props: [CHAIR], views: names(['Bark', near(-24, 14, 1.2, [-0.05, 1.08, 0])], ['Cała postać', shot(-28, 8, 2.9, [0, 0.75, 0.1])]) }), hands: [h('chwyt', [-0.082, 1.388, 0.03], [-0.4, -0.45, -0.8], [0.42, -0.4, 0.8], 'L', { slide: (k) => [0, 0.008 * t.s(k), 0] })] });
  },
  'tg-ucisk-mos': () => {
    const t = tempo([1, 2, 'Złap powrózek miękko: kciuk i palec wskazujący'], [1, 3.5, 'Odciągnij od szyi i lekko ściśnij, do 3/10'], [0, 1.6, 'Puść'], [0, 0.8, 'Ból czoła albo oka? Czujesz tętno? Puść']);
    return mine({ ...clip('tg-ucisk-mos', t, () => flat({ trunk: { szyja: [6, -7, -10], glowa: [4, -6, -20] } }), { props: [MATZ], views: names(['Szyja', near(-78, 30, 1.05, [-0.02, 0.14, -0.6])], ['Cała postać', LIES[1]!.view]) }), hands: [h('szczypta', [-0.056, 1.43, 0.07], [-0.35, 0.2, -0.9], [0.3, 0.5, 0.9], 'L', { slide: (k) => [-0.006 * t.s(k), 0, 0.005 * t.s(k)] })] });
  },
  'tg-obrzek-reki': () => clip('tg-obrzek-reki', tempo([1, 2.4, 'Obie ręce obok siebie, w dobrym świetle'], [1, 3, 'Zmierz ramię i przedramię na tej samej wysokości'], [0, 2.4, 'Jedna grubsza, sina albo zimna? Lekarz dziś']), (s) => stand({ arms: { R: { ramie: { zgiecie: 10 + 26 * s, bok: 12 }, lokiec: 14 + 26 * s, dlon: { skret: -70 * s }, palce: 10 }, L: { ramie: { zgiecie: 10 + 26 * s, bok: 12 }, lokiec: 14 + 26 * s, dlon: { skret: -70 * s }, palce: 10 } } }), { props: [...tape('RAMIE'), ...tape('PRZEDRAMIE')], views: names(['Obie ręce', near(0, 10, 2, [0, 1.05, 0.1])], ['Cała postać', shot(0, 5, 3.4, [0, 0.85, 0])]) }),
  'ti-ksztalt': () => clip('ti-ksztalt', tempo([1, 2.4, 'Porównaj przedni fałd pachy po obu stronach'], [1, 2.4, 'Porównaj kształt bicepsów'], [0, 2.4, 'Dołek, kulka albo siniak? Lekarz w ciągu kilku dni']), () => stand({ arms: { R: { ...EASY, dlon: { skret: -60 } }, L: { ...EASY, dlon: { skret: -60 } } } }), { props: [...ring('PACHA'), ...ring('BICEPS')], views: names(['Z przodu', near(0, 6, 1.8, [0, 1.12, 0])], ['Cała postać', shot(0, 5, 3.4, [0, 0.85, 0])]) }),
};
