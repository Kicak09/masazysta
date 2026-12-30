import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import { load, reduce, save, type Action, type AppState } from '../state';

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<Action>; saved: boolean } | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, undefined, load); const [saved, setSaved] = useState(true);
  useEffect(() => setSaved(save(state)), [state]);
  return <Ctx.Provider value={{ state, dispatch, saved }}>{children}</Ctx.Provider>;
}
export function useApp() { const v = useContext(Ctx); if (!v) throw new Error('useApp poza AppProvider'); return v; }

/** Prosty routing po hashu: działa offline i w podkatalogu bez konfiguracji serwera. */
export function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  const [route, setRoute] = useState(read);
  useEffect(() => { const on = () => { setRoute(read()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on); }, []);
  return route;
}
export const go = (path: string) => { location.hash = `#${path}`; };
export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const dateText = (iso: string) => new Date(iso).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'long' });
