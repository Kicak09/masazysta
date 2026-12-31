import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import type * as SceneModule from '../scene';
import type { Stage } from '../scene/stage';

export interface StageState { status: 'idle' | 'loading' | 'ready' | 'none'; stage: Stage | null; mod: typeof SceneModule | null }
const Ctx = createContext<StageState>({ status: 'idle', stage: null, mod: null });
export const useStage = () => useContext(Ctx);

/** Jeden gabinet 3D dla całej aplikacji. Wczytuje się przy pierwszym ekranie 3D i zostaje w pamięci. */
export function StageProvider({ active, children }: { active: boolean; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), overlay = useRef<HTMLDivElement>(null), started = useRef(false);
  const [s, setS] = useState<StageState>({ status: 'idle', stage: null, mod: null });
  useEffect(() => {
    if (!active || started.current) return; started.current = true; setS({ status: 'loading', stage: null, mod: null });
    void (async () => {
      try { const mod = await import('../scene'); await new Promise((r) => setTimeout(r, 40)); const stage = await mod.Stage.create(canvas.current!, overlay.current!); setS({ status: 'ready', stage, mod }); if (import.meta.env.DEV) (window as unknown as { st: Stage }).st = stage; }
      catch (e) { console.error(e); setS({ status: 'none', stage: null, mod: null }); }
    })();
  }, [active]);
  useEffect(() => { const { stage } = s; if (!stage) return; const o = new ResizeObserver(() => stage.resize()); o.observe(canvas.current!); return () => o.disconnect(); }, [s]);
  return (
    <Ctx.Provider value={s}>
      <div className={`fixed inset-x-0 top-(--nav-top) bottom-(--nav) z-0 bg-bg ${active ? '' : 'hidden'}`}>
        <canvas ref={canvas} className="absolute inset-0 size-full touch-none" role="img" aria-label="Model ciała w gabinecie. To, co pokazuje, opisuje panel obok." />
        <div ref={overlay} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" />
        {s.status === 'loading' && <p role="status" className="absolute inset-x-0 top-1/4 text-center text-xl font-semibold text-mute">Szykuję gabinet…</p>}
        {s.status === 'none' && <p role="alert" className="absolute inset-x-6 top-20 mx-auto max-w-md rounded-xl border border-line bg-panel p-4">Ta przeglądarka nie pokaże modelu 3D. Opisy krok po kroku działają dalej. Spróbuj w Chrome lub Safari na innym urządzeniu.</p>}
      </div>
      {children}
    </Ctx.Provider>
  );
}
/** Mówi kamerze, którą część ekranu zasłania panel, żeby ciało było widać w wolnym miejscu. */
export function useInsets(sheet: RefObject<HTMLElement | null>, top = 64): void {
  const { stage } = useStage();
  useEffect(() => {
    const el = sheet.current; if (!stage || !el) return;
    const f = () => { const r = el.getBoundingClientRect(), c = stage.canvas.getBoundingClientRect(), side = getComputedStyle(el).getPropertyValue('--side').trim() === '1'; const bar = Math.max(top, ...[...document.querySelectorAll('.stage-tools')].map((x) => x.getBoundingClientRect().bottom - c.top)); stage.setInsets(side ? { right: c.right - r.left, bottom: 0, top, bar } : { right: 0, bottom: Math.max(0, Math.min(c.bottom - r.top, c.height * 0.76)), top, bar }); };
    const o = new ResizeObserver(f); o.observe(el); document.querySelectorAll('.stage-tools').forEach((x) => o.observe(x)); window.addEventListener('resize', f); f(); return () => { o.disconnect(); window.removeEventListener('resize', f); };
  }, [stage, sheet, top]);
}
/** Ekran nie gaśnie, gdy masz zajęte ręce. */
export function useAwake(on: boolean): void {
  useEffect(() => { if (!on || !('wakeLock' in navigator)) return; let l: WakeLockSentinel | null = null, dead = false; const ask = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((x) => { if (dead) void x.release(); else l = x; }).catch(() => {}); }; ask(); document.addEventListener('visibilitychange', ask); return () => { dead = true; document.removeEventListener('visibilitychange', ask); void l?.release(); }; }, [on]);
}
