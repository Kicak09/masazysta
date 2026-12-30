import { useRef, useState, type ReactNode } from 'react';
import { useInsets } from '../hooks/stage';

/** Panel nad sceną. Uchwyt zmienia wysokość: mały, żeby obejrzeć ciało, duży, żeby poczytać. */
export function Sheet({ children, foot, size = 'mid', id, top }: { top?: number; children: ReactNode; foot?: ReactNode; size?: 'mini' | 'mid' | 'true'; id?: string }) {
  const ref = useRef<HTMLElement>(null); const [own, setOwn] = useState<{ id: string | undefined; s: 'mini' | 'mid' | 'true' } | null>(null); useInsets(ref, top);
  const cur = own && own.id === id ? own.s : size; const set = (s: 'mini' | 'mid' | 'true') => setOwn({ id, s }); const y = useRef<number | null>(null);
  return (
    <section ref={ref} className="sheet" data-open={cur}>
      <button type="button" className="sheet-grab grid min-h-8 w-full touch-none place-items-center" aria-label={cur === 'true' ? 'Zmniejsz panel' : 'Powiększ panel'} onPointerDown={(e) => { y.current = e.clientY; }} onPointerUp={(e) => { const d = e.clientY - (y.current ?? e.clientY); y.current = null; if (d < -18) set(cur === 'mini' ? 'mid' : 'true'); else if (d > 18) set(cur === 'true' ? 'mid' : 'mini'); else set(cur === 'true' ? 'mini' : cur === 'mini' ? 'mid' : 'true'); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') set(cur === 'true' ? 'mini' : cur === 'mini' ? 'mid' : 'true'); }}><span className="h-1.5 w-11 rounded-full bg-line" /></button>
      <div className="sheet-scroll lg:pt-4" key={id}>{children}</div>
      {foot && <div className="sheet-foot">{foot}</div>}
    </section>
  );
}
