import { EDGE, SPOTS, STUDY } from './nauka';

/** Pole przyczepu na kości: pas wokół linii albo punktów i strona, w którą patrzy powierzchnia. Milimetry atlasu, prawa strona ciała (x−, przód y−, góra z+). */
export type P3 = [number, number, number];
/** `touch`: pole to miejsce, w którym siatka tego mięśnia dotyka kości, nie dalej niż `r` mm. */
export interface Field { part: string; touch?: string; near?: P3[]; r?: number; n?: [number, number, number, number]; box?: ([number, number] | null)[] }
const MED = EDGE['brzeg-przysrodkowy']!, SPINA = EDGE['grzebien-lopatki']!, CREST = EDGE['grzebien-biodrowy']!, CLAV = EDGE.obojczyk!, BACK: Field['n'] = [0, 1, 0, 0.25], FRONT: Field['n'] = [0, -1, 0, 0.25];
const LESSER: Field[] = [{ part: 'udowa', near: [[-87, -74, 776]], r: 14, n: [0.8, 0.5, 0, 0] }];
export const FIELDS: Record<string, { a?: Field[]; b?: Field[] }> = {
  infraspinatus: { a: [{ part: 'lopatka', near: [[-76, 2, 1308], [-104, 0, 1302], [-80, 6, 1284], [-92, 6, 1268]], r: 16, n: BACK, box: [null, null, [1250, 1330]] }] },
  'obliquus-externus': { b: [{ part: 'biodrowa', near: CREST.slice(0, 3), r: 10 }] },
  transversus: { a: [{ part: 'biodrowa', near: CREST.slice(0, 4), r: 10 }] },
  supraspinatus: { a: [{ part: 'lopatka', near: [[-74, -8, 1334], [-96, -20, 1342], [-114, -26, 1348]], r: 13 }] },
  'teres-minor': { a: [{ part: 'lopatka', near: [[-134, -26, 1290], [-120, -12, 1258]], r: 12 }] },
  'teres-major': { a: [{ part: 'lopatka', near: [[-94, 10, 1226]], r: 20, n: BACK }] },
  rhomboidei: { b: [{ part: 'lopatka', near: MED, r: 9, n: [0, 1, 0, -0.1] }] },
  'levator-scapulae': { b: [{ part: 'lopatka', near: MED.slice(0, 1), r: 18 }] },
  'serratus-anterior': { b: [{ part: 'lopatka', near: MED, r: 13, n: FRONT }] },
  subscapularis: { a: [{ part: 'lopatka', n: FRONT, box: [[-122, -56], null, [1215, 1345]] }] },
  'trapezius-srodek': { b: [{ part: 'lopatka', near: SPINA, r: 12, n: [0, 0.3, 1, 0.1] }] },
  'trapezius-dol': { b: [{ part: 'lopatka', near: SPINA.slice(0, 2), r: 13 }] },
  'trapezius-gora': { b: [{ part: 'obojczyk', near: CLAV.slice(5), r: 14, n: [0, 1, 0.4, -0.1] }] },
  deltoideus: { a: [{ part: 'obojczyk', near: CLAV.slice(5), r: 14, n: [0, -1, 0, -0.1] }, { part: 'lopatka', near: SPINA.slice(1), r: 12, n: [-0.2, 0.6, -0.6, 0] }], b: [{ part: 'ramienna', near: [[-178, -58, 1242], [-184, -58, 1192]], r: 20, n: [-1, 0, 0, -0.1] }] },
  'pectoralis-major': { a: [{ part: 'obojczyk', near: CLAV.slice(0, 5), r: 14, n: FRONT }, { part: 'mostek' }, { part: 'chrzastki' }] },
  scm: { a: [{ part: 'obojczyk', near: CLAV.slice(0, 3), r: 13, n: [0, 0, 1, 0] }, { part: 'mostek', box: [null, null, [1318, 1400]] }] },
  piriformis: { a: [{ part: 'krzyzowa', near: [[-28, 10, 916], [-30, 24, 892]], r: 19, n: [0, -1, 0, 0.1], box: [[-60, -9], null, null] }] },
  iliacus: { a: [{ part: 'biodrowa', near: [[-88, -70, 930], [-100, -100, 920], [-78, -60, 910]], r: 36, n: [0.7, -0.7, 0.1, 0.25] }], b: LESSER },
  'gluteus-medius': { a: [{ part: 'biodrowa', near: [[-112, -76, 942], [-118, -108, 930], [-94, -50, 936]], r: 30, n: [-1, 0.4, 0, 0.3] }] },
  'gluteus-minimus': { a: [{ part: 'biodrowa', near: [[-104, -70, 900], [-112, -96, 902], [-94, -48, 896]], r: 19, n: [-1, 0.4, 0, 0.3] }] },
  'gluteus-maximus': { a: [{ part: 'biodrowa', near: [[-66, -30, 940], [-60, -16, 918]], r: 24, n: [-0.4, 1, 0, 0.1] }, { part: 'krzyzowa', near: EDGE['brzeg-krzyzowej']!, r: 16, n: BACK }], b: [{ part: 'udowa', near: [[-120, -62, 770], [-106, -72, 715]], r: 11, n: [-0.4, 1, 0, 0.1] }] },
  psoas: { b: LESSER },
  'biceps-femoris': { a: [{ part: 'biodrowa', near: [[-66, -26, 806]], r: 16, n: BACK }, { part: 'udowa', near: [[-95, -80, 617], [-94, -78, 578], [-91, -77, 544], [-97, -73, 495]], r: 10, n: BACK }] },
  'quadratus-lumborum': { a: [{ part: 'biodrowa', near: CREST.slice(3), r: 11 }] },
  latissimus: { a: [{ part: 'biodrowa', near: CREST.slice(4), r: 11 }] },
  longissimus: { a: [{ part: 'biodrowa', near: CREST.slice(5), r: 12 }] },
  iliocostalis: { a: [{ part: 'biodrowa', near: CREST.slice(4), r: 12 }] },
  'extensores-digitorum-pedis': { a: [{ part: 'piszczel', near: [[-128, -104, 384]], r: 14 }, { part: 'strzalka', touch: 'extensores-digitorum-pedis', r: 7 }] },
  'tibialis-posterior': { a: [{ part: 'piszczel', touch: 'tibialis-posterior', r: 7, box: [null, null, [190, 480]] }, { part: 'strzalka', touch: 'tibialis-posterior', r: 7, box: [null, null, [190, 480]] }] },
  'flexores-longi-pedis': { a: [{ part: 'piszczel', touch: 'flexores-longi-pedis', r: 7, box: [null, null, [170, 480]] }, { part: 'strzalka', touch: 'flexores-longi-pedis', r: 7, box: [null, null, [110, 480]] }] },
  'tibialis-anterior': { a: [{ part: 'piszczel', touch: 'tibialis-anterior', r: 7, box: [null, null, [255, 480]] }] },
  'obliquus-internus': { a: [{ part: 'biodrowa', near: CREST.slice(0, 4), r: 11 }] },
};
/** Skąd patrzeć na przyczep z bliska, gdy strona mięśnia pokazałaby go zza innej kości: kierunek od kości do oka [w lewo ciała, w górę, w przód], prawa strona. */
export const END_VIEW: Record<string, P3> = { 'fibulares.b': [-0.45, -1, 0.1], 'piriformis.a': [-0.2, 0.12, 1], 'iliacus.a': [-0.1, 0.5, 1], 'gluteus-minimus.b': [-1, 0.2, 0.6], 'supraspinatus.a': [-0.1, 1, -0.6], 'trapezius-srodek.b': [-0.1, 0.8, -1], 'trapezius-gora.b': [-0.3, 1, 0], 'deltoideus.a': [-0.8, 1, 0.1], 'deltoideus.b': [-1, 0.1, 0.2] };
/** Dwa mięśnie pod jedną nazwą. Drugi ma inny odcień; `seed`: wierzchołki, od których zaczynają się jego kawałki siatki. */
export const TWO: Record<string, { seed: number[]; names: [string, string] }> = { fibulares: { seed: [30], names: ['długi', 'krótki'] }, 'flexores-carpi': { seed: [19, 105], names: ['promieniowy', 'łokciowy'] } };
/** Duża kość nigdy nie świeci cała: mięsień zajmuje na niej tylko kawałek. */
const LARGE = new Set(['czaszka', 'zuchwa', 'lopatka', 'obojczyk', 'ramienna', 'lokciowa', 'promieniowa', 'krzyzowa', 'biodrowa', 'udowa', 'piszczel', 'strzalka']);
const TOUCH: Record<string, number> = {};
/** Pola końca mięśnia. Gdzie nie ma opisanego pola, a miejsce jest guzkiem, świeci tylko okolica guzka. Reszta kości zostaje w całości. */
export function fieldsOf(id: string, k: 'a' | 'b', parts: string[], spot: (p: string) => P3 | null): { fields: Field[]; whole: string[] } {
  const own = FIELDS[id]?.[k] ?? []; const fields = [...own], named = new Set(own.map((f) => f.part)); const spots = (SPOTS[id]?.[k] ?? []).map((s) => (typeof s === 'string' ? spot(s) : ([s[0], s[1], s[2]] as P3))).filter((x): x is P3 => !!x);
  const rest = parts.filter((p) => !named.has(p)); if (spots.length && !own.length) for (const p of rest) fields.push({ part: p, near: spots, r: 17 });
  if (spots.length && !own.length) return { fields, whole: [] };
  for (const p of rest) if (LARGE.has(p)) fields.push({ part: p, touch: id, r: TOUCH[id] ?? 7 }); return { fields, whole: rest.filter((p) => !LARGE.has(p)) };
}
export const HAS_FIELD = (id: string): boolean => !!STUDY[id] && (!!FIELDS[id] || !!SPOTS[id]);
