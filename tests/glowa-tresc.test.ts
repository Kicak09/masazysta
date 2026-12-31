import { describe, expect, it } from 'vitest';
import { DODATKI, MIEJSCA_BOLU, TYPY } from '../src/data/glowa';
import { ZESTAWY_GLOWA } from '../src/data/glowa-zestawy';
import { EXERCISE } from '../src/data/exercises';
import { PLACE } from '../src/data/places';
import { ROUTINES } from '../src/data/routines';
import type { Rodzaj } from '../src/engine/glowa';

const T = Object.entries(TYPY) as [Rodzaj, (typeof TYPY)[Rodzaj]][];
describe('dział o bólach głowy', () => {
  it('każdy rodzaj prowadzi do istniejących ćwiczeń, zestawów i miejsc', () => {
    for (const [id, t] of T) {
      for (const e of t.cwicz ?? []) expect(EXERCISE[e], `${id}: ${e}`).toBeTruthy();
      for (const z of [t.para, t.sam]) if (z) expect(ROUTINES.some((r) => r.id === z), `${id}: ${z}`).toBe(true);
      for (const p of MIEJSCA_BOLU[id].p) expect(PLACE[p], `${id}: ${p}`).toBeTruthy();
      expect(!!t.para, `${id}: we dwoje i w pojedynkę razem albo wcale`).toBe(!!t.sam);
    }
  });
  it('bólu klasterowego, nerwu i bólu od wysiłku się nie masuje', () => { for (const id of ['klaster', 'neuralgia', 'wysilkowy'] as const) expect(TYPY[id].para).toBeUndefined(); });
  it('zestawy nie dotykają przodu ani boku szyi, a nacisk nie przekracza 4 na 10', () => {
    const zle = new Set(['mos-1', 'mos-2', 'pochyle-1', 'pochyle-2']);
    for (const r of ZESTAWY_GLOWA) { expect(r.ask!.length, r.id).toBeGreaterThan(4); for (const s of r.steps) { if (s.point) expect(zle.has(s.point), `${r.id}: ${s.point}`).toBe(false); for (const m of s.t.matchAll(/(\d+) na 10/g)) expect(+m[1]!, `${r.id}: ${s.name}`).toBeLessThanOrEqual(4); } }
  });
  it('w napadzie bez ucisku i rozciągania', () => { for (const r of ZESTAWY_GLOWA.filter((x) => x.id.startsWith('glowa-napad'))) for (const s of r.steps) { expect(s.rub, r.id).toBeUndefined(); expect(['g-napnij', 'g-napnij-sobie']).not.toContain(s.clip); } });
  it('nikt nie słyszy, żeby nagle odstawić lek', () => { expect(DODATKI.leki.t).toContain('Nie odstawiaj nagle'); expect(TYPY.migrena.nie.join(' ')).toContain('Nie odstawiaj leków'); });
});
