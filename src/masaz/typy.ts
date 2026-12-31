import type { Pose } from '../types';

export type ZoneId = 'udo-przod' | 'golen-przod' | 'klatka' | 'biceps' | 'przedramie' | 'udo-tyl' | 'lydka' | 'posladek' | 'krzyz' | 'plecy' | 'lopatka' | 'kaptur' | 'bok-plecow' | 'triceps' | 'stopa';
export type StrokeId = 'glaskanie' | 'na-zmiane' | 'wyzymanie' | 'ugniatanie' | 'ucisk' | 'rozsuwanie' | 'przedramie' | 'piesc' | 'kciuki' | 'oklepywanie' | 'wstrzasanie' | 'kolka' | 'trzymanie';
type P = [number, number, number];
/** Płat ciała do masażu, strona prawa, mm atlasu. Droga idzie od `a` do `b` (w stronę serca), `rdzen`: jak głęboko pod skórą biegnie oś, wokół której zawijają się dłonie. */
export interface Zone {
  id: ZoneId; n: string; pose: Pose; a: P; b: P; rdzen: number; muscles: string[];
  /** Na ile metrów ugina się tu skóra przy pełnym nacisku. */
  soft: number;
  /** Tu zdejmujesz dłonie i dlaczego. */
  stop?: { at: P; t: string } | undefined;
  /** Płat przez środek ciała: obie dłonie pracują po obu stronach kręgosłupa naraz. */
  srodek?: true;
  /** Najdalej o tyle metrów od środka drogi w stronę środka ciała: na udzie dłonie nie schodzą na wewnętrzną stronę. */
  wew?: number;
  /** Wąskie miejsce: dwie dłonie obok siebie się nie mieszczą, więc długi ruch robi jedna, objęciem. */
  waski?: true;
  /** Zwrot od ciała na zewnątrz, gdy nie jest to przód ani tył. */
  out?: P;
  /** Zarys na skórze jako pas o takiej połowie szerokości, gdy mięsień zasłania powięź. */
  plama?: number;
  /** O tyle metrów wyżej na ciele leży zarys niż droga środka dłoni. */
  plamaWyzej?: number;
  /** Skąd wychodzi przedramię, gdy pracuje jedna dłoń i zwykły kierunek tu nie pasuje. */
  od?: P;
  /** Pracujesz przez ręcznik: dłoń leży na nim, a nie na skórze. */
  recznik?: true;
  /** Dokąd jedzie dłoń, gdy nie jest to po prostu góra ciała. */
  dokad?: string;
  /** Tu dłoń leży płasko, bo nie ma czego objąć. */
  plasko?: true;
  /** Z której strony stoisz: od boku tej kończyny, od stóp albo od głowy. */
  stoj?: 'bok' | 'stopy' | 'glowa';
}
/** Które techniki mają sens w danym miejscu. Uciski dłoń na dłoni i oklepywanie nigdy na kręgosłupie. */
export const FIT: Record<ZoneId, StrokeId[]> = {
  'udo-przod': ['glaskanie', 'na-zmiane', 'wyzymanie', 'ugniatanie', 'ucisk', 'rozsuwanie', 'przedramie', 'piesc', 'oklepywanie', 'wstrzasanie', 'trzymanie'],
  'udo-tyl': ['glaskanie', 'na-zmiane', 'wyzymanie', 'ugniatanie', 'ucisk', 'rozsuwanie', 'przedramie', 'piesc', 'oklepywanie', 'wstrzasanie', 'trzymanie'],
  lydka: ['glaskanie', 'wyzymanie', 'ugniatanie', 'kciuki', 'oklepywanie', 'wstrzasanie', 'trzymanie'],
  'golen-przod': ['glaskanie', 'kciuki'], stopa: ['kciuki', 'piesc'], posladek: ['ucisk', 'piesc', 'oklepywanie'],
  krzyz: ['glaskanie', 'rozsuwanie', 'trzymanie'], plecy: ['glaskanie', 'rozsuwanie', 'trzymanie'], lopatka: ['glaskanie', 'kolka', 'kciuki'], kaptur: ['glaskanie', 'ugniatanie'], 'bok-plecow': ['glaskanie', 'ugniatanie'],
  triceps: ['glaskanie', 'ugniatanie'], biceps: ['glaskanie', 'ugniatanie'], przedramie: ['glaskanie', 'kciuki', 'ugniatanie'], klatka: ['glaskanie', 'kolka'],
};
const Z = (z: Zone): [ZoneId, Zone] => [z.id, z];
export const ZONES = Object.fromEntries([
  Z({ id: 'udo-przod', n: 'Przód uda', pose: 'plecy', a: [-102, -150, 500], b: [-132, -146, 690], rdzen: 78, soft: 0.014, wew: 0.03, muscles: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis'], stop: { at: [-140, -150, 772], t: 'Stop: wyżej jest pachwina' } }),
  Z({ id: 'golen-przod', waski: true, n: 'Przód goleni', pose: 'plecy', a: [-100, -104, 130], b: [-116, -104, 312], rdzen: 45, soft: 0.006, muscles: ['tibialis-anterior', 'extensores-digitorum-pedis'], stop: { at: [-136, -70, 385], t: 'Stop: pod główką strzałki jest nerw' } }),
  Z({ id: 'klatka', waski: true, plasko: true, plama: 0.038, plamaWyzej: 0.02, dokad: 'w stronę barku', n: 'Klatka piersiowa', pose: 'plecy', od: [0.55, 0.45, 0.7], a: [-52, -200, 1238], b: [-148, -150, 1252], rdzen: 110, soft: 0.007, muscles: ['pectoralis-major'] }),
  Z({ id: 'biceps', waski: true, n: 'Przód ramienia', pose: 'plecy', a: [-215, -110, 1090], b: [-190, -115, 1235], rdzen: 38, soft: 0.008, muscles: ['biceps-brachii', 'brachialis'] }),
  Z({ id: 'przedramie', waski: true, n: 'Przedramię', pose: 'plecy', a: [-262, -124, 885], b: [-222, -115, 1010], rdzen: 32, soft: 0.0053, muscles: ['flexores-carpi', 'palmaris-longus', 'pronator-teres', 'brachioradialis'], stop: { at: [-216, -112, 1058], t: 'Stop: zgięcie łokcia' } }),
  Z({ id: 'udo-tyl', n: 'Tył uda', pose: 'brzuch', a: [-84, -5, 485], b: [-100, 5, 655], rdzen: 78, soft: 0.014, wew: 0.04, muscles: ['biceps-femoris', 'semitendinosus'], stop: { at: [-92, 6, 750], t: 'Stop: wyżej jest fałd pośladka' } }),
  Z({ id: 'lydka', plama: 0.05, waski: true, n: 'Łydka', pose: 'brzuch', a: [-80, 4, 206], b: [-78, 8, 326], rdzen: 50, soft: 0.012, muscles: ['gastrocnemius', 'soleus'], stop: { at: [-78, 4, 396], t: 'Stop: dół pod kolanem' } }),
  Z({ id: 'posladek', recznik: true, od: [-0.55, 0.45, 0.8], n: 'Bok pośladka', pose: 'brzuch', a: [-106, 13, 850], b: [-94, 13, 910], rdzen: 100, soft: 0.013, muscles: ['gluteus-medius'], stop: { at: [-66, 60, 785], t: 'Stop: tu biegnie duży nerw' } }),
  Z({ id: 'krzyz', plama: 0.085, n: 'Krzyż', pose: 'brzuch', a: [0, 10, 905], b: [0, -5, 1000], rdzen: 110, soft: 0.006, srodek: true, muscles: ['longissimus', 'iliocostalis'] }),
  Z({ id: 'plecy', n: 'Plecy', pose: 'brzuch', a: [0, 5, 930], b: [0, 25, 1270], rdzen: 110, soft: 0.006, srodek: true, muscles: ['longissimus', 'iliocostalis', 'latissimus', 'trapezius-dol', 'trapezius-srodek'] }),
  Z({ id: 'lopatka', plasko: true, dokad: 'w stronę barku', plama: 0.06, waski: true, n: 'Łopatka', pose: 'brzuch', a: [-85, 28, 1225], b: [-110, 22, 1310], rdzen: 100, soft: 0.007, muscles: ['infraspinatus', 'teres-minor', 'teres-major'] }),
  Z({ id: 'kaptur', dokad: 'w stronę barku', plama: 0.06, out: [0, 0.86, 0.5], od: [0.12, 0.75, 0.65], stoj: 'glowa', waski: true, n: 'Kaptur', pose: 'brzuch', a: [-88, 12, 1364], b: [-150, 10, 1350], rdzen: 60, soft: 0.009, muscles: ['trapezius-gora', 'trapezius-srodek'] }),
  Z({ id: 'bok-plecow', waski: true, od: [-0.45, 0.6, 0.95], n: 'Bok pleców', pose: 'brzuch', a: [-104, 14, 1085], b: [-117, 19, 1186], rdzen: 100, soft: 0.0067, muscles: ['latissimus', 'teres-major'], stop: { at: [-172, -10, 1275], t: 'Stop: w głębi pachy są nerwy' } }),
  Z({ id: 'triceps', waski: true, n: 'Tył ramienia', pose: 'brzuch', a: [-215, -18, 1090], b: [-195, -2, 1235], rdzen: 40, soft: 0.009, muscles: ['triceps'] }),
  Z({ id: 'stopa', dokad: 'w stronę pięty', waski: true, out: [0, 0, -1], od: [-0.6, 0.3, 0.7], n: 'Podeszwa', pose: 'brzuch', a: [-85, -165, -8], b: [-78, -60, -8], rdzen: 30, soft: 0.004, muscles: ['flexor-digitorum-brevis', 'abductor-hallucis', 'abductor-digiti-minimi-pedis'] }),
]) as Record<ZoneId, Zone>;
