import { describe, expect, it } from 'vitest';
import { BEZ_NLPZ, rady, TYPY } from '../src/data/glowa';
import { alarmy, nowa, wynik, type Cecha, type Glowa, type Tak } from '../src/engine/glowa';

const c = (tak: Cecha[], nie: Cecha[] = []): Partial<Record<Cecha, Tak>> => ({ ...Object.fromEntries(nie.map((x) => [x, 'nie'])), ...Object.fromEntries(tak.map((x) => [x, 'tak'])) });
const ALL: Cecha[] = ['mdlosci', 'swiatlo', 'dzwiek', 'jedna', 'schody', 'dzien'];
const MIG: Partial<Glowa> = { razy: '10', czas: '4-72h', jaki: 'pulsuje', sila: 'silny', cechy: c(ALL) };
const TTH: Partial<Glowa> = { razy: '10', czas: '4-72h', jaki: 'sciska', sila: 'sredni', cechy: c([], ALL) };
const w = (p: Partial<Glowa>) => wynik(nowa(p));

describe('wywiad o bólu głowy', () => {
  it('typowa migrena i typowy ból napięciowy', () => {
    expect(w(MIG).tropy).toMatchObject([{ id: 'migrena', fit: 'pasuje' }]); expect(w(TTH).tropy).toMatchObject([{ id: 'napieciowy', fit: 'pasuje' }]);
    expect(w(TTH).lekarz).toBeNull(); expect(w(TTH).rece).toBe('tak'); expect(w(MIG).rece).toBe('lekko');
  });
  it('migrena z obu stron z zatkanym nosem dalej jest migreną', () => { expect(w({ ...MIG, cechy: { ...c(ALL), jedna: 'nie', lzawi: 'tak' }, budzi: ['infekcja'] }).tropy[0]).toMatchObject({ id: 'migrena', fit: 'pasuje' }); });
  it('sztywny kark ani test karku nie zabierają migreny', () => { const v = w({ ...MIG, budzi: ['szyja'], testy: { obrot: 'tak' }, cechy: { ...c(ALL), 'od-karku': 'tak' } }); expect(v.tropy[0]!.id).toBe('migrena'); expect(v.dokladki).toContain('szyja'); });
  it('mdłości wykluczają nazwę „napięciowy”', () => { expect(w({ ...TTH, cechy: { ...c([], ALL), mdlosci: 'tak' } }).tropy.map((x) => x.id)).not.toContain('napieciowy'); });
  it('światło i dźwięk naraz to już nie ból napięciowy', () => { const v = w({ ...TTH, cechy: { ...c([], ALL), swiatlo: 'tak', dzwiek: 'tak' } }); expect(v.tropy.map((x) => x.id)).not.toContain('napieciowy'); expect(v.tropy[0]!.id).toBe('migrena'); });
  it('trzy cechy z pięciu dają możliwą migrenę, a nie ból napięciowy', () => { expect(w({ razy: 'kilka', czas: '4-72h', jaki: 'pulsuje', sila: 'sredni', cechy: c(['jedna'], ['mdlosci', 'swiatlo', 'dzwiek', 'dzien', 'schody']) }).tropy[0]).toMatchObject({ id: 'migrena', fit: 'moze' }); });
  it('szyja potrzebuje i ruchu, i testu', () => {
    const k = { ...TTH, cechy: { ...c(['jedna', 'od-karku'], ALL.filter((x) => x !== 'jedna')) } }; expect(w({ ...k, budzi: ['szyja'] }).tropy.map((x) => x.id)).not.toContain('szyjny'); expect(w({ ...k, testy: { obrot: 'tak' } }).tropy.map((x) => x.id)).not.toContain('szyjny');
    expect(w({ ...k, budzi: ['szyja'], testy: { obrot: 'tak' } }).tropy[0]).toMatchObject({ id: 'szyjny', fit: 'moze' });
    for (const cechy of [c(['jedna'], ALL.filter((x) => x !== 'jedna')), c(['od-karku'], ALL)]) { const v = w({ ...k, cechy, budzi: ['szyja'], testy: { obrot: 'tak' } }); expect(v.tropy.map((x) => x.id)).not.toContain('szyjny'); expect(v.dokladki).toContain('szyja'); }
  });
  it('żuchwa potrzebuje żucia i znanego bólu przy ucisku', () => { expect(w({ ...TTH, budzi: ['zucie'], testy: { zwacz: 'tak' } }).tropy[0]!.id).toBe('zuchwa'); expect(w({ ...TTH, budzi: ['zucie'], testy: { zwacz: 'nie' } }).tropy[0]!.id).toBe('napieciowy'); });
  it('ból klasterowy: bez rąk i do lekarza', () => { const v = w({ razy: 'kilka', czas: 'do3h', sila: 'silny', jaki: 'klujacy', cechy: c(['jedna', 'lzawi', 'chodzi', 'dzien'], ['mdlosci', 'swiatlo', 'dzwiek', 'schody']) }); expect(v.tropy[0]!.id).toBe('klaster'); expect(v.rece).toBe('nie'); expect(v.lekarz).toBe('tydzien'); });
  it('leki i 15 dni w miesiącu to dodatek, a nie nowy rodzaj', () => { const v = w({ ...MIG, dni: '15', dlugo: true, mocne: '10', zwykle: '0-9' }); expect(v.tropy[0]!.id).toBe('migrena'); expect(v.dokladki).toEqual(expect.arrayContaining(['leki', 'przewlekly'])); expect(v.lekarz).toBe('tydzien'); });
  it('dni lekowe: 10 dni zwykłych leków to jeszcze nie próg, 15 już tak', () => { expect(w({ ...TTH, zwykle: '10-14', mocne: '0' }).dokladki).not.toContain('leki'); expect(w({ ...TTH, zwykle: '10-14', mocne: '0-9' }).dokladki).toContain('leki'); expect(w({ ...TTH, zwykle: '0-9', mocne: '0-9', razem: '10' }).dokladki).toContain('leki'); expect(w({ ...TTH, zwykle: '0-9', mocne: '0-9', razem: '0-9' }).dokladki).not.toContain('leki'); expect(w({ ...TTH, zwykle: '15', mocne: '0-9' }).dokladki).toContain('leki'); expect(w({ ...TTH, zwykle: '10-14', mocne: 'nie-wiem' }).dokladki).toContain('leki'); });
  it('pierwszy silny ból: bez nazwy na pewno, lekarz dziś i bez rąk', () => { const v = w({ ...MIG, razy: 'pierwszy' }); expect(v.malo).toBe(true); expect(v.lekarz).toBe('dzis'); expect(v.rece).toBe('nie'); });
  it('same „nie wiem” nic nie nazywają', () => { const v = w({ cechy: Object.fromEntries(ALL.map((x) => [x, 'nie-wiem'])), czas: 'nie-wiem' }); expect(v.tropy).toHaveLength(0); expect(v.malo).toBe(true); expect(v.brak.length).toBeGreaterThan(5); });
  it('najwyżej dwa tropy, migrena przed napięciowym', () => { for (const jaki of ['pulsuje', 'sciska'] as const) for (const czas of ['do3h', '4-72h', 'dluzej'] as const) for (const m of ['tak', 'nie'] as const) for (const s of ['tak', 'nie'] as const) { const v = w({ razy: '10', czas, jaki, sila: 'sredni', cechy: { mdlosci: m, swiatlo: s, dzwiek: 'nie', jedna: s, schody: m, dzien: m } }); expect(v.tropy.length).toBeLessThanOrEqual(2); const i = v.tropy.findIndex((x) => x.id === 'migrena'), j = v.tropy.findIndex((x) => x.id === 'napieciowy'); if (i >= 0 && j >= 0) { if (v.tropy[j]!.fit === 'pasuje' && v.tropy[i]!.fit === 'moze') expect(j).toBeLessThan(i); else expect(i).toBeLessThan(j); } } });
  it('alarmy zawierają nagły ból, udar, ciążę, oko, tętnicę i czad', () => { const id = alarmy().map((g) => g.id); expect(id).toEqual(expect.arrayContaining(['g-najgorszy', 'g-udar', 'g-opony', 'g-czad', 'g-glowa-ciaza', 'g-uraz-glowa', 'g-skron', 'g-oko', 'g-glowa-50', 'g-goraczka'])); expect(id).not.toContain('g-serce'); });
  it('pełna migrena zostaje na liście obok okularków i wysiłku', () => { const v = w({ ...MIG, czas: 'do3h', budzi: ['okulary', 'wysilek'] }); expect(v.tropy[0]).toMatchObject({ id: 'migrena', fit: 'pasuje' }); });
  it('stan zdrowia zatrzymuje ręce do zgody lekarza, a napad kieruje na plan napadu', () => { expect(w({ ...TTH, zdrowie: ['krew'] }).rece).toBe('zgoda'); expect(w({ ...TTH, zdrowie: ['nic'] }).rece).toBe('tak'); expect(w({ ...TTH, teraz: 'napad' }).rece).toBe('napad'); expect(w({ ...MIG, teraz: 'napad', zdrowie: ['krew'] }).rece).toBe('zgoda'); });
  it('ból co drugi dzień od niedawna też idzie do lekarza', () => { expect(w({ ...TTH, dni: '15', dlugo: false }).lekarz).toBe('tydzien'); });
  it('nowy ból w ciąży to lekarz dziś', () => { expect(w({ ...TTH, razy: 'pierwszy', zdrowie: ['ciaza'] })).toMatchObject({ lekarz: 'dzis', rece: 'nie' }); });
  it('stały ból jednej strony: nie napięciowy, bez rąk, do lekarza', () => { const v = w({ ...TTH, czas: 'bez-przerwy', cechy: { ...c([], ALL), jedna: 'tak' } }); expect(v.tropy.map((x) => x.id)).not.toContain('napieciowy'); expect(v).toMatchObject({ lekarz: 'tydzien', rece: 'nie' }); });
  it('bez zgody lekarza nie ma zestawu, ćwiczeń szyi ani zachęty do leku', () => {
    for (const z of ['krew', 'ciaza', 'tetnice'] as const) expect(w({ ...TTH, zdrowie: [z] }).ostroznie).toBe(true);
    for (const t of Object.values(TYPY)) { const l = [...rady(t.teraz, { bezRak: true, ostroznie: true }), ...rady(t.poza, { bezRak: true })].join(' '); expect(l, t.n).not.toMatch(/Zestaw|Ćwiczenia szyi|Obracaj|koła|w porządku|Weź swój lek/); }
    expect(rady(TYPY.napieciowy.teraz, { ostroznie: true })).toContain(BEZ_NLPZ); expect(rady(TYPY.migrena.teraz, { leki: true, ostroznie: true })).toContain(BEZ_NLPZ); expect(rady(TYPY.napieciowy.teraz, {})).toEqual(TYPY.napieciowy.teraz);
  });
  it('silny ból teraz w ciąży to lekarz dziś, a stały ból jednej strony ma swój wynik', () => { expect(w({ ...MIG, teraz: 'napad', zdrowie: ['ciaza'] }).lekarz).toBe('dzis'); expect(w({ ...MIG, czas: 'bez-przerwy' }).staly).toBe(true); expect(w(TTH).staly).toBe(false); });
  it('po udarze lub rozwarstwieniu bieg dopiero po zgodzie lekarza', () => { expect(rady(TYPY.migrena.poza, { tetnice: true }).join(' ')).toContain('Po zgodzie lekarza: spokojny bieg'); });
  it('objawy narastające od dni i zwykły katar', () => { const l = alarmy(); expect(l.find((g) => g.id === 'g-neuro')!.urgency).toBe('dzis'); expect(l.find((g) => g.id === 'g-goraczka')!.any.join(' ')).not.toContain('infekcji'); });
  it('pierwsza aura to lekarz w tym tygodniu', () => { expect(w({ ...MIG, cechy: { ...c(ALL), aura: 'tak', 'aura-nowa': 'tak' } }).lekarz).toBe('tydzien'); expect(w({ ...MIG, cechy: { ...c(ALL), aura: 'tak', 'aura-nowa': 'nie' } }).lekarz).toBeNull(); expect(w({ ...TTH, razy: 'pierwszy', cechy: { ...c([], ALL), aura: 'tak' } }).lekarz).toBe('tydzien'); });
  it('silny ból jednej strony przez 20 minut: pytania o klaster się pojawiają i liczą', () => { expect(w({ razy: 'pierwszy', czas: 'do3h', sila: 'silny', cechy: c(['jedna', 'lzawi']) })).toMatchObject({ lekarz: 'dzis', rece: 'nie' }); });
});
