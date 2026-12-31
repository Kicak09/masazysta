import { EXERCISE } from '../data/exercises';
import { DAWNS, morning } from '../engine/trening';
import { useApp } from '../hooks/app';
import { Note, low } from './ui';

/** Pytanie następnego ranka po ćwiczeniach: od niego zależy, czy dokładać. */
export function Morning({ only }: { only?: string }) {
  const { state, dispatch } = useApp(); const l = morning(state.done); if (!l.length || (only && !l.some((d) => d.ex === only))) return null; const names = [...new Set(l.map((d) => low(EXERCISE[d.ex]!.name)))]; const text = names.length > 3 ? `${names.slice(0, 3).join(', ')} i ${names.length - 3} więcej` : names.join(', ');
  return <Note tone="main" title="Jak jest rano po ćwiczeniach?"><p className="mb-3">Chodzi o miejsce, które bolało. Ostatnio: {text}.</p><div className="grid grid-cols-3 gap-2">{DAWNS.map((d) => <button key={d.id} type="button" className="btn btn-quiet px-2" onClick={() => dispatch({ t: 'dawn', ids: l.map((x) => x.id), next: d.id })}>{d.name}</button>)}</div></Note>;
}
