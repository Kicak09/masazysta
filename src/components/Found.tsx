import { KIND, type Hit } from '../data/szukaj';
import { usePro } from '../hooks/nazwy';
import { Fold, Icon } from './ui';
const low = (t: string) => `${t.charAt(0).toLowerCase()}${t.slice(1)}`;
/** Wyniki wyszukiwania: co to jest i dokąd prowadzi. Nazwy kości stoją tak, jak ktoś je wybrał w „Kościach”. */
export function Found({ list }: { list: Hit[] }) {
  const [pro] = usePro(), first = list.filter((h) => !h.more), more = first.length ? list.filter((h) => h.more) : [], top = first.length ? first : list;
  const rows = (l: Hit[]) => <ul className="mt-2 overflow-hidden rounded-2xl border border-line bg-panel">{l.map((h) => { const swap = (pro || !!h.said) && !!h.pro, sub = swap ? h.sub.replace(h.pro!, h.title) : h.sub; return <li key={`${h.kind}-${h.id}`} className="border-b border-line last:border-b-0"><a className="flex min-h-13 w-full items-center gap-3 px-3 py-2 active:bg-raised" href={`#${h.href}`}><span className="min-w-0 flex-1"><b className="block leading-snug">{swap ? h.pro : h.title}</b><span className="block text-base leading-snug text-mute">{h.tendon ? 'Ścięgno' : h.id.startsWith('tetno') ? 'Tętno' : KIND[h.kind]}{sub && !['cwiczenie', 'staw', 'emocja'].includes(h.kind) && `: ${low(sub)}`}</span></span><Icon name="next" className="size-5 text-mute" /></a></li>; })}</ul>;
  return <>{list[0]?.near && <p className="mt-3 font-semibold">Dokładnie tego nie mam. Najbliżej jest:</p>}{rows(top)}{more.length > 0 && <div className="mt-2 rounded-2xl bg-panel px-4"><Fold title="Mięśnie, kości i testy">{rows(more)}</Fold></div>}</>;
}
